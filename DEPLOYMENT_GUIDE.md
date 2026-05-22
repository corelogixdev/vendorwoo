# VendorWoo MVP - Deployment Guide

## Pre-Deployment Checklist

### Security
- [ ] All environment variables configured in production
- [ ] JWT secrets rotated for production
- [ ] Database passwords changed from defaults
- [ ] Redis password configured
- [ ] HTTPS/TLS enabled
- [ ] Security headers deployed
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] SQL injection prevention verified
- [ ] XSS protection in place

### Performance
- [ ] Database indexes created and optimized
- [ ] Connection pooling configured
- [ ] Response compression enabled
- [ ] Caching strategy implemented
- [ ] CDN configured for static assets
- [ ] API response times < 200ms p95
- [ ] Frontend bundle optimized
- [ ] Images optimized

### Testing
- [ ] Unit tests passing (>80% coverage)
- [ ] Integration tests passing
- [ ] E2E tests passing
- [ ] Load testing completed
- [ ] Security testing completed
- [ ] Browser compatibility verified

### Monitoring
- [ ] Error tracking setup (Sentry)
- [ ] APM configured
- [ ] Logging centralized
- [ ] Alerts configured
- [ ] Uptime monitoring enabled
- [ ] Performance monitoring in place

### Documentation
- [ ] API documentation complete
- [ ] Operational runbooks ready
- [ ] Architecture diagrams updated
- [ ] README updated
- [ ] Support documentation ready

## Deployment Steps

### 1. Database Migrations
```bash
# Push schema changes
pnpm db:push

# Create backup before deployment
mysqldump -u root -p vendorwoo > backup.sql
```

### 2. Environment Setup
```bash
# Copy production environment file
cp .env.production .env.local

# Verify all secrets are set
pnpm verify-env
```

### 3. Build
```bash
# Build Next.js frontend
pnpm build

# Build backend
pnpm server:build
```

### 4. Dependencies
```bash
# Install production dependencies only
pnpm install --prod

# Verify no dev dependencies
pnpm list --prod-only
```

### 5. Testing
```bash
# Run all tests
pnpm test

# Run security audit
pnpm audit

# Run performance tests
pnpm test:performance
```

### 6. Deployment (Blue-Green)
```bash
# Start new instances (green)
docker-compose -f docker-compose.prod.yml up -d --scale api=3

# Health check
pnpm health-check

# Route traffic to green
./scripts/switch-traffic.sh

# Monitor old instances
./scripts/monitor.sh

# Shutdown blue (old instances)
docker-compose down
```

### 7. Post-Deployment
```bash
# Verify all services
pnpm verify-deployment

# Run smoke tests
pnpm test:smoke

# Monitor metrics for 30 minutes
./scripts/monitor-metrics.sh

# Notify team
./scripts/notify-deployment.sh
```

## Rollback Procedure

If issues occur:

```bash
# Stop current deployment
docker-compose down

# Restore from backup
mysql -u root -p vendorwoo < backup.sql

# Restart with previous version
docker-compose -f docker-compose.prod.yml up -d
```

## Performance Targets

| Metric | Target | Current |
|--------|--------|---------|
| API p95 latency | <200ms | - |
| Frontend FCP | <2s | - |
| Uptime | >99.9% | - |
| Error rate | <0.1% | - |
| Test coverage | >80% | - |

## Monitoring After Deployment

### Key Metrics to Watch
1. Error rate (should stay < 0.1%)
2. API response times (p95 < 200ms)
3. Database connections (should stay balanced)
4. Redis hit rate (target >90%)
5. CPU/Memory usage

### Alert Thresholds
- Error rate > 1% for 5 minutes
- p95 latency > 500ms
- Database connections > 80% of pool
- Memory usage > 85%
- Disk usage > 90%

## Scaling Considerations

### Horizontal Scaling
```bash
# Scale API instances
docker-compose -f docker-compose.prod.yml up -d --scale api=5

# Update load balancer
./scripts/update-lb.sh
```

### Database Scaling
- Enable read replicas for high load
- Implement connection pooling
- Archive old data quarterly
- Index optimization monthly

### Cache Optimization
- Increase Redis memory for hot data
- Configure cache eviction policy
- Monitor hit rates
- Adjust TTLs based on data patterns

## Support & Debugging

### Common Issues

**Issue: High latency**
```bash
# Check database queries
pnpm analyze-slow-queries

# Check Redis
redis-cli --latency

# Check node memory
docker stats
```

**Issue: Authentication failures**
```bash
# Verify JWT secret
echo $JWT_SECRET

# Check token expiry
pnpm debug-tokens
```

**Issue: Payment failures**
```bash
# Check Stripe connectivity
curl https://api.stripe.com/v1/health

# Review Stripe logs
pnpm logs:stripe
```

## Maintenance Tasks

### Daily
- Monitor error logs
- Check uptime metrics
- Verify automated backups

### Weekly
- Review performance metrics
- Analyze user feedback
- Check security alerts

### Monthly
- Database maintenance
- Security updates
- Performance optimization
- Capacity planning review

## Contact

For deployment issues:
- On-call: ops@vendorwoo.com
- Emergency: +1-XXX-XXX-XXXX
- Status page: https://status.vendorwoo.com
