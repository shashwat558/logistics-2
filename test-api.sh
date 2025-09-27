#!/bin/bash

# Test script for Logistics API

API_URL="http://localhost:3001/api"

echo "🧪 Testing Logistics API..."

# Test health endpoint
echo "1. Testing health endpoint..."
curl -s "$API_URL/../health" | jq '.' || echo "Health check failed"

echo ""

# Test creating a transfer
echo "2. Testing transfer creation..."
TRANSFER_RESPONSE=$(curl -s -X POST "$API_URL/transfer" \
  -H "Content-Type: application/json" \
  -d '{
    "assetId": "TEST-001",
    "from": "Test Owner 1",
    "to": "Test Owner 2",
    "location": "Test Location"
  }')

echo "Transfer creation response:"
echo "$TRANSFER_RESPONSE" | jq '.' || echo "$TRANSFER_RESPONSE"

echo ""

# Test getting assets
echo "3. Testing assets endpoint..."
curl -s "$API_URL/assets" | jq '.' || echo "Assets endpoint failed"

echo ""

# Test getting transfers
echo "4. Testing transfers endpoint..."
curl -s "$API_URL/transfers" | jq '.' || echo "Transfers endpoint failed"

echo ""

echo "✅ API testing complete!"
