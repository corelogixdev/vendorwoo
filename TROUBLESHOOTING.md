# VendorWoo Phase 1 - Troubleshooting Guide

## Common Issues & Solutions

### 1. Database Connection Issues

#### Error: "connect ECONNREFUSED 127.0.0.1:3306"

**Cause:** MySQL container not running or not ready

**Solutions:**
```bash
# Check if containers are running
docker ps

# Start containers
pnpm docker:up

# Wait for MySQL to be healthy (check logs)
docker logs vendorwoo_mysql

# If stuck, restart completely
pnpm docker:down
docker system prune -a
pnpm docker:up
```

#### Error: "Client is out of sync with server"

**Cause:** Prisma client mismatch with database

**Solution:**
```bash
pnpm db:generate
pnpm db:push
```

---

### 2. Port Conflicts

#### Error: "Port 3000 already in use"

```bash
# Find process on port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or use different port
PORT=3002 pnpm dev:client
```

#### Error: "Port 3001 already in use"

```bash
# Kill process on port 3001
lsof -i :3001

# Or change API port in .env.local
API_PORT=3002 pnpm dev:server
```

#### Error: "Port 3306 or 6379 already in use"

```bash
# Remove old containers
docker ps -a

# Stop all containers
docker stop $(docker ps -aq)

# Remove all containers
docker rm $(docker ps -aq)

# Start fresh
pnpm docker:up
```

---

### 3. Environment Variable Issues

#### Error: "JWT_SECRET is not defined"

**Cause:** Missing environment variables

**Solution:**
```bash
# Check .env.local exists
ls -la .env.local

# Copy from example
cp .env.example .env.local

# Verify variables are set
cat .env.local | grep JWT_SECRET
```

#### Error: "DATABASE_URL is not defined"

**Solution:**
```bash
# Ensure DATABASE_URL is in .env.local
echo 'DATABASE_URL="mysql://vendorwoo:vendorwoo_pass@localhost:3306/vendorwoo_mvp"' >> .env.local

# Verify
source .env.local && echo $DATABASE_URL
```

---

### 4. Authentication Issues

#### Error: "Invalid token" after login

**Cause:** Token expired or wrong secret

**Solution:**
1. Generate new JWT_SECRET:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

2. Update .env.local:
```env
JWT_SECRET="your-new-secret-here"
```

3. Restart server:
```bash
pnpm dev:server
```

4. Login again to get new token

#### Error: "No authentication token provided" on protected routes

**Solution:**
Include Authorization header:
```bash
curl -H "Authorization: Bearer <your-token>" http://localhost:3001/api/protected
```

---

### 5. Database Issues

#### Error: "Cannot create migration" or schema mismatch

**Solution:**
```bash
# Reset and recreate schema
pnpm db:reset

# When prompted, confirm with 'y'
# Then regenerate client
pnpm db:generate
```

#### Tables not created in MySQL

**Solution:**
```bash
# Push schema to database
pnpm db:push

# Verify tables exist
docker exec -it vendorwoo_mysql mysql -u vendorwoo -p vendorwoo_mvp -e "SHOW TABLES;"
# Password: vendorwoo_pass
```

#### Adminer won't connect

**Check MySQL is running:**
```bash
docker logs vendorwoo_mysql

# Adminer URL: http://localhost:8080
# Server: mysql
# Username: vendorwoo
# Password: vendorwoo_pass
# Database: vendorwoo_mvp
```

---

### 6. Dependency Issues

#### Error: "@prisma/client not found"

**Solution:**
```bash
pnpm install
pnpm db:generate
```

#### Error: "Module not found" for any package

**Solution:**
```bash
# Reinstall all dependencies
rm -rf node_modules
pnpm install

# Regenerate Prisma
pnpm db:generate
```

#### Error: "typescript not found"

**Solution:**
```bash
pnpm install --save-dev typescript
```

---

### 7. Email Service Issues

#### Error: "Failed to send email"

**Cause:** SMTP credentials not set or incorrect

**Solution:**
1. Check SMTP configuration in .env.local:
```env
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
```

2. For Gmail:
   - Enable 2FA
   - Create App Password (not regular password)
   - Use App Password in SMTP_PASS

3. Test connection (development):
   - Check logs: `tail -f logs/combined.log`
   - Email errors logged but won't crash server

4. To skip email in development:
   - Comment out `emailService.sendVerificationEmail()` in auth.service.ts
   - Verification will be mocked

---

### 8. Docker Issues

#### Error: "docker-compose: command not found"

**Solution:**
```bash
# Install Docker Desktop which includes Docker Compose

# Or use docker compose (newer syntax)
docker compose up -d  # Instead of docker-compose up -d
```

#### Containers keep restarting

**Check logs:**
```bash
docker logs vendorwoo_mysql
docker logs vendorwoo_redis
```

**Common issues:**
```bash
# Insufficient resources
docker system prune -a

# Volume conflicts
docker volume rm vendorwoo_mysql_data

# Then restart
pnpm docker:down && pnpm docker:up
```

#### Permission denied errors

**Solution:**
```bash
# Run Docker commands with appropriate permissions
sudo docker ps

# Or add user to docker group
sudo usermod -aG docker $USER
newgrp docker
```

---

### 9. Development Server Issues

#### Hot reload not working

**Solution:**
```bash
# Kill and restart server
Ctrl+C

# Clear cache
rm -rf .next

# Restart
pnpm dev
```

#### Changes not reflecting

**Solution:**
1. Check if file was saved
2. Check server logs for errors
3. Restart dev server
4. Clear browser cache (Ctrl+Shift+Delete)

#### TypeScript errors after changes

**Solution:**
```bash
# Regenerate types
pnpm db:generate

# Restart server
Ctrl+C
pnpm dev:server
```

---

### 10. Build & Production Issues

#### Error: "Failed to build"

```bash
# Check for TypeScript errors
npx tsc --noEmit

# Check for ESLint errors
pnpm lint

# Clean and rebuild
rm -rf .next
pnpm build
```

#### Error: "Module resolution failed"

**Solution:**
```bash
# Check tsconfig.json paths are correct
cat tsconfig.json

# Verify all imports use correct paths
grep -r "import.*from" server/ | head -5

# Rebuild
pnpm build
```

---

## System Health Checks

### Complete System Check Script

```bash
#!/bin/bash
echo "=== VendorWoo Health Check ==="

echo "✓ Checking Node.js..."
node --version

echo "✓ Checking pnpm..."
pnpm --version

echo "✓ Checking Docker..."
docker --version

echo "✓ Checking containers..."
docker ps --format "{{.Names}}: {{.Status}}"

echo "✓ Testing API..."
curl -s http://localhost:3001/api/health | jq .

echo "✓ Testing database..."
docker exec vendorwoo_mysql mysqldump -u vendorwoo -pvendorwoo_pass vendorwoo_mvp --no-data | grep "CREATE TABLE" | wc -l

echo "✓ Checking logs..."
tail -5 logs/combined.log

echo "=== All checks complete ==="
```

Save as `health-check.sh` and run: `bash health-check.sh`

---

## Performance Issues

### High CPU Usage

**Check processes:**
```bash
# Docker containers
docker stats

# Node processes
ps aux | grep node
```

**Solutions:**
- Increase Docker memory limit
- Check logs for infinite loops
- Restart containers

### Slow Database Queries

**Check slow query log:**
```bash
docker exec vendorwoo_mysql mysql -u vendorwoo -pvendorwoo_pass \
  -e "SELECT * FROM mysql.slow_log\G"
```

**Solutions:**
- Verify indexes are created: `pnpm db:push`
- Check Adminer UI for table stats
- Use EXPLAIN for query analysis

---

## Logs Analysis

### Where to Find Logs

```
logs/
├── error.log       # Errors only
└── combined.log    # All levels

Docker logs:
docker logs vendorwoo_mysql    # Database
docker logs vendorwoo_redis    # Cache
```

### Viewing Logs

```bash
# Tail combined logs
tail -f logs/combined.log

# Watch Docker logs
docker logs -f vendorwoo_mysql

# Search for errors
grep "ERROR" logs/combined.log
```

### Log Levels

- `debug` - Detailed information
- `info` - General information
- `warn` - Warning messages
- `error` - Error messages

---

## Reset Everything (Nuclear Option)

If nothing else works:

```bash
# Stop and remove Docker
pnpm docker:down
docker system prune -a

# Clean dependencies
rm -rf node_modules pnpm-lock.yaml

# Clean Prisma
rm -rf prisma/.generated prisma/migrations

# Fresh install
pnpm install
pnpm db:generate

# Restart infrastructure
pnpm docker:up

# Wait for MySQL to be ready
sleep 30

# Push schema
pnpm db:push

# Start servers
pnpm dev
```

---

## Getting Help

1. **Check Logs**: `pnpm docker:logs`
2. **Verify Setup**: Follow `PHASE_1_SETUP.md`
3. **Test API**: Use curl commands from `API_DOCUMENTATION.md`
4. **Check Adminer**: http://localhost:8080
5. **Review Code**: Check relevant `.ts` file for implementation

---

## Common Command Reference

```bash
# Infrastructure
pnpm docker:up           # Start all services
pnpm docker:down         # Stop all services
pnpm docker:logs         # View container logs

# Database
pnpm db:push            # Sync schema
pnpm db:migrate         # Create migration
pnpm db:reset           # Reset DB (⚠️)
pnpm db:generate        # Regenerate client

# Development
pnpm dev                # Start all
pnpm dev:client         # Frontend only
pnpm dev:server         # Backend only
pnpm build              # Production build
pnpm start              # Production run
pnpm lint               # Check errors

# Testing API
curl http://localhost:3001/api/health
curl -X POST http://localhost:3001/api/auth/login ...
```

---

*Last Updated: Phase 1 Completion*
*For detailed setup instructions, see PHASE_1_SETUP.md*
