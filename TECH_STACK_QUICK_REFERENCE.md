# VendorWoo Tech Stack - Quick Reference Guide

## 🚀 MVP TECH STACK (Recommended for Launch)

### Frontend Stack
```json
{
  "framework": "Next.js 16 (App Router)",
  "language": "TypeScript 5.x",
  "styling": "Tailwind CSS 3.x + CSS Modules",
  "ui_components": "shadcn/ui (open source)",
  "forms": "React Hook Form + Zod",
  "state_management": {
    "async_queries": "TanStack Query (SWR)",
    "global_state": "Zustand"
  },
  "charts": "Recharts + shadcn charts",
  "email_templates": "React Email or MJML",
  "animations": "Framer Motion (optional)",
  "packages": [
    "next@16.x",
    "react@19.x",
    "tailwindcss@3.x",
    "@hookform/react",
    "zod",
    "@tanstack/react-query",
    "zustand",
    "recharts",
    "sonner",
    "next-auth@5"
  ]
}
```

### Backend Stack
```json
{
  "runtime": "Node.js 20 LTS",
  "framework": "Express.js with TypeScript",
  "database": "PostgreSQL 15+",
  "orm": "Prisma (lightweight) or Drizzle ORM",
  "cache": "Redis (self-hosted Docker)",
  "queue": "Bull (Redis-backed job queue)",
  "email": {
    "development": "Nodemailer + MailHog",
    "production": "SendGrid or Brevo API"
  },
  "authentication": "NextAuth.js v5 or custom JWT",
  "file_storage": "MinIO (S3-compatible, self-hosted)",
  "validation": "Zod + Class Validator",
  "logging": "Winston + Pino",
  "packages": [
    "express@4.x",
    "@prisma/client",
    "prisma",
    "redis",
    "bull",
    "nodemailer",
    "jsonwebtoken",
    "bcryptjs",
    "zod",
    "winston",
    "pino"
  ]
}
```

### AI/ML Stack
```json
{
  "llm_provider": "OpenAI (free credits for MVP)",
  "models": {
    "question_generation": "Mistral 7B (via Ollama) - free, local",
    "price_estimation": "GPT-3.5 Turbo - $30-50/month",
    "embeddings": "Sentence-Transformers (local) - free"
  },
  "vector_database": "Weaviate (self-hosted Docker) - free",
  "rag_framework": "LangChain (open source)",
  "deployment": "Ollama (local) + HuggingFace Inference API",
  "packages": [
    "langchain",
    "openai",
    "@ai-sdk/openai",
    "axios",
    "js-tiktoken",
    "weaviate-client"
  ]
}
```

### Infrastructure Stack
```json
{
  "deployment": "DigitalOcean App Platform or Docker Compose",
  "hosting": "DigitalOcean Droplet (2vCPU, 4GB RAM) - $24/mo",
  "database_hosting": "DigitalOcean Managed PostgreSQL - $15/mo",
  "redis_hosting": "Self-hosted Docker on main server - free",
  "file_storage": "MinIO on main server - free",
  "cdn": "Cloudflare (free tier)",
  "ssl": "Let's Encrypt (free)",
  "dns": "Cloudflare or AWS Route53 (free tier)",
  "monitoring": "Prometheus + Grafana (self-hosted) - free",
  "logging": "ELK Stack (self-hosted) - free",
  "ci_cd": "GitHub Actions - free",
  "docker": "Docker + Docker Compose",
  "reverse_proxy": "Nginx (included in Docker)"
}
```

### Development Tools
```json
{
  "vcs": "Git + GitHub (free private repos)",
  "package_manager": "pnpm (faster than npm)",
  "build_tool": "Turbopack (Next.js built-in)",
  "linting": "ESLint + Prettier",
  "testing": {
    "unit": "Vitest",
    "component": "React Testing Library",
    "e2e": "Playwright",
    "api": "Postman or Insomnia"
  },
  "database_tools": "pgAdmin (free) or DBeaver",
  "api_documentation": "Swagger/OpenAPI + Swagger UI",
  "local_ai": "Ollama (open source)",
  "email_testing": "MailHog (self-hosted)",
  "container_dev": "Docker Desktop",
  "monorepo": "Turborepo"
}
```

---

## 💰 MVP COST BREAKDOWN (Monthly)

| Category | Service | Cost | Notes |
|----------|---------|------|-------|
| **Hosting** | DigitalOcean Droplet | $24 | 2vCPU, 4GB RAM |
| **Database** | DigitalOcean PostgreSQL | $15 | Managed service |
| **Cache** | Redis (Docker) | $0 | Self-hosted |
| **File Storage** | MinIO (Docker) | $0 | Self-hosted |
| **Email** | Nodemailer + SMTP | $1-5 | Free or cheap SMTP |
| **AI/ML** | OpenAI API | $30-50 | Price estimations only |
| **CDN** | Cloudflare | $0 | Free tier |
| **Monitoring** | Prometheus + Grafana | $0 | Self-hosted |
| **Domain** | Cloudflare | $1 | $12/year |
| **Misc Tools** | GitHub, Slack, etc. | $0 | Free tier |
| **TOTAL (Infra)** | | **$71-95/mo** | |
| **Team** | 1 Engineer (support) | $5,000 | First 3 months |
| **TOTAL with Team** | | **$5,071-5,095/mo** | |

**Year 1 Total (Infrastructure Only):** ~$1,200
**Year 1 Total (With 1-2 Engineers):** ~$60,000-80,000

---

## 🔄 PRODUCTION TECH STACK (After MVP Success)

### Key Changes from MVP

```json
{
  "upgraded_components": {
    "ai_models": {
      "before": "Mistral 7B (local)",
      "after": "GPT-4 Turbo + fine-tuning",
      "cost_increase": "+$200/mo"
    },
    "database": {
      "before": "Self-hosted PostgreSQL",
      "after": "Supabase or AWS RDS",
      "cost_increase": "+$25-50/mo"
    },
    "cache": {
      "before": "Redis (Docker)",
      "after": "Upstash Redis (managed)",
      "cost_increase": "+$20/mo"
    },
    "file_storage": {
      "before": "MinIO (self-hosted)",
      "after": "Vercel Blob or AWS S3",
      "cost_increase": "+$10-50/mo"
    },
    "deployment": {
      "before": "DigitalOcean Droplet",
      "after": "Vercel + AWS",
      "cost_increase": "+$100-200/mo"
    },
    "monitoring": {
      "before": "Prometheus + Grafana",
      "after": "Datadog / Sentry",
      "cost_increase": "+$100-300/mo"
    },
    "email": {
      "before": "Nodemailer + SMTP",
      "after": "SendGrid / Brevo",
      "cost_increase": "+$20-50/mo"
    }
  },
  "added_services": {
    "search": "Algolia or Elasticsearch - $50-200/mo",
    "analytics": "PostHog or Mixpanel - $50-200/mo",
    "sms": "Twilio - $20-100/mo",
    "error_tracking": "Sentry - $50/mo"
  },
  "total_monthly_increase": "+$800-1,500/mo"
}
```

---

## 📊 DATABASE SCHEMA (PostgreSQL)

### Core Tables

```sql
-- Users table (Buyers & Suppliers)
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('buyer', 'supplier', 'admin'),
  company_name VARCHAR(255),
  country VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  verified_at TIMESTAMP
);

-- Buyer profiles
CREATE TABLE buyer_profiles (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  industry VARCHAR(100),
  sourcing_frequency VARCHAR(50),
  company_size VARCHAR(50),
  budget_range_min DECIMAL(10, 2),
  budget_range_max DECIMAL(10, 2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Supplier profiles
CREATE TABLE supplier_profiles (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  business_license VARCHAR(255),
  years_in_business INTEGER,
  annual_turnover DECIMAL(15, 2),
  certifications TEXT[], -- Array: ISO, CE, RoHS, FDA, etc.
  payment_methods TEXT[], -- Array: 30-70, 50-50, T/T, L/C, etc.
  lead_time_min_days INTEGER,
  lead_time_max_days INTEGER,
  moq INTEGER,
  approval_status ENUM('pending', 'approved', 'suspended', 'rejected'),
  approved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- RFQs (Request For Quotes)
CREATE TABLE rfqs (
  id UUID PRIMARY KEY,
  buyer_id UUID REFERENCES users(id),
  product_category VARCHAR(100),
  product_description TEXT,
  quantity_needed INTEGER,
  budget_range_min DECIMAL(10, 2),
  budget_range_max DECIMAL(10, 2),
  delivery_timeline VARCHAR(50), -- ASAP, 1-2 weeks, 1-3 months, flexible
  special_requirements TEXT,
  images_urls TEXT[], -- Up to 3 images
  
  -- AI-generated answers
  ai_questions JSONB, -- Array of 5 Q&A objects
  
  -- AI price estimate
  estimated_price_min DECIMAL(10, 2),
  estimated_price_max DECIMAL(10, 2),
  price_confidence DECIMAL(3, 2), -- 0.75 = 75%
  estimated_total DECIMAL(15, 2),
  
  status ENUM('draft', 'pending_review', 'suppliers_assigned', 'quotes_received', 'quote_selected', 'completed'),
  admin_notes TEXT,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  submitted_at TIMESTAMP
);

-- RFQ Assignments (which suppliers are assigned to this RFQ)
CREATE TABLE rfq_assignments (
  id UUID PRIMARY KEY,
  rfq_id UUID REFERENCES rfqs(id) ON DELETE CASCADE,
  supplier_id UUID REFERENCES users(id),
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  email_sent_at TIMESTAMP,
  UNIQUE(rfq_id, supplier_id)
);

-- Quotes from suppliers
CREATE TABLE quotes (
  id UUID PRIMARY KEY,
  rfq_id UUID REFERENCES rfqs(id) ON DELETE CASCADE,
  supplier_id UUID REFERENCES users(id),
  
  unit_price DECIMAL(10, 4) NOT NULL,
  moq INTEGER NOT NULL,
  delivery_time_days INTEGER NOT NULL,
  lead_time_days INTEGER NOT NULL,
  certifications TEXT[], -- ISO, CE, RoHS, FDA, REACH, etc.
  payment_terms VARCHAR(100), -- 30-70, 50-50, T/T, L/C, Custom
  warranty_period VARCHAR(100), -- 3mo, 6mo, 1yr, 2yr, custom
  currency VARCHAR(3), -- USD, EUR, GBP, CNY, etc.
  total_price DECIMAL(15, 2), -- unit_price * rfq.quantity
  
  notes TEXT,
  special_offer TEXT,
  
  status ENUM('draft', 'submitted', 'selected', 'rejected', 'completed'),
  selected_at TIMESTAMP,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  submitted_at TIMESTAMP
);

-- Notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  type VARCHAR(50), -- 'rfq_submitted', 'quote_received', 'assigned_rfq', etc.
  title VARCHAR(255),
  message TEXT,
  related_rfq_id UUID REFERENCES rfqs(id),
  related_quote_id UUID REFERENCES quotes(id),
  read_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Audit logs
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  action VARCHAR(100),
  resource_type VARCHAR(50), -- 'rfq', 'quote', 'supplier', etc.
  resource_id UUID,
  changes JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_rfqs_buyer_id ON rfqs(buyer_id);
CREATE INDEX idx_rfqs_status ON rfqs(status);
CREATE INDEX idx_quotes_rfq_id ON quotes(rfq_id);
CREATE INDEX idx_quotes_supplier_id ON quotes(supplier_id);
CREATE INDEX idx_quotes_status ON quotes(status);
CREATE INDEX idx_rfq_assignments_rfq_id ON rfq_assignments(rfq_id);
CREATE INDEX idx_rfq_assignments_supplier_id ON rfq_assignments(supplier_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(read_at);
```

---

## 🔐 API ENDPOINTS (REST - MVP Version)

### Authentication
```
POST   /api/auth/register          - Register new user
POST   /api/auth/login             - Login user
POST   /api/auth/logout            - Logout user
POST   /api/auth/verify-email      - Verify email
POST   /api/auth/forgot-password   - Request password reset
POST   /api/auth/reset-password    - Reset password
POST   /api/auth/refresh           - Refresh JWT token
GET    /api/auth/me                - Get current user
```

### Buyer RFQs
```
POST   /api/buyer/rfqs              - Create new RFQ
GET    /api/buyer/rfqs              - List buyer's RFQs
GET    /api/buyer/rfqs/:id          - Get RFQ details
PUT    /api/buyer/rfqs/:id          - Update RFQ
DELETE /api/buyer/rfqs/:id          - Delete RFQ draft
POST   /api/buyer/rfqs/:id/submit   - Submit RFQ (triggers AI)
POST   /api/buyer/rfqs/:id/ai-questions - Get AI follow-up questions
POST   /api/buyer/rfqs/:id/price-estimate - Get AI price estimate
GET    /api/buyer/rfqs/:id/quotes   - Get all quotes for RFQ
POST   /api/buyer/rfqs/:id/select-quote - Select a quote
```

### Supplier Quotes
```
GET    /api/supplier/rfqs           - List available RFQs
GET    /api/supplier/rfqs/:id       - Get RFQ details
POST   /api/supplier/quotes         - Submit quote for RFQ
GET    /api/supplier/quotes         - List supplier's quotes
GET    /api/supplier/quotes/:id     - Get quote details
PUT    /api/supplier/quotes/:id     - Update quote (if draft)
DELETE /api/supplier/quotes/:id     - Delete quote draft
```

### Admin
```
GET    /api/admin/dashboard         - Admin dashboard metrics
GET    /api/admin/rfqs              - List all RFQs (pending)
GET    /api/admin/rfqs/:id          - Get RFQ details
POST   /api/admin/rfqs/:id/assign   - Assign suppliers to RFQ
GET    /api/admin/suppliers         - List all suppliers
POST   /api/admin/suppliers/:id/approve - Approve supplier
POST   /api/admin/suppliers/:id/suspend - Suspend supplier
GET    /api/admin/analytics         - Get analytics data
GET    /api/admin/analytics/reports - Get detailed reports
```

---

## 🗄️ CACHING STRATEGY

```javascript
// Redis cache keys structure
rfq:{rfqId}                    // RFQ details
rfq:{rfqId}:quotes             // Quotes for RFQ (TTL: 30 min)
supplier:{supplierId}:profile  // Supplier profile (TTL: 1 hour)
supplier:{supplierId}:quotes   // Supplier's quotes (TTL: 30 min)
buyer:{buyerId}:rfqs           // Buyer's RFQs (TTL: 5 min)
price_estimate:{rfqId}         // AI price estimate (TTL: 2 hours)
ai_questions:{rfqId}           // AI questions (TTL: 24 hours)
analytics:{period}             // Analytics data (TTL: 1 hour)
```

---

## 📧 EMAIL TEMPLATES (To Build)

1. **Buyer Registration Confirmation**
   - Welcome message
   - Verification link
   - Next steps

2. **RFQ Submitted Confirmation**
   - RFQ summary
   - Expected timeline
   - Dashboard link

3. **Supplier Assignment Notification**
   - New RFQ details
   - Submission deadline
   - Link to respond

4. **Quote Received Notification** (to Buyer)
   - Quote summary
   - Supplier details
   - Comparison link

5. **Quote Selected Notification** (to Supplier)
   - Confirmation
   - Buyer contact info (prepared for later)
   - Next steps

6. **Quote Rejected Notification** (to Supplier)
   - Rejection message
   - Feedback
   - Next opportunities

---

## 🚀 DEPLOYMENT CHECKLIST

### Pre-Launch
- [ ] Database migrations tested
- [ ] Environment variables configured
- [ ] SSL/TLS certificates installed
- [ ] Email delivery tested
- [ ] API rate limiting configured
- [ ] Logging and monitoring active
- [ ] Backup strategy implemented
- [ ] Security headers configured
- [ ] CORS properly configured
- [ ] API documentation complete

### Launch
- [ ] Traffic monitoring enabled
- [ ] Error tracking active
- [ ] Database backups running
- [ ] On-call schedule established
- [ ] Runbooks documented
- [ ] Stakeholder notifications ready

### Post-Launch
- [ ] Daily health checks
- [ ] Weekly performance reviews
- [ ] Monthly security updates
- [ ] Quarterly infrastructure review

---

## 📈 PERFORMANCE TARGETS (MVP)

| Metric | Target | Tool |
|--------|--------|------|
| API Response Time | < 200ms | New Relic / Datadog |
| Page Load Time | < 2s | Vercel Web Analytics |
| Database Query Time | < 50ms | pgAdmin / CloudBeaver |
| Cache Hit Rate | > 80% | Redis monitoring |
| Uptime | > 99.5% | Uptime Robot |
| Error Rate | < 0.1% | Sentry |

---

## 🔗 USEFUL COMMANDS

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Run database migrations
pnpm db:migrate

# Start Redis
docker run -d -p 6379:6379 redis:latest

# Start PostgreSQL
docker run -d -e POSTGRES_PASSWORD=password -p 5432:5432 postgres:15

# Start Ollama (for local LLM)
ollama serve

# Run tests
pnpm test

# Build for production
pnpm build

# Start production server
pnpm start

# Deploy to production
git push origin main

# Check logs
docker logs <container-id>
```

---

## 📚 REFERENCES & DOCUMENTATION

- [Next.js 16 Docs](https://nextjs.org)
- [Prisma Docs](https://prisma.io)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [Redis Docs](https://redis.io/docs/)
- [OpenAI API](https://platform.openai.com/docs)
- [LangChain JS](https://js.langchain.com)
- [Vercel AI SDK](https://sdk.vercel.ai)
- [shadcn/ui Components](https://ui.shadcn.com)
- [Tailwind CSS](https://tailwindcss.com)

---

**Last Updated:** May 2026
**Version:** 1.0 MVP
