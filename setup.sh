#!/bin/bash

# Logistics Asset Tracking System Setup Script

set -e

echo "🚀 Setting up Logistics Asset Tracking System..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create environment files if they don't exist
if [ ! -f backend/.env ]; then
    echo "📝 Creating backend environment file..."
    cp backend/env.example backend/.env
    echo "⚠️  Please edit backend/.env with your Hedera credentials"
fi

if [ ! -f .env ]; then
    echo "📝 Creating production environment file..."
    cp env.example .env
    echo "⚠️  Please edit .env with your production settings"
fi

# Create necessary directories
echo "📁 Creating necessary directories..."
mkdir -p logs

# Build and start services
echo "🐳 Building and starting Docker services..."
docker-compose build

echo "🚀 Starting services..."
docker-compose up -d

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
sleep 10

# Run database migrations
echo "🗄️  Running database migrations..."
docker-compose exec backend npm run migrate up

echo "✅ Setup complete!"
echo ""
echo "🌐 Services are now running:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:3001"
echo "   Database: localhost:5432"
echo ""
echo "📋 Next steps:"
echo "   1. Edit backend/.env with your Hedera credentials"
echo "   2. Restart services: docker-compose restart"
echo "   3. Visit http://localhost:3000 to use the application"
echo ""
echo "📊 To view logs:"
echo "   docker-compose logs -f"
echo ""
echo "🛑 To stop services:"
echo "   docker-compose down"
