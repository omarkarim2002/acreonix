# API Quick Reference Guide

Base URL: `http://localhost:3001`

## Authentication Flow

### 1. Register User
```bash
POST /api/auth/register
Content-Type: application/json

{
  "email": "admin@acreonix.com",
  "password": "SecurePass123!",
  "name": "Admin User",
  "role": "admin"
}
```

**Response**: `201 Created`
```json
{
  "id": "cm3abc123...",
  "email": "admin@acreonix.com",
  "name": "Admin User",
  "role": "admin",
  "created_at": "2024-11-07T..."
}
```

---

### 2. Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@acreonix.com",
  "password": "SecurePass123!"
}
```

**Response**: `200 OK`
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "cm3abc123...",
    "email": "admin@acreonix.com",
    "name": "Admin User",
    "role": "admin"
  }
}
```

**Save the token!** Use it in all subsequent requests.

---

### 3. Get Current User
```bash
GET /api/auth/me
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response**: `200 OK`
```json
{
  "id": "cm3abc123...",
  "email": "admin@acreonix.com",
  "name": "Admin User",
  "role": "admin"
}
```

---

## Property Management

### Create Property
```bash
POST /api/properties
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "name": "Sunset Apartments Unit 5A",
  "address": "123 Main St, Apt 5A",
  "city": "Dubai",
  "country": "UAE",
  "monthly_rent": "5000",
  "currency": "AED",
  "property_type": "apartment",
  "status": "vacant",
  "owner_id": "owner-uuid-here",
  "manager_id": "manager-uuid-here"
}
```

---

### List Properties (with filters)
```bash
GET /api/properties?status=vacant&city=Dubai&page=1&limit=20
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response**: `200 OK`
```json
{
  "data": [
    {
      "id": "prop-123",
      "name": "Sunset Apartments Unit 5A",
      "address": "123 Main St, Apt 5A",
      "status": "vacant",
      "monthly_rent": "5000",
      "owner": { "id": "...", "name": "John Doe" },
      "manager": { "id": "...", "name": "Jane Smith" }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "totalPages": 3
  }
}
```

---

### Update Property
```bash
PATCH /api/properties/prop-123
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "status": "occupied",
  "monthly_rent": "5500"
}
```

---

### Delete Property
```bash
DELETE /api/properties/prop-123
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## Tenant Management

### Create Tenant
```bash
POST /api/tenants
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "name": "Ahmed Al-Farsi",
  "email": "ahmed@example.com",
  "phone": "+971501234567",
  "property_id": "prop-123",
  "lease_start": "2024-11-01",
  "lease_end": "2025-10-31",
  "security_deposit": "5000",
  "currency": "AED",
  "status": "active",
  "rent_frequency": "monthly",
  "rent_payment_method": "bank_transfer"
}
```

---

### List Tenants
```bash
GET /api/tenants?property_id=prop-123&status=active
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## Lease Management

### Create Lease
```bash
POST /api/leases
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "property_id": "prop-123",
  "tenant_id": "tenant-456",
  "rent_amount": "5000",
  "rent_frequency": "monthly",
  "security_deposit": "5000",
  "currency": "AED",
  "lease_start": "2024-11-01",
  "lease_end": "2025-10-31",
  "status": "active",
  "lease_terms": "Standard residential lease agreement..."
}
```

---

## Transaction Management

### Create Income Transaction (Rent Payment)
```bash
POST /api/transactions
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "property_id": "prop-123",
  "tenant_id": "tenant-456",
  "lease_id": "lease-789",
  "type": "income",
  "category": "rent",
  "amount": "5000",
  "currency": "AED",
  "date": "2024-11-01",
  "payment_method": "bank_transfer",
  "status": "completed",
  "description": "November 2024 rent payment"
}
```

---

### Create Expense Transaction (Maintenance)
```bash
POST /api/transactions
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "property_id": "prop-123",
  "type": "expense",
  "category": "maintenance",
  "amount": "500",
  "currency": "AED",
  "date": "2024-11-05",
  "payment_method": "cash",
  "status": "completed",
  "description": "AC repair"
}
```

---

### Get Transactions (with date filter)
```bash
GET /api/transactions?property_id=prop-123&type=income&date_from=2024-11-01&date_to=2024-11-30
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## Reports

### Financial Summary
```bash
GET /api/reports/financial-summary?start_date=2024-11-01&end_date=2024-11-30
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response**:
```json
{
  "summary": {
    "total_income": "50000.00",
    "total_expenses": "12000.00",
    "net_income": "38000.00",
    "transaction_count": 45
  },
  "breakdown": {
    "income_by_category": {
      "rent": { "count": 10, "total": 50000 }
    },
    "expenses_by_category": {
      "maintenance": { "count": 5, "total": 8000 },
      "utilities": { "count": 3, "total": 4000 }
    }
  }
}
```

---

### Occupancy Report
```bash
GET /api/reports/occupancy?city=Dubai
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response**:
```json
{
  "summary": {
    "total_properties": 50,
    "occupied_properties": 45,
    "vacant_properties": 5,
    "occupancy_rate": "90%"
  },
  "properties": [ /* ... */ ]
}
```

---

### Lease Expiry Report
```bash
GET /api/reports/lease-expiry?days=30
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response**:
```json
{
  "summary": {
    "total_expiring": 8,
    "days_filter": 30
  },
  "leases": [
    {
      "id": "lease-789",
      "lease_end": "2024-12-05",
      "property": { "name": "Sunset Apt 5A" },
      "tenant": { "name": "Ahmed Al-Farsi", "phone": "+971..." }
    }
  ]
}
```

---

## Maintenance Management

### Create Maintenance Request
```bash
POST /api/maintenance
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "property_id": "prop-123",
  "tenant_id": "tenant-456",
  "title": "AC not cooling",
  "description": "Air conditioner stopped working in bedroom",
  "priority": "high",
  "status": "pending"
}
```

---

### Assign Vendor to Request
```bash
PATCH /api/maintenance/maint-101
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "vendor_id": "vendor-202",
  "status": "in-progress",
  "scheduled_date": "2024-11-08"
}
```

---

## Common Query Parameters

### Pagination
- `page=1` - Page number (default: 1)
- `limit=50` - Items per page (default: 50, max: 200)

### Filtering
- Properties: `owner_id`, `manager_id`, `status`, `property_type`, `city`, `country`
- Tenants: `property_id`, `status`, `search`
- Leases: `property_id`, `tenant_id`, `status`
- Transactions: `property_id`, `tenant_id`, `type`, `status`, `date_from`, `date_to`
- Maintenance: `property_id`, `vendor_id`, `status`, `priority`

### Search
- Text search: `search=keyword` (searches name, email, phone fields)

---

## Error Responses

### 400 Bad Request
```json
{
  "error": "Validation error",
  "details": { /* Zod validation errors */ }
}
```

### 401 Unauthorized
```json
{
  "error": "Unauthorized",
  "message": "Missing or invalid token"
}
```

### 403 Forbidden
```json
{
  "error": "Access denied",
  "message": "You do not have permission to access this resource"
}
```

### 404 Not Found
```json
{
  "error": "Property not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error",
  "message": "An unexpected error occurred"
}
```

---

## Testing Checklist

- [ ] Register new user
- [ ] Login and save JWT token
- [ ] Create property owner
- [ ] Create property manager
- [ ] Create property
- [ ] Create tenant
- [ ] Create lease
- [ ] Create income transaction (rent)
- [ ] Create expense transaction
- [ ] Create maintenance request
- [ ] Create vendor
- [ ] Get financial summary report
- [ ] Get occupancy report
- [ ] Test pagination (page=2)
- [ ] Test filtering (status=vacant)
- [ ] Test search (search=Ahmed)
- [ ] Test update operations
- [ ] Test delete operations
- [ ] Verify multi-tenant isolation (create 2nd user, ensure they can't see 1st user's data)

---

## Postman Tips

1. **Environment Variables**:
   - `base_url`: http://localhost:3001
   - `token`: (set after login)

2. **Pre-request Script** (for all authenticated requests):
   ```javascript
   pm.request.headers.add({
     key: 'Authorization',
     value: 'Bearer ' + pm.environment.get('token')
   });
   ```

3. **Test Script** (save token after login):
   ```javascript
   if (pm.response.code === 200) {
     const response = pm.response.json();
     pm.environment.set('token', response.token);
   }
   ```

---

## Swagger UI

Open **http://localhost:3001/docs** for interactive API documentation.

- Expand any endpoint to see request/response schemas
- Click "Try it out" to test directly from browser
- Use "Authorize" button to set Bearer token

---

**Happy Testing! 🚀**
