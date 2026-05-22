# VendorWoo MVP - Phase 1 Setup Guide

## Overview

Phase 1 establishes the foundation for the AI-Driven B2B Marketplace with authentication, database infrastructure, and core API endpoints. This guide walks you through setting up the development environment.

## Prerequisites

- Node.js 18+ and pnpm
- Docker and Docker Compose
- MySQL 8.0 (via Docker)
- Redis 7+ (via Docker)
- Git

## Installation Steps

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Start Infrastructure (MySQL + Redis)

```bash
pnpm docker:up
```

This starts:
- **MySQL** on port 3306 (Adminer UI on http://localhost:8080)
- **Redis** on port 6379
- **Adminer** for database management

### 3. Generate Prisma Client

```bash
pnpm db:generate
```

### 4. Push Database Schema

```bash
pnpm db:push
```

This creates all tables in MySQL based on the Prisma schema.

### 5. Configure Environment Variables

Copy `.env.example` to `.env.local` and update with your values:

```bash
cp .env.example .env.local
```

**Important Variables:**
- `DATABASE_URL`: MySQL connection string (default: `mysql://vendorwoo:vendorwoo_pass@localhost:3306/vendorwoo_mvp`)
- `JWT_SECRET`: Generate a strong random string for JWT signing
- `SMTP_*`: Email service credentials (optional for development, use dummy values)

Generate strong secrets:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 6. Start Development Server

```bash
pnpm dev
```

This starts:
- **Frontend** on http://localhost:3000
- **Backend API** on http://localhost:3001

## Project Structure

```
vendorwoo/
├── app/                    # Next.js frontend (React)
│   ├── page.tsx           # Landing page
│   └── layout.tsx         # Root layout
├── server/                # Express.js backend
│   ├── index.ts           # Main server file
│   ├── middleware/        # Express middleware
│   │   ├── auth.ts        # Authentication & authorization
│   │   ├── errorHandler.ts # Error handling
│   │   └── requestLogger.ts # Request logging
│   ├── routes/            # API routes
│   │   ├── auth.routes.ts # Authentication endpoints
│   │   └── health.routes.ts # Health check endpoints
│   ├── services/          # Business logic
│   │   ├── auth.service.ts # Auth logic
│   │   └── email.service.ts # Email sending
│   └── utils/             # Utilities
│       └── logger.ts      # Winston logger
├── prisma/
│   └── schema.prisma      # Database schema
├── docker-compose.yml     # Docker services configuration
└── .env.local             # Environment variables (not in git)
```

## API Endpoints (Phase 1)

### Health Check
- `GET /api/health` - Basic health check
- `GET /api/health/detailed` - Detailed service status

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get tokens
- `POST /api/auth/refresh-token` - Refresh access token
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password with token
- `GET /api/auth/verify-email/:userId` - Verify email (placeholder)

## Development Commands

```bash
# Start full development environment (frontend + backend)
pnpm dev

# Start only frontend
pnpm dev:client

# Start only backend
pnpm dev:server

# Database commands
pnpm db:push        # Push schema changes
pnpm db:migrate     # Create migration
pnpm db:reset       # Reset database (⚠️ deletes all data)
pnpm db:generate    # Generate Prisma client

# Docker commands
pnpm docker:up      # Start services
pnpm docker:down    # Stop services
pnpm docker:logs    # View logs

# Build for production
pnpm build

# Start production server
pnpm start
```

## Testing Authentication

### Register a User

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "buyer@example.com",
    "password": "password123",
    "role": "BUYER"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful. Please check your email for verification.",
  "data": {
    "id": "user-uuid",
    "email": "buyer@example.com",
    "role": "BUYER"
  }
}
```

### Login

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "buyer@example.com",
    "password": "password123"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "user-uuid",
      "email": "buyer@example.com",
      "role": "BUYER"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": "7d"
  }
}
```

### Using Access Token

Include the token in the `Authorization` header:

```bash
curl -X GET http://localhost:3001/api/protected \
  -H "Authorization: Bearer <accessToken>"
```

## Database Management

### Via Adminer (UI)
1. Open http://localhost:8080
2. Login with:
   - **Server:** mysql
   - **Username:** vendorwoo
   - **Password:** vendorwoo_pass
   - **Database:** vendorwoo_mvp

### Via Command Line
```bash
# Connect to MySQL
docker exec -it vendorwoo_mysql mysql -u vendorwoo -p vendorwoo_mvp
```

## Email Configuration (Development)

For development, you can use test email credentials or a service like:
- **Mailtrap** - Free test SMTP service
- **Gmail** - With app-specific password
- **SendGrid** - Free tier available

To test without actual email sending, comment out the email sending in `email.service.ts`.

## Logging

Logs are written to:
- `logs/error.log` - Error logs only
- `logs/combined.log` - All logs

View logs in console during development (automatically enabled).

## Troubleshooting

### Database Connection Failed
```
Error: connect ECONNREFUSED 127.0.0.1:3306
```
- Ensure Docker containers are running: `pnpm docker:up`
- Check MySQL is healthy: `docker logs vendorwoo_mysql`

### Port Already in Use
- Port 3000 (frontend): Kill process or change in `.env.local`
- Port 3001 (backend): Kill process or change `API_PORT` in `.env.local`
- Port 3306 (MySQL): `docker-compose down` and `docker system prune -a`

### JWT Token Invalid
- Check `JWT_SECRET` is set in `.env.local`
- Ensure token hasn't expired (7 days by default)
- Use `refresh-token` endpoint to get new access token

### Prisma Client Not Found
```
Error: @prisma/client not found
```
Run: `pnpm db:generate`

## Next Steps (Phase 2)

After Phase 1 setup is complete:
1. Build Buyer module (RFQ workflow)
2. Implement AI integration for questions
3. Create Supplier module
4. Build Admin dashboard

## Support

- Check logs: `pnpm docker:logs`
- Review environment variables: `cat .env.local`
- Test API health: `curl http://localhost:3001/api/health/detailed`

