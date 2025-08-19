# 🚀 Quick Setup Guide

This guide will help you get Philo Space running locally for development or deployment.

## Automated Setup (Recommended)

Run the setup script that will handle most of the configuration for you:

```bash
# Make script executable (Linux/Mac)
chmod +x scripts/setup.sh

# Run setup
./scripts/setup.sh
```

The script will:
- ✅ Check Node.js and npm versions
- 📦 Install all dependencies
- 📋 Create .env file from template
- 🔍 Run security and dependency checks  
- 💾 Set up database (if configured)
- 🏗️ Test build process

## Manual Setup

If you prefer to set up manually:

### 1. Prerequisites

- **Node.js 18+** - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)
- **PostgreSQL** (optional, for database features)

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

```bash
# Copy environment template
cp .env.example .env

# Edit with your API keys
nano .env  # or use your preferred editor
```

### 4. Database Setup (Optional)

If you have a PostgreSQL database:

```bash
# Set DATABASE_URL in .env file, then:
npm run db:push
```

### 5. Start Development

```bash
npm run dev
```

Visit http://localhost:5000

## Production Deployment

### 1. Build for Production

```bash
npm run build
```

### 2. Start Production Server

```bash
npm start
```

### 3. Environment Variables

Ensure these are set in your production environment:

- `NODE_ENV=production`
- `DATABASE_URL` (if using database)
- At least one AI provider key
- `PORT` (defaults to 5000)

## Mobile App Development

### Android

```bash
npm run build
npx cap sync android
npx cap open android
```

### iOS

```bash
npm run build  
npx cap sync ios
npx cap open ios
```

## Health Checks

Once running, check these endpoints:

- `GET /api/health` - Overall application health
- `GET /api/config` - Configuration status  
- `GET /api/privacy` - Privacy policy info

## Troubleshooting

### Common Issues

**Dependencies not installing:**
```bash
rm -rf node_modules package-lock.json
npm install
```

**Build failing:**
```bash
npm run check  # Check TypeScript
node scripts/check-dependencies.js  # Check setup
```

**Database connection issues:**
- Verify `DATABASE_URL` format
- Check database is running and accessible
- Try `npm run db:push` to sync schema

**AI features not working:**
- Verify at least one API key is set in `.env`
- Check API key validity with provider
- Review rate limits and billing status

### Getting Help

1. Check the [README.md](README.md) for detailed documentation
2. Review [CONTRIBUTING.md](CONTRIBUTING.md) for development guidelines
3. Open an issue on GitHub if you encounter bugs
4. Join our community discussions for support

---

*Ready to explore the cosmos of philosophical thought? 🌌*