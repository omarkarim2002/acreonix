# Acreonix Property Management System
## Migration & Feature Enhancement Timeline

**Document Version:** 1.0  
**Date:** October 21, 2025  
**Project:** Base44 to Node.js Backend Migration + Client Feature Requests

---

## Executive Summary

This document outlines a comprehensive plan to:
1. **Migrate** from Base44 backend to a custom Node.js + PostgreSQL backend
2. **Implement** new client-requested features (unified contacts, agents, social media)
3. **Timeline:** 10-12 weeks with a single full-time developer (parallelizable with team)

---

## Table of Contents

- [Current Stack Analysis](#current-stack-analysis)
- [Migration Strategy](#migration-strategy)
- [New Features Overview](#new-features-overview)
- [Detailed Timeline](#detailed-timeline)
- [Data Model Redesign](#data-model-redesign)
- [Risk Mitigation](#risk-mitigation)
- [Rollout Strategy](#rollout-strategy)

---

## Current Stack Analysis

### Frontend
- **Framework:** React 18 + Vite 6
- **Routing:** React Router 7
- **UI:** TailwindCSS 3 + Radix UI primitives
- **State:** React hooks + context (Currency, Language, Subscription)
- **Forms:** React Hook Form + Zod validation
- **Animations:** Framer Motion

### Backend (Current - Base44)
- **SDK:** `@base44/sdk` v0.1.2
- **Auth:** Base44 managed authentication
- **Entities:** 40+ entities (Property, Tenant, Lease, Transaction, etc.)
- **Functions:** Serverless functions via Base44
- **Integrations:** LLM, file storage, calendar sync

### Pain Points with Base44
- Limited control over data model evolution
- Vendor lock-in risks
- Custom reporting constraints
- Multi-tenancy complexity
- Integration bottlenecks

---

## Migration Strategy

### Chosen Stack

#### Backend
- **Runtime:** Node.js 20+ LTS
- **Framework:** Fastify 4.x (performance) or NestJS 10.x (structure)
- **Database:** PostgreSQL 16 with Row-Level Security (RLS)
- **ORM:** Prisma 5.x
- **Auth:** Passport.js + JWT (or Auth0/Clerk if budget allows)
- **File Storage:** AWS S3 / Cloudflare R2
- **Queue:** BullMQ with Redis
- **Caching:** Redis for sessions + hot data

#### Rationale
- **PostgreSQL over MongoDB:** Strong relational model (properties ↔ units ↔ leases ↔ tenants), ACID guarantees, money precision, RLS for multi-tenancy
- **Prisma ORM:** Type-safe queries, migrations, seeding, excellent DX
- **Fastify:** 2-3x faster than Express, async-first, production-ready

### Migration Phases

#### Phase 1: Foundation (Weeks 1-2)
- Set up Node.js backend repo
- Configure PostgreSQL + Prisma
- Implement authentication (JWT + refresh tokens)
- Create base middleware (RBAC, tenant isolation, logging)
- Deploy development environment

#### Phase 2: Core Entities (Weeks 3-5)
- Migrate critical entities with **redesigned unified models**
- Build REST/GraphQL APIs
- Implement frontend API client abstraction layer
- Feature flag system for gradual cutover

#### Phase 3: Business Logic (Weeks 6-7)
- Transaction handling (rent, payments, fees)
- Lease lifecycle management
- Maintenance workflows
- Financial calculations

#### Phase 4: Integrations (Week 8)
- File upload/download (S3)
- Email/SMS (SendGrid, Twilio)
- Calendar sync (Google, Microsoft)
- LLM proxy (OpenAI)

#### Phase 5: Data Migration (Week 9)
- Export from Base44
- Transform and validate
- Import with integrity checks
- Dual-write period (1-2 weeks)

#### Phase 6: Cutover & Hardening (Weeks 10-12)
- Freeze Base44 writes
- Final delta sync
- Production deployment
- Monitoring setup
- Performance tuning

---

## New Features Overview

### Feature 1: Unified Contacts (Owners + Tenants)
**Client Request:** "Create master cards of owners/renters on same page with selection whether if it's owner or renter or both... this way we don't have to duplicate information"

**Current State:**
- Separate pages: `PropertyOwners.jsx` and `Tenants.jsx`
- Duplicate data entry when same person is both owner and tenant
- Two separate forms and card layouts

**New Design:**
- Single **"Contacts"** or **"People"** page
- Role selector: `Owner`, `Tenant`, or `Both`
- Unified profile with relationship management
- One form, one master record

### Feature 2: Unified Agents (Property Managers + Sales Managers)
**Client Request:** "Similarly for agents... these can be sales agents or rental agents or both.. again single input page with selection option"

**Current State:**
- Separate pages: `PropertyManagers.jsx` and `SalesManagers.jsx`
- Duplicate data for agents handling both rentals and sales

**New Design:**
- Single **"Agents"** page
- Agent type selector: `Rental`, `Sales`, or `Both`
- Commission tracking per role
- Property assignment per type

### Feature 3: Social Media Integration
**Client Request:** "Other things to add is links to social media platforms... Facebook, Twitter, WhatsApp, etc"

**Implementation:**
- Add social links to footer in `Layout.jsx`
- Quick share actions on property listings
- Contact cards with social profiles (optional)
- Admin settings for global social accounts

### Feature 4: Reports Page Review
**Client Request:** "Perhaps Reports page can be reviewed later"

**Action:** Defer until post-migration; gather detailed requirements

---

## Detailed Timeline

### Week 0: Discovery & Setup (5 days)
**Goal:** Finalize architecture decisions and set up infrastructure

**Tasks:**
- [ ] Finalize Postgres vs Mongo decision → **Postgres selected**
- [ ] Choose auth provider (self-hosted vs managed)
- [ ] Set up GitHub repos (backend + infra)
- [ ] Provision PostgreSQL database (dev + staging)
- [ ] Configure CI/CD pipelines (GitHub Actions)
- [ ] Create ADRs (Architecture Decision Records)

**Deliverables:**
- Backend repo scaffolded with Fastify + Prisma
- PostgreSQL instance live
- CI/CD workflows configured
- ERD v1.0 with unified models

---

### Week 1: Backend Foundation
**Goal:** Authentication, authorization, and tenant isolation

**Tasks:**
- [ ] Implement JWT auth (login, register, refresh)
- [ ] Create `users`, `tenants`, `roles` tables
- [ ] Set up RLS policies for multi-tenancy
- [ ] Build RBAC middleware
- [ ] Create `/auth/*` and `/me` endpoints
- [ ] Seed initial admin user

**Deliverables:**
- Auth flow working end-to-end
- Postman/Insomnia collection
- Unit tests for auth service
- OpenAPI docs initialized

---

### Week 2: Core Domain Models (New Unified Entities)
**Goal:** Build unified `contacts` and `agents` tables

**Tasks:**
- [ ] Create `contacts` table (replaces `property_owners` + `tenants`)
  - Fields: `id`, `tenant_id`, `name`, `email`, `phone`, `roles[]` (owner/tenant/both)
- [ ] Create `agents` table (replaces `property_managers` + `sales_managers`)
  - Fields: `id`, `tenant_id`, `name`, `email`, `agent_types[]` (rental/sales/both)
- [ ] Create `contact_properties` relationship table (many-to-many)
- [ ] Create `agent_assignments` relationship table
- [ ] Build CRUD APIs: `/contacts`, `/agents`
- [ ] Implement validation (Zod schemas)

**Deliverables:**
- Prisma schema v1.0
- Migrations applied
- API endpoints tested
- Seed data for 10 contacts, 5 agents

---

### Week 3: Properties & Buildings
**Goal:** Migrate properties, buildings, units

**Tasks:**
- [ ] Create `properties`, `buildings`, `units` tables
- [ ] Implement ownership and management relationships
- [ ] Build `/properties/*`, `/buildings/*`, `/units/*` endpoints
- [ ] Add property status tracking (vacant/occupied)
- [ ] Implement capacity checks

**Deliverables:**
- Property management APIs complete
- Integration tests passing
- Sample properties seeded

---

### Week 4: Leases & Transactions
**Goal:** Core financial tracking

**Tasks:**
- [ ] Create `leases` table with lifecycle states
- [ ] Create `transactions` table (income/expense)
- [ ] Create `finance_accounts` for chart of accounts
- [ ] Implement rent calculation logic
- [ ] Build transaction categorization
- [ ] Create `/leases/*`, `/transactions/*` endpoints

**Deliverables:**
- Financial domain complete
- Transaction validation rules enforced
- Lease generation working

---

### Week 5: Frontend API Client Layer
**Goal:** Abstract Base44 → Node API calls behind feature flags

**Tasks:**
- [ ] Create `src/api/httpClient.ts` (Axios/Fetch wrapper)
- [ ] Build repository pattern: `src/api/repositories/*`
  - `ContactsRepository`
  - `AgentsRepository`
  - `PropertiesRepository`
  - `LeasesRepository`
  - `TransactionsRepository`
- [ ] Implement feature flag: `VITE_API_MODE=base44|node`
- [ ] Update 5 pages to use new abstraction (Dashboard, Properties, Contacts, Agents, Transactions)

**Deliverables:**
- Frontend API client library
- Feature flags working
- Side-by-side comparison (Base44 vs Node) successful

---

### Week 6: New UI - Unified Contacts Page
**Goal:** Replace `PropertyOwners.jsx` + `Tenants.jsx` with `Contacts.jsx`

**Tasks:**
- [ ] Create `src/pages/Contacts.jsx`
- [ ] Build `ContactForm.jsx` with role selector (owner/tenant/both)
- [ ] Create `ContactCard.jsx` unified display
- [ ] Add relationship management (properties owned, units rented)
- [ ] Implement search/filter by role
- [ ] Update sidebar navigation (`mainNavigation` in `Layout.jsx`)

**Deliverables:**
- Unified Contacts page deployed (feature-flagged)
- Old pages deprecated but kept for rollback
- Migration guide for existing data

---

### Week 7: New UI - Unified Agents Page
**Goal:** Replace `PropertyManagers.jsx` + `SalesManagers.jsx` with `Agents.jsx`

**Tasks:**
- [ ] Create `src/pages/Agents.jsx`
- [ ] Build `AgentForm.jsx` with agent type selector (rental/sales/both)
- [ ] Create `AgentCard.jsx` unified display
- [ ] Add commission tracking per role
- [ ] Implement property assignment modal (per type)
- [ ] Update sidebar navigation

**Deliverables:**
- Unified Agents page deployed
- Commission calculations integrated
- Assignment workflows tested

---

### Week 8: Integrations & Social Features
**Goal:** File storage, notifications, social links

**Tasks:**
- [ ] Implement S3/R2 file upload service
- [ ] Create lease document storage endpoints
- [ ] Set up SendGrid email service
- [ ] Set up Twilio SMS service
- [ ] Add social media footer to `Layout.jsx`
  - Facebook, Twitter, LinkedIn, WhatsApp, Instagram
- [ ] Add social share buttons on property listings
- [ ] Implement calendar sync (Google/Microsoft OAuth)

**Deliverables:**
- File uploads working
- Email/SMS notifications functional
- Social footer live
- Calendar sync MVP

---

### Week 9: Data Migration
**Goal:** Export Base44 data and import to PostgreSQL

**Tasks:**
- [ ] Write Base44 export scripts (use SDK to dump all entities to JSON)
- [ ] Create data transformation scripts
  - Map old `PropertyOwner` + `Tenant` → unified `Contact`
  - Map old managers → unified `Agent`
- [ ] Build validation checks (row counts, foreign key integrity)
- [ ] Run dry-run migrations in staging
- [ ] Implement dual-write mode (write to both Base44 and Node)

**Deliverables:**
- Export scripts complete
- Transform scripts validated
- Staging database populated
- Dual-write enabled for critical entities

---

### Week 10: Testing & QA
**Goal:** End-to-end testing and bug fixes

**Tasks:**
- [ ] Manual QA of all pages (old + new unified pages)
- [ ] Performance testing (load test with 1000 properties, 5000 tenants)
- [ ] Security audit (OWASP Top 10 checks)
- [ ] Cross-browser testing (Chrome, Safari, Firefox)
- [ ] Mobile responsiveness check
- [ ] Accessibility audit (WCAG AA)

**Deliverables:**
- QA report with bug list
- All critical bugs fixed
- Performance benchmarks documented

---

### Week 11: Production Cutover
**Goal:** Go live with Node backend

**Tasks:**
- [ ] Freeze Base44 writes (maintenance mode banner)
- [ ] Run final delta migration
- [ ] Deploy Node backend to production
- [ ] Switch `VITE_API_MODE=node` globally
- [ ] Monitor error rates (Sentry/DataDog)
- [ ] Run smoke tests on production
- [ ] Enable new unified pages for all users

**Deliverables:**
- Production cutover complete
- Base44 SDK deprecated
- Rollback plan documented and tested

---

### Week 12: Monitoring & Optimization
**Goal:** Stability, performance tuning, documentation

**Tasks:**
- [ ] Set up monitoring dashboards (Grafana + Prometheus)
- [ ] Configure alerts (error rate, latency, DB connections)
- [ ] Optimize slow queries (add indexes, materialized views)
- [ ] Write API documentation (OpenAPI/Swagger)
- [ ] Create user migration guide
- [ ] Conduct post-mortem and retrospective

**Deliverables:**
- Monitoring stack live
- API docs published
- Performance SLOs defined (e.g., p95 < 200ms)
- Migration retrospective report

---

## Data Model Redesign

### Unified Contacts Model

**Old (Base44):**
```typescript
// Separate entities
PropertyOwner { id, name, email, phone, properties[] }
Tenant { id, name, email, phone, property_id, lease_id }
```

**New (PostgreSQL):**
```sql
CREATE TABLE contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(50),
  roles TEXT[] NOT NULL, -- ['owner', 'tenant'] or both
  address TEXT,
  national_id VARCHAR(50),
  emergency_contact JSONB,
  notes TEXT,
  status VARCHAR(20) DEFAULT 'active',
  created_by_user VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE contact_properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id UUID NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  relationship_type VARCHAR(20) NOT NULL, -- 'owner' or 'tenant'
  ownership_percentage DECIMAL(5,2), -- for co-ownership
  lease_id UUID REFERENCES leases(id), -- if tenant
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_contacts_tenant ON contacts(tenant_id);
CREATE INDEX idx_contacts_roles ON contacts USING GIN(roles);
CREATE INDEX idx_contact_properties_contact ON contact_properties(contact_id);
CREATE INDEX idx_contact_properties_property ON contact_properties(property_id);
```

**Benefits:**
- Single source of truth for person data
- No duplicate emails/phones
- Easy to query "all contacts" or filter by role
- Supports complex scenarios (e.g., owns property A, rents unit in property B)

---

### Unified Agents Model

**Old (Base44):**
```typescript
// Separate entities
PropertyManager { id, name, email, company_id, properties[] }
SalesManager { id, name, email, company_id, sale_properties[] }
```

**New (PostgreSQL):**
```sql
CREATE TABLE agents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  agent_types TEXT[] NOT NULL, -- ['rental', 'sales'] or both
  company_id UUID REFERENCES companies(id),
  position VARCHAR(100),
  commission_rate_rental DECIMAL(5,2), -- e.g., 5.00 for 5%
  commission_rate_sales DECIMAL(5,2),
  license_number VARCHAR(100),
  is_active BOOLEAN DEFAULT true,
  notes TEXT,
  created_by_user VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE agent_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  property_id UUID REFERENCES properties(id), -- for rental
  sale_property_id UUID REFERENCES sale_properties(id), -- for sales
  assignment_type VARCHAR(20) NOT NULL, -- 'rental' or 'sales'
  commission_override DECIMAL(5,2),
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT check_one_property CHECK (
    (property_id IS NOT NULL AND sale_property_id IS NULL) OR
    (property_id IS NULL AND sale_property_id IS NOT NULL)
  )
);

CREATE INDEX idx_agents_tenant ON agents(tenant_id);
CREATE INDEX idx_agents_types ON agents USING GIN(agent_types);
CREATE INDEX idx_agent_assignments_agent ON agent_assignments(agent_id);
CREATE INDEX idx_agent_assignments_property ON agent_assignments(property_id);
CREATE INDEX idx_agent_assignments_sale_property ON agent_assignments(sale_property_id);
```

**Benefits:**
- Agents can handle both rental and sales without duplication
- Commission rates tracked per role
- Assignment history preserved
- Simplified reporting (total commissions per agent across both types)

---

### Row-Level Security (RLS) Example

```sql
-- Enable RLS on contacts table
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see contacts from their tenant
CREATE POLICY tenant_isolation_contacts ON contacts
  FOR ALL
  USING (tenant_id = current_setting('app.current_tenant_id')::UUID);

-- Similar policies for all multi-tenant tables
```

**Middleware to set tenant context:**
```typescript
// In Fastify middleware
app.addHook('onRequest', async (request, reply) => {
  const user = request.user; // From JWT
  await prisma.$executeRaw`SET LOCAL app.current_tenant_id = ${user.tenantId}`;
});
```

---

## Risk Mitigation

### Risk 1: Data Loss During Migration
**Mitigation:**
- Multiple backups before cutover
- Dry-run migrations in staging (3x minimum)
- Dual-write period with daily reconciliation reports
- Rollback plan with Base44 kept live for 2 weeks post-cutover

### Risk 2: Performance Degradation
**Mitigation:**
- Load testing with 2x expected traffic
- Database indexing strategy documented
- Redis caching for hot paths
- CDN for static assets
- Query monitoring from day one

### Risk 3: User Adoption of New Unified Pages
**Mitigation:**
- Feature flags to enable gradually (beta users first)
- In-app tooltips and guided tours
- Migration FAQ and video tutorials
- Side-by-side comparison period (old + new pages available)

### Risk 4: Third-Party Integration Failures
**Mitigation:**
- Graceful degradation (calendar sync fails → user can still work)
- Retry logic with exponential backoff
- Circuit breakers for external APIs
- Fallback to manual entry if automation fails

### Risk 5: Timeline Overrun
**Mitigation:**
- 20% buffer built into estimates
- Weekly stakeholder check-ins
- Prioritized MVP scope (defer nice-to-haves)
- Parallel workstreams where possible (backend + frontend)

---

## Rollout Strategy

### Beta Phase (Week 11, Days 1-3)
- Enable Node backend for **internal team only**
- Enable unified Contacts and Agents pages for **5 beta users**
- Monitor error rates, user feedback
- Fix critical bugs within 24 hours

### Soft Launch (Week 11, Days 4-5)
- Enable Node backend for **20% of users** (feature flag)
- Unified pages available to all, but old pages still accessible via toggle
- Collect feedback via in-app survey

### Full Launch (Week 11, Day 7)
- Switch **all users** to Node backend
- Deprecate old Property Owners and Tenants pages (redirect to Contacts)
- Deprecate old Manager pages (redirect to Agents)
- Remove Base44 SDK from frontend

### Post-Launch (Week 12+)
- Monitor for 2 weeks
- Address remaining bugs
- Decommission Base44 account (after data export backup)
- Celebrate! 🎉

---

## Success Metrics

### Migration Success
- [ ] Zero data loss (100% records migrated)
- [ ] API response times < 200ms (p95)
- [ ] Database queries < 50ms (p95)
- [ ] Zero critical bugs in production
- [ ] 99.9% uptime in first month

### Feature Adoption
- [ ] 80% of users try unified Contacts page within 1 week
- [ ] 50% of users prefer unified Agents page (survey)
- [ ] 90% of users can create a contact/agent without support
- [ ] Social share buttons clicked 100+ times/month

### Business Impact
- [ ] 30% reduction in duplicate data entry time (user survey)
- [ ] 50% faster property listing creation (timed tests)
- [ ] 20% increase in user satisfaction (NPS score)
- [ ] Zero vendor lock-in (can self-host or switch providers)

---

## Cost Breakdown (Monthly Estimates)

### Infrastructure
- **Database (PostgreSQL):** $50-200 (managed RDS/Supabase)
- **Backend Hosting (Node):** $30-100 (Render/Fly.io/Vercel)
- **Redis:** $15-50 (managed)
- **S3 Storage:** $10-50 (depends on file volume)
- **Monitoring:** $20-100 (DataDog/Sentry free tier initially)

**Total Infrastructure:** ~$125-500/month (vs Base44 likely $200-800/month)

### One-Time Costs
- **Development:** 12 weeks × $5,000-10,000/week = $60,000-120,000
- **OR DIY:** Free (your time investment)

---

## Recommended Next Steps

1. **Week 0 Tasks:**
   - [ ] Get approval for timeline and budget
   - [ ] Set up backend repo (I can scaffold this)
   - [ ] Provision PostgreSQL database
   - [ ] Export sample data from Base44 for analysis

2. **Quick Wins (Parallel to Migration):**
   - [ ] Implement social media footer (1 day, can do now)
   - [ ] Create UI mockups for unified Contacts and Agents pages
   - [ ] Document current Base44 entity relationships

3. **Decision Points:**
   - [ ] Self-hosted auth (Passport.js) vs managed (Auth0 $0-240/mo)
   - [ ] GraphQL vs REST (recommend REST for simplicity)
   - [ ] Hosting provider (Fly.io for global edge, Render for simplicity)

---

## Appendix

### A. Tech Stack Versions
- Node.js: 20.x LTS
- PostgreSQL: 16.x
- Prisma: 5.x
- Fastify: 4.x
- React: 18.2 (no change)
- Vite: 6.1 (no change)

### B. Useful Commands

```bash
# Backend setup
npm init -y
npm install fastify @fastify/cors @fastify/jwt prisma @prisma/client zod
npx prisma init
npx prisma migrate dev --name init

# Frontend API client
npm install axios
# OR keep native fetch

# Database seeding
npx prisma db seed

# Production deployment
docker build -t acreonix-api .
docker run -p 3000:3000 acreonix-api
```

### C. References
- [Prisma Best Practices](https://www.prisma.io/docs/guides/performance-and-optimization)
- [Fastify Documentation](https://www.fastify.io/docs/latest/)
- [PostgreSQL RLS Guide](https://www.postgresql.org/docs/16/ddl-rowsecurity.html)

---

**Document Control:**
- **Author:** Development Team
- **Reviewed By:** [Pending]
- **Approved By:** [Pending]
- **Next Review:** Post-Week 4 milestone

---

*End of Document*
