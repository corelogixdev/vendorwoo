# VendorWoo MVP - Quick Start (5 Minutes)

## Prerequisites
- Node.js 18+, pnpm, Docker, Docker Compose

## Step 1: Start Infrastructure (2 min)

```bash
# Navigate to project directory
cd /vercel/share/v0-project

# Start MySQL, Redis, Adminer in Docker
pnpm docker:up

# Wait for containers to be healthy (~30 seconds)
docker ps
```

## Step 2: Install & Setup Database (2 min)

```bash
# Install dependencies (already done if not, run: pnpm install)
pnpm install

# Generate Prisma client
pnpm db:generate

# Push database schema
pnpm db:push
```

## Step 3: Start Development (1 min)

```bash
# Terminal 1: Start frontend (Next.js) + backend (Express)
pnpm dev

# Or in separate terminals:
# Terminal 1:
pnpm dev:client    # Frontend on http://localhost:3000

# Terminal 2:
pnpm dev:server    # Backend on http://localhost:3001
```

## Step 4: Test the API

```bash
# Register a user
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","role":"BUYER"}'

# Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Check API health
curl http://localhost:3001/api/health
```

## What You Get (Phase 1)

✅ **Backend (Express.js + MySQL)**
- Authentication system (register, login, tokens)
- Password reset flow
- Email service setup
- Database with 10+ tables via Prisma
- Request logging with Winston
- Error handling middleware

✅ **Infrastructure**
- MySQL 8.0 database
- Redis cache
- Adminer UI for database management
- Docker Compose setup

✅ **Documentation**
- API documentation (API_DOCUMENTATION.md)
- Setup guide (PHASE_1_SETUP.md)
- Database schema (Prisma)

## Database Management UI

Open browser: http://localhost:8080
- **Server:** mysql
- **Username:** vendorwoo  
- **Password:** vendorwoo_pass
- **Database:** vendorwoo_mvp

## Useful Commands

```bash
# View logs
pnpm docker:logs

# Stop services
pnpm docker:down

# Reset database (⚠️ deletes all data)
pnpm db:reset

# Rebuild database
pnpm db:push

# View API health
curl http://localhost:3001/api/health/detailed
```

## Project Structure

```
/vercel/share/v0-project/
├── app/              ← Next.js frontend
├── server/           ← Express.js backend  
├── prisma/           ← Database schema
├── docker-compose.yml ← Infrastructure
├── .env.local        ← Configuration
├── PHASE_1_SETUP.md  ← Detailed setup guide
└── API_DOCUMENTATION.md ← API reference
```

## Next Steps

1. Create buyer and supplier profiles (Phase 2)
2. Build RFQ submission workflow (Phase 2)
3. Implement AI integration (Phase 2)
4. Add admin dashboard (Phase 3)

## Troubleshooting

**Port in use?**
```bash
# Kill process on port 3001
lsof -ti:3001 | xargs kill -9

# Or change in .env.local
API_PORT=3002
```

**Database connection failed?**
```bash
# Check Docker is running
docker ps

# View logs
docker logs vendorwoo_mysql

# Restart
pnpm docker:down && pnpm docker:up
```

**Prisma issues?**
```bash
pnpm db:generate
pnpm db:push
```

## Support

- Full docs: See `PHASE_1_SETUP.md`
- API docs: See `API_DOCUMENTATION.md`
- Issues: Check Docker logs with `pnpm docker:logs`
