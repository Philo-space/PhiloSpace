#!/bin/bash

# Philo Space - Open Source Setup Script
# This script helps set up the development environment

set -e  # Exit on error

echo "🌌 Philo Space - Open Source Setup"
echo "=================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Check if npm is available
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not available"
    exit 1
fi

echo "✅ npm $(npm -v) detected"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install

# Copy environment template if .env doesn't exist
if [ ! -f .env ]; then
    if [ -f .env.example ]; then
        echo ""
        echo "📋 Creating .env file from template..."
        cp .env.example .env
        echo "✅ .env file created"
        echo "⚠️  Please edit .env file and add your API keys"
    else
        echo "⚠️  .env.example not found"
    fi
else
    echo "✅ .env file already exists"
fi

# Run dependency check
echo ""
echo "🔍 Running dependency and security checks..."
node scripts/check-dependencies.js

# Check if database URL is configured
echo ""
echo "💾 Database setup..."
if grep -q "DATABASE_URL=" .env 2>/dev/null && ! grep -q "DATABASE_URL=$" .env 2>/dev/null && ! grep -q "DATABASE_URL=\"\"" .env 2>/dev/null; then
    echo "✅ Database URL configured"
    echo "📊 Running database schema push..."
    npm run db:push
else
    echo "⚠️  Database URL not configured in .env"
    echo "   You can run the app without a database, but some features will be limited"
fi

# Build the project to verify everything works
echo ""
echo "🏗️  Testing build..."
npm run build
echo "✅ Build successful"

echo ""
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env file with your API keys"
echo "2. Run 'npm run dev' to start development server"
echo "3. Visit http://localhost:5000 to view the app"
echo ""
echo "For mobile development:"
echo "- Android: Run 'npx cap sync android' then 'npx cap open android'"
echo "- iOS: Run 'npx cap sync ios' then 'npx cap open ios'"
echo ""
echo "Happy philosophical coding! 🤔✨"