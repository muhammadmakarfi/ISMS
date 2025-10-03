# InfoSec Manager

A comprehensive information security management application built with Next.js, React Query, and Neon PostgreSQL.

## Prerequisites

- Node.js 18+ 
- npm or yarn package manager
- Neon PostgreSQL database (already configured)

## Installation & Setup

### 1. Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 2. Environment Variables

The following environment variables are already configured in your Vercel/v0 environment:

- `DATABASE_URL` - Neon PostgreSQL connection string
- `JWT_SECRET` - JWT signing secret
- `JWT_EXPIRES_IN` - JWT expiration time
- `FRONTEND_URL` - Frontend application URL
- `API_BASE` - API base URL

### 3. Database Setup

The Neon database is already connected with the following schema:
- `users_sync` table with user authentication data

### 4. Run Development Server

\`\`\`bash
npm run dev
\`\`\`

The application will be available at `http://localhost:3000`

### 5. Build for Production

\`\`\`bash
npm run build
npm start
\`\`\`

## Application Structure

- `/app` - Next.js App Router pages and API routes
- `/components` - Reusable React components
- `/lib` - Utility functions and API client
- `/server` - Express server middleware and routes
- `/scripts` - Setup and maintenance scripts

## Features

- User authentication with JWT
- Dashboard with security metrics
- Incident management
- Risk assessment
- Asset tracking
- Role-based access control

## API Endpoints

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/dashboard/metrics` - Dashboard metrics
- `GET /api/incidents` - Incident management
- `GET /api/risks` - Risk assessment
- `GET /api/assets` - Asset tracking

## Security Features

- JWT-based authentication
- Rate limiting
- CORS protection
- Helmet security headers
- Password hashing with bcrypt
# ISMS
