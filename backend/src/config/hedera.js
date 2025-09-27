const { Client, TopicCreateTransaction, TopicMessageSubmitTransaction, PrivateKey } = require('@hashgraph/sdk');
require('dotenv').config();

let client;
let topicId;

const initializeHederaClient = () => {
  if (process.env.HEDERA_NETWORK === 'mainnet') {
    client = Client.forMainnet();
  } else {
    client = Client.forTestnet();
  }

  client.setOperator(
    process.env.HEDERA_ACCOUNT_ID,
    PrivateKey.fromString(process.env.HEDERA_PRIVATE_KEY)
  );

  return client;
};

const getOrCreateTopic = async () => {
  if (topicId) {
    return topicId;
  }

  if (process.env.HCS_TOPIC_ID) {
    topicId = process.env.HCS_TOPIC_ID;
    return topicId;
  }

  try {
    const topicCreateTransaction = new TopicCreateTransaction()
      .setTopicMemo('Logistics Asset Tracking');

    const topicCreateResponse = await topicCreateTransaction.execute(client);
    const topicCreateReceipt = await topicCreateResponse.getReceipt(client);
    
    topicId = topicCreateReceipt.topicId.toString();
    console.log('Created new HCS topic:', topicId);
    
    return topicId;
  } catch (error) {
    console.error('Error creating HCS topic:', error);
    throw error;
  }
};

const submitMessage = async (message) => {
  try {
    const client = initializeHederaClient();
    const topicId = await getOrCreateTopic();

    const messageSubmitTransaction = new TopicMessageSubmitTransaction()
      .setTopicId(topicId)
      .setMessage(JSON.stringify(message));

    const response = await messageSubmitTransaction.execute(client);
    const receipt = await response.getReceipt(client);
    
    console.log('Message submitted to HCS:', {
      topicId,
      message,
      transactionId: response.transactionId.toString(),
      consensusTimestamp: receipt.consensusTimestamp
    });

    return {
      transactionId: response.transactionId.toString(),
      consensusTimestamp: receipt.consensusTimestamp,
      topicId
    };
  } catch (error) {
    console.error('Error submitting message to HCS:', error);
    throw error;
  }
};

module.exports = {
  initializeHederaClient,
  getOrCreateTopic,
  submitMessage
};
