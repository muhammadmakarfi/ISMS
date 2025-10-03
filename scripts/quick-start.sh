#!/bin/bash

# Quick Start Script for InfoSecManager
# For experienced developers who want to get up and running fast

set -e

echo "🚀 InfoSecManager Quick Start"
echo "============================="

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Run this script from the project root."
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Setup environment
echo "⚙️  Setting up environment..."
if [ ! -f ".env.local" ]; then
    cat > .env.local << EOF
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:3000
JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
JWT_EXPIRES_IN=24h
API_BASE=http://localhost:3001/api
REPL_ID=local-development
EOF
    echo "✅ Environment configured"
else
    echo "⚠️  Environment file exists, skipping..."
fi

# Seed data
echo "🌱 Seeding initial data..."
npm run seed

echo ""
echo "🎉 Setup complete! Starting development servers..."
echo ""
echo "Frontend: http://localhost:3000"
echo "Backend:  http://localhost:3001"
echo ""
echo "Default login: admin@infosec.local / Admin123!"
echo ""

# Start the application
npm run dev:full
