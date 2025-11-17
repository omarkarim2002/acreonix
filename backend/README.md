# Acreonix Backend API

Node.js + Fastify + PostgreSQL + Prisma backend for the Acreonix property management system.

## 🚀 Features

- **RESTful API** with 16 resource endpoints
- **Swagger/OpenAPI Documentation** at `/docs`
- **JWT Authentication** with bcrypt password hashing
- **Multi-tenant Row-Level Security**
- **PostgreSQL + Prisma ORM**
- **Docker containerization** for easy deployment
- **40+ database models** covering the full property management lifecycle

---

## 📋 Prerequisites

- **Node.js 20+** (LTS recommended)
- **Docker & Docker Compose** (for containerized PostgreSQL)
- **PostgreSQL 16** (if running locally without Docker)

---

## 🛠 Installation

### 1. Install dependencies

```bash
cd backend
npm install
```

### 2. Configure environment variables

```bash
# Copy the example .env file
cp .env.example .env

# Edit .env and update if needed:
# - DATABASE_URL (default works with Docker setup)
# - JWT_SECRET (change in production!)
# - CORS_ORIGIN (match your frontend URL)
```

### 3. Start PostgreSQL with Docker

```bash
# Start containers (PostgreSQL + Redis)
docker compose up -d

# Check container status
docker compose ps

# View logs
docker compose logs -f postgres
```

**Alternative: Local PostgreSQL**

If you prefer using local PostgreSQL:

```bash
# Create database
createdb acreonix_db

# Update DATABASE_URL in .env to match your local setup
# Example: DATABASE_URL="postgresql://youruser:yourpass@localhost:5432/acreonix_db"
```

### 4. Initialize database with Prisma

```bash
# Generate Prisma Client
npm run prisma:generate

# Create database schema (runs migrations)
npx prisma migrate dev --name init

# (Optional) Open Prisma Studio to view data
npx prisma studio
```

### 5. Start the development server

```bash
npm run dev
```

Server will start at **http://localhost:3001**

---

## 📖 API Documentation

Once the server is running, access:

- **Swagger UI**: http://localhost:3001/docs
- **Health Check**: http://localhost:3001/health

---

## 🗂 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get JWT token
- `GET /api/auth/me` - Get current user profile
- `PATCH /api/auth/me` - Update user profile
- `POST /api/auth/change-password` - Change password
- `POST /api/auth/logout` - Logout (invalidate token)

### Properties
- `GET /api/properties` - List properties (with filters)
- `GET /api/properties/:id` - Get property by ID
- `POST /api/properties` - Create property
- `PATCH /api/properties/:id` - Update property
- `DELETE /api/properties/:id` - Delete property

### Tenants
- `GET /api/tenants` - List tenants
- `GET /api/tenants/:id` - Get tenant by ID
- `POST /api/tenants` - Create tenant
- `PATCH /api/tenants/:id` - Update tenant
- `DELETE /api/tenants/:id` - Delete tenant

### Leases
- `GET /api/leases` - List leases
- `GET /api/leases/:id` - Get lease by ID
- `POST /api/leases` - Create lease
- `PATCH /api/leases/:id` - Update lease
- `DELETE /api/leases/:id` - Delete lease

### Transactions
- `GET /api/transactions` - List transactions (income/expense)
- `GET /api/transactions/:id` - Get transaction by ID
- `POST /api/transactions` - Create transaction
- `PATCH /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction

### Property Owners
- `GET /api/owners` - List property owners
- `GET /api/owners/:id` - Get owner by ID
- `POST /api/owners` - Create owner
- `PATCH /api/owners/:id` - Update owner
- `DELETE /api/owners/:id` - Delete owner

### Property Managers
- `GET /api/managers` - List property managers
- `GET /api/managers/:id` - Get manager by ID
- `POST /api/managers` - Create manager
- `PATCH /api/managers/:id` - Update manager
- `DELETE /api/managers/:id` - Delete manager

### Buildings
- `GET /api/buildings` - List buildings
- `GET /api/buildings/:id` - Get building by ID
- `POST /api/buildings` - Create building
- `PATCH /api/buildings/:id` - Update building
- `DELETE /api/buildings/:id` - Delete building

### Maintenance
- `GET /api/maintenance` - List maintenance requests
- `GET /api/maintenance/:id` - Get maintenance request by ID
- `POST /api/maintenance` - Create maintenance request
- `PATCH /api/maintenance/:id` - Update maintenance request
- `DELETE /api/maintenance/:id` - Delete maintenance request

### Vendors
- `GET /api/vendors` - List vendors
- `GET /api/vendors/:id` - Get vendor by ID
- `POST /api/vendors` - Create vendor
- `PATCH /api/vendors/:id` - Update vendor
- `DELETE /api/vendors/:id` - Delete vendor

### Sale Properties
- `GET /api/sale-properties` - List sale properties
- `GET /api/sale-properties/:id` - Get sale property by ID
- `POST /api/sale-properties` - Create sale property
- `PATCH /api/sale-properties/:id` - Update sale property
- `DELETE /api/sale-properties/:id` - Delete sale property

### Sales Managers
- `GET /api/sales-managers` - List sales managers
- `GET /api/sales-managers/:id` - Get sales manager by ID
- `POST /api/sales-managers` - Create sales manager
- `PATCH /api/sales-managers/:id` - Update sales manager
- `DELETE /api/sales-managers/:id` - Delete sales manager

### Finance
- `GET /api/finance` - List finance accounts
- `GET /api/finance/:id` - Get finance account by ID
- `POST /api/finance` - Create finance account
- `PATCH /api/finance/:id` - Update finance account
- `DELETE /api/finance/:id` - Delete finance account

### Messages
- `GET /api/messages` - List messages
- `GET /api/messages/:id` - Get message by ID
- `POST /api/messages` - Create message
- `PATCH /api/messages/:id` - Update message
- `DELETE /api/messages/:id` - Delete message

### Legal
- `GET /api/legal/cases` - List legal cases
- `POST /api/legal/cases` - Create legal case
- `PATCH /api/legal/cases/:id` - Update legal case
- `DELETE /api/legal/cases/:id` - Delete legal case
- `GET /api/legal/compliance` - List compliance checks
- `POST /api/legal/compliance` - Create compliance check

### Business
- `GET /api/business` - List business accounts
- `GET /api/business/:id` - Get business account by ID
- `POST /api/business` - Create business account
- `PATCH /api/business/:id` - Update business account
- `DELETE /api/business/:id` - Delete business account

### Reports
- `GET /api/reports/financial-summary` - Financial income/expense report
- `GET /api/reports/occupancy` - Property occupancy report
- `GET /api/reports/maintenance` - Maintenance requests report
- `GET /api/reports/lease-expiry` - Leases expiring soon report

---

## 🔐 Authentication

All API endpoints (except `/health` and auth registration/login) require JWT authentication.

### Getting a Token

```bash
# Register a new user
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"securepass123","name":"John Doe"}'

# Login to get JWT token
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"securepass123"}'
```

Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "123",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

### Using the Token

Include the JWT token in the `Authorization` header:

```bash
curl -X GET http://localhost:3001/api/properties \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 🗄 Database Schema

The Prisma schema includes 40+ models:

- **Users & Authentication**: User, TenantLogin
- **Properties**: Property, Building, PropertyOwner, PropertyManager, ManagementCompany
- **Tenants & Leases**: Tenant, Lease, LeaseDocument
- **Financials**: Transaction, FinanceAccount
- **Maintenance**: MaintenanceRequest, Vendor
- **Sales**: SaleProperty, SalesManager, SalesCompany, SalePropertyOwner
- **Communication**: Message
- **Legal**: LegalCase, ComplianceCheck
- **Business**: BusinessAccount, EmployeeAccount
- **Subscriptions**: UserSubscription

### Multi-tenant Security

All models include `created_by_user` field to enforce row-level security. Users can only access data they created.

---

## 📦 Project Structure

```
backend/
├── src/
│   ├── server.js              # Main Fastify server
│   └── routes/
│       ├── auth.js            # Authentication routes
│       ├── properties.js      # Property CRUD
│       ├── tenants.js         # Tenant CRUD
│       ├── leases.js          # Lease CRUD
│       ├── transactions.js    # Transaction CRUD
│       ├── owners.js          # Property owner CRUD
│       ├── managers.js        # Property manager CRUD
│       ├── buildings.js       # Building CRUD
│       ├── maintenance.js     # Maintenance request CRUD
│       ├── vendors.js         # Vendor CRUD
│       ├── sale-properties.js # Sale property CRUD
│       ├── sales-managers.js  # Sales manager CRUD
│       ├── finance.js         # Finance account CRUD
│       ├── messages.js        # Message CRUD
│       ├── legal.js           # Legal case & compliance CRUD
│       ├── business.js        # Business account CRUD
│       └── reports.js         # Reporting endpoints
├── prisma/
│   └── schema.prisma          # Database schema
├── docker-compose.yml         # Docker orchestration
├── Dockerfile                 # Backend container image
├── package.json
└── .env                       # Environment variables
```

---

## 🧪 Testing with Postman

1. Import the Swagger schema into Postman:
   - Visit http://localhost:3001/docs/json
   - Copy the JSON
   - In Postman: Import > Paste Raw Text

2. Set up environment variables:
   - `base_url`: http://localhost:3001
   - `token`: (set after login)

3. Test authentication flow:
   - Register user → Get 201 response
   - Login → Get JWT token → Save to `token` variable
   - Test authenticated endpoints

---

## 🐳 Docker Commands

```bash
# Start containers
docker compose up -d

# Stop containers
docker compose down

# View logs
docker compose logs -f

# Restart containers
docker compose restart

# Remove containers and volumes
docker compose down -v

# Access PostgreSQL shell
docker compose exec postgres psql -U acreonix -d acreonix_db
```

---

## 📊 Prisma Commands

```bash
# Generate Prisma Client
npm run prisma:generate

# Create new migration
npx prisma migrate dev --name your_migration_name

# Apply migrations to production
npx prisma migrate deploy

# Open Prisma Studio (GUI database browser)
npx prisma studio

# Reset database (⚠️ deletes all data)
npx prisma migrate reset

# Seed database (if seed script exists)
npx prisma db seed
```

---

## 🚀 Production Deployment

### Build Docker Image

```bash
docker build -t acreonix-backend:latest .
```

### Environment Variables for Production

Update `.env`:

```bash
NODE_ENV=production
JWT_SECRET="your-super-secure-production-jwt-secret"
DATABASE_URL="postgresql://user:pass@prod-db-host:5432/acreonix_prod"
CORS_ORIGIN="https://yourdomain.com"
```

### Run Production Container

```bash
docker run -d \
  -p 3001:3001 \
  --env-file .env \
  --name acreonix-api \
  acreonix-backend:latest
```

---

## 🔧 Troubleshooting

### Port 3001 already in use

```bash
# Find process using port 3001
lsof -ti:3001

# Kill process
kill -9 $(lsof -ti:3001)
```

### PostgreSQL connection error

```bash
# Check if containers are running
docker compose ps

# Restart PostgreSQL
docker compose restart postgres

# Check PostgreSQL logs
docker compose logs postgres
```

### Prisma Client not generated

```bash
npm run prisma:generate
```

---

## 📝 Next Steps

1. ✅ **Backend API created** (all 16 route modules)
2. ⏳ **Install Docker** and run `docker compose up -d`
3. ⏳ **Run Prisma migrations**: `npx prisma migrate dev --name init`
4. ⏳ **Test APIs** with Postman (screenshots for client deliverable)
5. ⏳ **Frontend integration**: Create API adapter to replace Base44 SDK

---

## 📚 Additional Resources

- [Fastify Documentation](https://www.fastify.io/docs/latest/)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [JWT Best Practices](https://jwt.io/introduction)

---

## 📧 Support

For issues or questions, contact Binary Mind Technologies.

---

**Built with ❤️ by Binary Mind Technologies**
