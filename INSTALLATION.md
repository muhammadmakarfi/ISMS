# InfoSecManager - Complete Installation Guide

## Overview
InfoSecManager is a comprehensive Information Security Management System built with Next.js 14, Express.js, and TypeScript. This guide provides complete setup instructions for both development and production environments.

## System Requirements

### Minimum Requirements
- **Node.js**: 18.17.0 or higher (LTS recommended)
- **npm**: 9.0.0 or higher (or yarn/pnpm equivalent)
- **RAM**: 4GB minimum, 8GB recommended
- **Storage**: 2GB free space
- **OS**: Windows 10+, macOS 10.15+, or Linux (Ubuntu 18.04+)

### Optional Requirements
- **PostgreSQL**: 13+ (for production database)
- **Docker**: 20.10+ (for containerized deployment)
- **Git**: 2.30+ (for version control)

## Quick Start (Experienced Users)

\`\`\`bash
# Clone and setup
git clone <repository-url> infosec-manager
cd infosec-manager
npm install

# Environment setup
cp .env.example .env.local
# Edit .env.local with your configuration

# Development
npm run dev:full        # Start both frontend and backend
# OR
npm run dev            # Frontend only (Next.js)
npm run dev:server     # Backend only (Express)

# Production
npm run build
npm start
\`\`\`

## Detailed Installation Steps

### Step 1: Environment Setup

#### 1.1 Install Node.js
**Windows/macOS:**
- Download from [nodejs.org](https://nodejs.org/)
- Install LTS version (18.17.0+)

**Linux (Ubuntu/Debian):**
\`\`\`bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt-get install -y nodejs
\`\`\`

**Verify Installation:**
\`\`\`bash
node --version  # Should show v18.17.0+
npm --version   # Should show 9.0.0+
\`\`\`

#### 1.2 Clone Repository
\`\`\`bash
git clone <repository-url> infosec-manager
cd infosec-manager
\`\`\`

### Step 2: Dependency Installation

#### 2.1 Install Dependencies
\`\`\`bash
npm install
\`\`\`

**If you encounter permission errors (Linux/macOS):**
\`\`\`bash
sudo npm install -g npm@latest
npm config set prefix ~/.npm-global
export PATH=~/.npm-global/bin:$PATH
\`\`\`

#### 2.2 Verify Installation
\`\`\`bash
npm run health-check
\`\`\`

### Step 3: Environment Configuration

#### 3.1 Create Environment File
\`\`\`bash
cp .env.example .env.local
\`\`\`

#### 3.2 Configure Environment Variables
Edit `.env.local` with your settings:

\`\`\`env
# Application Configuration
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:3000

# Security Configuration
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_EXPIRES_IN=24h

# Database Configuration (Optional - uses in-memory by default)
DATABASE_URL=postgresql://username:password@localhost:5432/infosec_db

# API Configuration
API_BASE=http://localhost:3001/api

# Development Configuration
REPL_ID=local-development
\`\`\`

**Security Note:** Generate a secure JWT secret:
\`\`\`bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
\`\`\`

### Step 4: Database Setup (Optional)

#### 4.1 PostgreSQL Installation
**Windows:**
- Download from [postgresql.org](https://www.postgresql.org/download/)

**macOS:**
\`\`\`bash
brew install postgresql
brew services start postgresql
\`\`\`

**Linux:**
\`\`\`bash
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
\`\`\`

#### 4.2 Database Creation
\`\`\`bash
sudo -u postgres psql
CREATE DATABASE infosec_db;
CREATE USER infosec_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE infosec_db TO infosec_user;
\q
\`\`\`

#### 4.3 Run Migrations
\`\`\`bash
npm run db:migrate
npm run seed
\`\`\`

### Step 5: Development Server

#### 5.1 Start Full Application
\`\`\`bash
npm run dev:full
\`\`\`

This starts:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

#### 5.2 Start Individual Services
\`\`\`bash
# Frontend only
npm run dev

# Backend only
npm run dev:server
\`\`\`

### Step 6: Verification

#### 6.1 Health Check
\`\`\`bash
npm run health-check
\`\`\`

#### 6.2 API Testing
\`\`\`bash
npm run test:api
\`\`\`

#### 6.3 Database Testing
\`\`\`bash
npm run test:db
\`\`\`

## Production Deployment

### Option 1: Traditional Deployment

#### 1.1 Build Application
\`\`\`bash
npm run build
\`\`\`

#### 1.2 Start Production Server
\`\`\`bash
npm start
\`\`\`

### Option 2: Docker Deployment

#### 2.1 Build Docker Image
\`\`\`bash
docker build -t infosec-manager .
\`\`\`

#### 2.2 Run Container
\`\`\`bash
docker run -p 3000:3000 -p 3001:3001 \
  -e JWT_SECRET=your-secret \
  -e DATABASE_URL=your-db-url \
  infosec-manager
\`\`\`

### Option 3: Vercel Deployment

#### 3.1 Install Vercel CLI
\`\`\`bash
npm i -g vercel
\`\`\`

#### 3.2 Deploy
\`\`\`bash
vercel --prod
\`\`\`

## Default Credentials

**Admin User:**
- Email: admin@infosec.local
- Password: Admin123!

**Security Officer:**
- Email: security@infosec.local
- Password: Security123!

**Change these immediately in production!**

## Troubleshooting

### Common Issues

#### Port Already in Use
\`\`\`bash
# Kill process on port 3000
npx kill-port 3000

# Kill process on port 3001
npx kill-port 3001
\`\`\`

#### Permission Errors
\`\`\`bash
# Fix npm permissions (Linux/macOS)
sudo chown -R $(whoami) ~/.npm
\`\`\`

#### Module Not Found
\`\`\`bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
\`\`\`

#### Database Connection Issues
\`\`\`bash
# Test database connection
npm run test:db

# Reset database
npm run db:reset
npm run seed
\`\`\`

### Performance Issues

#### Memory Issues
\`\`\`bash
# Increase Node.js memory limit
export NODE_OPTIONS="--max-old-space-size=4096"
npm run dev:full
\`\`\`

#### Slow Build Times
\`\`\`bash
# Use faster package manager
npm install -g pnpm
pnpm install
pnpm run dev:full
\`\`\`

## Security Considerations

### Development
- Use HTTPS in production
- Rotate JWT secrets regularly
- Enable database SSL
- Configure proper CORS origins
- Set up rate limiting
- Enable audit logging

### Production Checklist
- [ ] Change default passwords
- [ ] Configure secure JWT secret
- [ ] Enable HTTPS/SSL
- [ ] Set up database backups
- [ ] Configure monitoring
- [ ] Enable audit logging
- [ ] Set up error tracking
- [ ] Configure rate limiting
- [ ] Review CORS settings
- [ ] Enable security headers

## Support

### Documentation
- API Documentation: http://localhost:3001/api/docs
- Component Library: http://localhost:3000/storybook

### Logs
- Application logs: `logs/app.log`
- Error logs: `logs/error.log`
- Audit logs: `logs/audit.log`

### Health Endpoints
- Frontend: http://localhost:3000/health
- Backend: http://localhost:3001/health
- Database: http://localhost:3001/health/db

For additional support, check the troubleshooting scripts in the `/scripts` directory.
