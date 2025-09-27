# Logistics Asset Tracking System

A complete blockchain-based logistics application for tracking valuable assets using Hedera Consensus Service.

## 🚀 Quick Start

### Option 1: Docker (Recommended)

```bash
# Start all services with Docker
docker-compose up -d

# Run database migrations
docker-compose exec backend npm run migrate up

# Access the application
open http://localhost:3000
```

### Option 2: Manual Setup

#### Backend Setup
```bash
cd backend
npm install
cp env.example .env
# Edit .env with your Hedera credentials
npm run migrate up
npm run dev
```

#### Frontend Setup
```bash
cd frontend
npm install

# Set environment variable
export REACT_APP_API_URL=http://localhost:3001/api

# Start the app
npm start
```

#### Or use the convenience script from root:
```bash
./start-frontend.sh
```

#### Indexer Service
```bash
cd backend
npm run indexer
```

## 🏗️ Architecture

```
HCS Topic → Mirror Node → Indexer Service → Database → API → Frontend
```

## 📊 Features

- **Blockchain Logging**: Every transfer recorded on Hedera HCS (~$0.0001 per transfer)
- **Real-time Indexing**: Automatic monitoring of Hedera Mirror Node
- **Modern UI**: React with Tailwind CSS
- **Complete API**: REST endpoints for all operations
- **Database**: PostgreSQL with proper schema
- **Docker Support**: Easy deployment and development

## 🔧 API Endpoints

- `POST /api/transfer` - Create new asset transfer
- `GET /api/assets` - List all tracked assets
- `GET /api/assets/:id/history` - Get asset transfer history
- `GET /api/transfers` - Get all transfers with filters

## 📱 Frontend Pages

- **Dashboard** (`/`) - Overview of all tracked assets
- **Create Transfer** (`/transfer`) - Form to record new transfers
- **Asset History** (`/assets/:id/history`) - Timeline view for specific assets

## 🗄️ Database Schema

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

## 🔐 Environment Variables

### Backend (.env)
```env
HEDERA_ACCOUNT_ID=0.0.123456
HEDERA_PRIVATE_KEY=302e020100300506032b657004220420...
HEDERA_NETWORK=testnet
HCS_TOPIC_ID=0.0.123456
DATABASE_URL=postgresql://postgres:password@localhost:5432/logistics
PORT=3001
MIRROR_NODE_URL=https://testnet.mirrornode.hedera.com
```

### Frontend
```env
REACT_APP_API_URL=http://localhost:3001/api
```

## 🐳 Docker Services

- **Frontend**: React app on port 3000
- **Backend**: Express API on port 3001
- **Indexer**: Hedera Mirror Node indexer
- **Database**: PostgreSQL on port 5432

## 📋 Usage

1. **Create Transfer**: Use the form to record asset transfers
2. **View Dashboard**: See all tracked assets with current status
3. **Check History**: View complete transfer timeline for any asset
4. **Blockchain Verification**: All transfers are immutably recorded on Hedera

## 🔍 Monitoring

- **Health Check**: `GET /health`
- **Logs**: `docker-compose logs -f`
- **Database**: Connect to PostgreSQL on localhost:5432

## 🚀 Production Deployment

1. Update environment variables for production
2. Use mainnet Hedera network
3. Set up proper SSL certificates
4. Configure production database
5. Deploy with `docker-compose -f docker-compose.prod.yml up -d`

## 🛠️ Development

The project is now fully functional with:
- ✅ React frontend with Tailwind CSS
- ✅ Node.js backend with Hedera integration
- ✅ PostgreSQL database with proper schema
- ✅ Real-time indexer service
- ✅ Docker containerization
- ✅ Complete documentation

Access the application at **http://localhost:3000** to start tracking assets!
