# Logistics Asset Tracking System

A blockchain-based logistics application for tracking valuable assets (jewelry, wine, etc.) using Hedera Consensus Service (HCS).

## Architecture

```
HCS Topic → Mirror Node → Indexer Service → Database → API → Frontend
```

## Features

- **Blockchain Logging**: Every transfer is submitted as a message to Hedera Consensus Service
- **Real-time Indexing**: Lightweight indexer service that monitors Hedera Mirror Node
- **REST API**: Node.js/Express backend with comprehensive endpoints
- **Modern Frontend**: React with Tailwind CSS for a clean, responsive UI
- **Database**: PostgreSQL for reliable data storage
- **Docker Support**: Complete containerized setup for easy deployment

## Quick Start with Docker

### Prerequisites

- Docker and Docker Compose
- Hedera testnet account (for production use)

### 1. Clone and Setup

```bash
git clone <repository-url>
cd logistics
```

### 2. Configure Environment

Copy the environment file and update with your Hedera credentials:

```bash
cp backend/env.example backend/.env
```

Edit `backend/.env` with your Hedera account details:

```env
HEDERA_ACCOUNT_ID=0.0.123456
HEDERA_PRIVATE_KEY=302e020100300506032b657004220420...
HEDERA_NETWORK=testnet
```

### 3. Start Services

```bash
docker-compose up -d
```

This will start:
- PostgreSQL database
- Backend API server
- Indexer service
- Frontend React app

### 4. Initialize Database

```bash
# Run database migrations
docker-compose exec backend npm run migrate up
```

### 5. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Database**: localhost:5432

## Manual Setup (Without Docker)

### Backend Setup

```bash
cd backend
npm install
cp env.example .env
# Edit .env with your Hedera credentials
npm run migrate up
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

### Indexer Service

```bash
cd backend
npm run indexer
```

## API Endpoints

### POST /api/transfer
Create a new asset transfer

**Request Body:**
```json
{
  "assetId": "JEWELRY-001",
  "from": "John Doe",
  "to": "Jane Smith",
  "location": "New York, NY"
}
```

**Response:**
```json
{
  "success": true,
  "transfer": { ... },
  "hederaTransaction": {
    "transactionId": "...",
    "consensusTimestamp": "...",
    "topicId": "..."
  }
}
```

### GET /api/assets
Get all tracked assets with summary information

**Query Parameters:**
- `assetId` - Filter by specific asset
- `fromDate` - Filter transfers from date
- `toDate` - Filter transfers to date
- `location` - Filter by location
- `limit` - Limit number of results

### GET /api/assets/:id/history
Get complete transfer history for a specific asset

### GET /api/transfers
Get all transfers with optional filters

## Database Schema

```sql
CREATE TABLE transfers (
  id SERIAL PRIMARY KEY,
  asset_id VARCHAR(255) NOT NULL,
  from_owner VARCHAR(255) NOT NULL,
  to_owner VARCHAR(255) NOT NULL,
  location VARCHAR(255) NOT NULL,
  consensus_timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
  raw_message TEXT NOT NULL,
  transaction_id VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Frontend Features

- **Dashboard**: Overview of all tracked assets
- **Asset History**: Detailed timeline view for each asset
- **Create Transfer**: Form to record new transfers
- **Responsive Design**: Works on desktop and mobile
- **Real-time Updates**: Automatic refresh of data

## Development

### Project Structure

```
logistics/
├── backend/                 # Node.js API server
│   ├── src/
│   │   ├── config/         # Database and Hedera configuration
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── index.js       # Main server file
│   │   └── indexer.js      # Mirror node indexer
│   ├── package.json
│   └── Dockerfile
├── frontend/               # React application
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── services/        # API service layer
│   │   └── App.tsx
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml      # Container orchestration
└── README.md
```

### Environment Variables

#### Backend (.env)
```env
HEDERA_ACCOUNT_ID=0.0.123456
HEDERA_PRIVATE_KEY=302e020100300506032b657004220420...
HEDERA_NETWORK=testnet
HCS_TOPIC_ID=0.0.123456
DATABASE_URL=postgresql://postgres:password@localhost:5432/logistics
PORT=3001
MIRROR_NODE_URL=https://testnet.mirrornode.hedera.com
```

#### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:3001/api
```

## Production Deployment

### 1. Set up Production Database

```bash
# Create production database
createdb logistics_prod

# Run migrations
NODE_ENV=production npm run migrate up
```

### 2. Configure Production Environment

Update environment variables for production:
- Use mainnet Hedera network
- Set production database URL
- Configure proper CORS settings
- Set up SSL certificates

### 3. Deploy with Docker

```bash
# Build production images
docker-compose -f docker-compose.prod.yml build

# Deploy
docker-compose -f docker-compose.prod.yml up -d
```

## Security Considerations

- **Private Keys**: Store Hedera private keys securely (use environment variables)
- **Database**: Use strong passwords and enable SSL
- **API**: Implement rate limiting and authentication for production
- **CORS**: Configure appropriate CORS policies
- **HTTPS**: Use SSL certificates in production

## Monitoring

- **Health Check**: GET /health endpoint for service monitoring
- **Logs**: Check Docker logs for debugging
- **Database**: Monitor PostgreSQL performance
- **Hedera**: Monitor HCS topic activity

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check PostgreSQL is running
   - Verify connection string
   - Ensure database exists

2. **Hedera Connection Failed**
   - Verify account ID and private key
   - Check network configuration
   - Ensure sufficient HBAR balance

3. **Indexer Not Working**
   - Check HCS_TOPIC_ID is set
   - Verify mirror node URL
   - Check database connectivity

### Logs

```bash
# View all logs
docker-compose logs

# View specific service logs
docker-compose logs backend
docker-compose logs indexer
docker-compose logs frontend
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details