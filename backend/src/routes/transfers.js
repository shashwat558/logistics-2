const express = require('express');
const Joi = require('joi');
const { submitMessage } = require('../config/hedera');
const Transfer = require('../models/Transfer');

const router = express.Router();

// Validation schemas
const transferSchema = Joi.object({
  assetId: Joi.string().required(),
  from: Joi.string().required(),
  to: Joi.string().required(),
  location: Joi.string().required()
});

// POST /transfer - Submit a new transfer
router.post('/transfer', async (req, res) => {
  try {
    const { error, value } = transferSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { assetId, from, to, location } = value;
    const timestamp = new Date().toISOString();

    // Create message for HCS
    const message = {
      assetId,
      from,
      to,
      location,
      timestamp
    };

    // Submit to Hedera Consensus Service
    const hederaResult = await submitMessage(message);

    // Store in database
    const transferData = {
      assetId,
      fromOwner: from,
      toOwner: to,
      location,
      consensusTimestamp: hederaResult.consensusTimestamp,
      rawMessage: JSON.stringify(message),
      transactionId: hederaResult.transactionId
    };

    const transfer = await Transfer.create(transferData);

    res.status(201).json({
      success: true,
      transfer,
      hederaTransaction: hederaResult
    });
  } catch (error) {
    console.error('Error creating transfer:', error);
    res.status(500).json({ error: 'Failed to create transfer' });
  }
});

// GET /assets/:id/history - Get transfer history for an asset
router.get('/assets/:id/history', async (req, res) => {
  try {
    const { id } = req.params;
    const transfers = await Transfer.getByAssetId(id);
    
    res.json({
      success: true,
      assetId: id,
      transfers
    });
  } catch (error) {
    console.error('Error fetching asset history:', error);
    res.status(500).json({ error: 'Failed to fetch asset history' });
  }
});

// GET /assets - List all assets with summary
router.get('/assets', async (req, res) => {
  try {
    const { assetId, fromDate, toDate, location, limit } = req.query;
    
    const filters = {};
    if (assetId) filters.assetId = assetId;
    if (fromDate) filters.fromDate = fromDate;
    if (toDate) filters.toDate = toDate;
    if (location) filters.location = location;
    if (limit) filters.limit = parseInt(limit);

    const assets = await Transfer.getAssetSummary();
    
    res.json({
      success: true,
      assets
    });
  } catch (error) {
    console.error('Error fetching assets:', error);
    res.status(500).json({ error: 'Failed to fetch assets' });
  }
});

// GET /transfers - Get all transfers with optional filters
router.get('/transfers', async (req, res) => {
  try {
    const { assetId, fromDate, toDate, location, limit } = req.query;
    
    const filters = {};
    if (assetId) filters.assetId = assetId;
    if (fromDate) filters.fromDate = fromDate;
    if (toDate) filters.toDate = toDate;
    if (location) filters.location = location;
    if (limit) filters.limit = parseInt(limit);

    const transfers = await Transfer.getAll(filters);
    
    res.json({
      success: true,
      transfers
    });
  } catch (error) {
    console.error('Error fetching transfers:', error);
    res.status(500).json({ error: 'Failed to fetch transfers' });
  }
});

module.exports = router;
