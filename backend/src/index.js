const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const transferRoutes = require('./routes/transfers');
const { initializeHederaClient, getOrCreateTopic } = require('./config/hedera');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', transferRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Initialize Hedera connection
const initializeApp = async () => {
  try {
    console.log('Initializing Hedera connection...');
    const client = initializeHederaClient();
    const topicId = await getOrCreateTopic();
    console.log('Hedera initialized successfully. Topic ID:', topicId);
  } catch (error) {
    console.error('Failed to initialize Hedera:', error);
    process.exit(1);
  }
};

// Start server
app.listen(PORT, async () => {
  console.log(`Logistics API server running on port ${PORT}`);
  await initializeApp();
});

module.exports = app;
