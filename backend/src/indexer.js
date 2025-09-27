const axios = require('axios');
const WebSocket = require('ws');
const Transfer = require('./models/Transfer');
require('dotenv').config();

class HederaIndexer {
  constructor() {
    this.mirrorNodeUrl = process.env.MIRROR_NODE_URL || 'https://testnet.mirrornode.hedera.com';
    this.topicId = process.env.HCS_TOPIC_ID;
    this.lastTimestamp = null;
    this.isRunning = false;
  }

  async start() {
    if (!this.topicId) {
      console.error('HCS_TOPIC_ID not provided. Please set the environment variable.');
      process.exit(1);
    }

    console.log(`Starting indexer for topic: ${this.topicId}`);
    this.isRunning = true;

    // Get the latest processed timestamp
    await this.getLatestTimestamp();

    // Start polling for new messages
    this.pollForMessages();
  }

  async getLatestTimestamp() {
    try {
      const transfers = await Transfer.getLatestByTimestamp('1970-01-01T00:00:00.000Z');
      if (transfers.length > 0) {
        this.lastTimestamp = transfers[transfers.length - 1].consensus_timestamp;
        console.log('Latest processed timestamp:', this.lastTimestamp);
      } else {
        // If no transfers exist, start from 24 hours ago
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        this.lastTimestamp = yesterday.toISOString();
        console.log('No previous transfers found. Starting from 24 hours ago:', this.lastTimestamp);
      }
    } catch (error) {
      console.error('Error getting latest timestamp:', error);
      this.lastTimestamp = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    }
  }

  async pollForMessages() {
    while (this.isRunning) {
      try {
        await this.fetchNewMessages();
        // Poll every 10 seconds
        await new Promise(resolve => setTimeout(resolve, 10000));
      } catch (error) {
        console.error('Error in polling loop:', error);
        await new Promise(resolve => setTimeout(resolve, 30000)); // Wait 30 seconds on error
      }
    }
  }

  async fetchNewMessages() {
    try {
      const url = `${this.mirrorNodeUrl}/api/v1/topics/${this.topicId}/messages`;
      const params = {
        limit: 100,
        order: 'asc'
      };

      if (this.lastTimestamp) {
        params.timestamp = `gt:${this.lastTimestamp}`;
      }

      console.log('Fetching messages from mirror node...');
      const response = await axios.get(url, { params });

      if (response.data && response.data.messages) {
        const messages = response.data.messages;
        console.log(`Found ${messages.length} new messages`);

        for (const message of messages) {
          await this.processMessage(message);
        }

        // Update timestamp to the latest message
        if (messages.length > 0) {
          this.lastTimestamp = messages[messages.length - 1].consensus_timestamp;
        }
      }
    } catch (error) {
      if (error.response && error.response.status === 404) {
        console.log('Topic not found or no messages yet');
      } else {
        console.error('Error fetching messages:', error.message);
      }
    }
  }

  async processMessage(message) {
    try {
      // Parse the message content
      let messageData;
      try {
        messageData = JSON.parse(message.message);
      } catch (parseError) {
        console.log('Skipping non-JSON message:', message.message);
        return;
      }

      // Validate message format
      if (!messageData.assetId || !messageData.from || !messageData.to || !messageData.location) {
        console.log('Skipping invalid message format:', messageData);
        return;
      }

      // Check if this message already exists
      const existingTransfers = await Transfer.getByAssetId(messageData.assetId);
      const exists = existingTransfers.some(t => 
        t.transaction_id === message.transaction_id
      );

      if (exists) {
        console.log('Message already processed:', message.transaction_id);
        return;
      }

      // Store in database
      const transferData = {
        assetId: messageData.assetId,
        fromOwner: messageData.from,
        toOwner: messageData.to,
        location: messageData.location,
        consensusTimestamp: message.consensus_timestamp,
        rawMessage: message.message,
        transactionId: message.transaction_id
      };

      const transfer = await Transfer.create(transferData);
      console.log('Processed new transfer:', {
        assetId: transfer.asset_id,
        from: transfer.from_owner,
        to: transfer.to_owner,
        location: transfer.location,
        timestamp: transfer.consensus_timestamp
      });

    } catch (error) {
      console.error('Error processing message:', error);
    }
  }

  stop() {
    this.isRunning = false;
    console.log('Indexer stopped');
  }
}

// Start the indexer if this file is run directly
if (require.main === module) {
  const indexer = new HederaIndexer();
  
  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('Received SIGINT, stopping indexer...');
    indexer.stop();
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    console.log('Received SIGTERM, stopping indexer...');
    indexer.stop();
    process.exit(0);
  });

  indexer.start().catch(error => {
    console.error('Failed to start indexer:', error);
    process.exit(1);
  });
}

module.exports = HederaIndexer;
