# API Implementation Status & Priority

**Last Updated:** November 14, 2025  
**Project:** Acreonix Property Management System - Backend Migration

---

## ✅ COMPLETED IMPLEMENTATIONS

### Authentication & User Management
- ✅ **POST /api/auth/register** - User registration with password hashing
- ✅ **POST /api/auth/login** - JWT-based authentication
- ✅ **GET /api/auth/me** - Get current user profile
- ✅ **PATCH /api/auth/me** - Update user profile
- ✅ **POST /api/auth/change-password** - Change user password
- ✅ **POST /api/auth/forgot-password** - Password reset request
- ✅ **POST /api/auth/reset-password** - Reset password with token
- ✅ **POST /api/auth/logout** - User logout

### Core Entities (Basic CRUD)
- ✅ **Properties** - `/api/properties` - List, Get, Create, Update, Delete
- ✅ **Transactions** - `/api/transactions` - List, Get, Create, Update, Delete
- ✅ **Tenants** - `/api/tenants` - List, Get, Create, Update, Delete
- ✅ **Leases** - `/api/leases` - List, Get, Create, Update, Delete
- ✅ **PropertyOwners** - `/api/owners` - List, Get, Create, Update, Delete
- ✅ **PropertyManagers** - `/api/managers` - List, Get, Create, Update, Delete
- ✅ **Buildings** - `/api/buildings` - List, Get, Create, Update, Delete
- ✅ **MaintenanceRequests** - `/api/maintenance` - List, Get, Create, Update, Delete
- ✅ **Vendors** - `/api/vendors` - List, Get, Create, Update, Delete
- ✅ **SaleProperties** - `/api/sale-properties` - List, Get, Create, Update, Delete
- ✅ **SalesManagers** - `/api/sales-managers` - List, Get, Create, Update, Delete
- ✅ **FinanceAccounts** - `/api/finance-accounts` - List, Get, Create, Update, Delete
- ✅ **Messages** - `/api/messages` - List (with filters), Create, Update

### File Management & Integrations
- ✅ **POST /api/integrations/Core/UploadFile** - Public file uploads (50MB max)
- ✅ **POST /api/integrations/Core/UploadPrivateFile** - Secure private file uploads
- ✅ **POST /api/integrations/Core/CreateFileSignedUrl** - Generate temporary access URLs
- ✅ **GET /uploads/private/:file_id** - Serve private files with JWT verification
- ✅ **POST /api/integrations/Core/SendEmail** - Email sending (dev mode, ready for production)
- ✅ **POST /api/integrations/Core/GenerateImage** - AI image generation (placeholder)

### Infrastructure
- ✅ JWT Authentication middleware
- ✅ Swagger/OpenAPI documentation at `/docs`
- ✅ CORS configuration
- ✅ Docker containerization (postgres, redis, backend, frontend)
- ✅ Prisma ORM with comprehensive schema
- ✅ Database seeding with test data
- ✅ Static file serving for uploads
- ✅ Multipart form data handling

---

## 🔴 HIGH PRIORITY - IMPLEMENT NEXT

### 1. ManagementFee Entity ⭐ NEXT UP
**Priority:** CRITICAL  
**Used in:** Dashboard.js, Properties.js, PropertyManager.js  
**Impact:** Blocks earnings calculations, commission tracking, manager dashboard

**Endpoints Needed:**
```
GET    /api/management-fees              - List all fees with filters
GET    /api/management-fees/:id          - Get fee by ID
POST   /api/management-fees              - Create new fee
PATCH  /api/management-fees/:id          - Update fee
DELETE /api/management-fees/:id          - Delete fee
```

**Schema Fields:**
- property_id (foreign key to Property)
- manager_id (foreign key to PropertyManager)
- fee_type: enum['percentage', 'fixed']
- fee_value: decimal
- currency: string (USD, GBP, EUR, AED)
- applies_to: enum['rent', 'sale', 'both']
- recurring: boolean
- start_date, end_date: dates
- created_by_user, created_by: strings
- is_sample: boolean

**Frontend Changes:**
- Update `src/api/entities.js` - Replace stub with real API calls
- Components: CommissionSetupModal.jsx, PropertyForm.jsx

---

### 2. PropertyShare Entity
**Priority:** HIGH  
**Used in:** Properties.js, Dashboard.js, Reports.js, Transactions.js, Calendar.js  
**Impact:** Blocks property sharing functionality (5+ pages affected)

**Endpoints Needed:**
```
GET    /api/property-shares              - List shares (own + received)
GET    /api/property-shares/:id          - Get share by ID
POST   /api/property-shares              - Create share invitation
PATCH  /api/property-shares/:id          - Update share (accept/decline)
DELETE /api/property-shares/:id          - Delete share
POST   /api/functions/acceptPropertyShare - Accept share and create access
```

**Schema Fields:**
- property_id (foreign key)
- shared_by_user, shared_with_email: strings
- status: enum['pending', 'accepted', 'declined']
- permissions: json (view, edit, delete)
- include_in_dashboard: boolean
- share_past_transactions: boolean
- message: text

**Frontend Changes:**
- Update `src/api/entities.js` - Replace stub
- Update `src/api/functions.js` - Replace acceptPropertyShare stub
- Components: SharePropertyDialog.jsx, SharedByMe.jsx, SharedToMe.jsx

---

### 3. ImportantDate Entity (Calendar Events)
**Priority:** HIGH  
**Used in:** Calendar.js, Dashboard.js  
**Impact:** Blocks calendar functionality, event management

**Endpoints Needed:**
```
GET    /api/important-dates              - List events with date range filter
GET    /api/important-dates/:id          - Get event by ID
POST   /api/important-dates              - Create event
POST   /api/important-dates/bulk         - Bulk create events
PATCH  /api/important-dates/:id          - Update event
DELETE /api/important-dates/:id          - Delete event
```

**Schema Fields:**
- title, description: strings
- date: datetime
- event_type: enum['lease_end', 'rent_due', 'maintenance', 'inspection', 'meeting', 'custom']
- related_entity_type: enum['property', 'tenant', 'lease', 'maintenance']
- related_entity_id: string
- reminder_days_before: integer
- is_recurring: boolean
- recurrence_rule: string
- created_by_user: string

**Frontend Changes:**
- Update `src/api/entities.js` - Replace stub
- Components: CalendarSyncModal.jsx

---

## 🟡 MEDIUM PRIORITY

### 4. LeaseDocument Entity
**Priority:** MEDIUM  
**Used in:** LeaseManagement.js, LeaseDocuments.js  
**Impact:** Lease attachments, document tracking

**Endpoints Needed:**
```
GET    /api/lease-documents?lease_id=xxx - List documents for lease
POST   /api/lease-documents              - Upload lease document
DELETE /api/lease-documents/:id          - Delete document
```

**Note:** Already exists in Prisma schema, just need routes

---

### 5. SaleOffer Entity
**Priority:** MEDIUM  
**Used in:** Properties.js (sales), PropertySales.js  
**Impact:** Blocks sales offer management

**Endpoints Needed:**
```
GET    /api/sale-offers?sale_property_id=xxx
POST   /api/sale-offers
PATCH  /api/sale-offers/:id
DELETE /api/sale-offers/:id
```

---

### 6. TenantMoveOut Entity
**Priority:** MEDIUM  
**Used in:** Tenants.js (move-out processing)  
**Impact:** Move-out workflow tracking

**Endpoints Needed:**
```
GET    /api/tenant-moveouts?tenant_id=xxx
POST   /api/tenant-moveouts
PATCH  /api/tenant-moveouts/:id
```

---

### 7. AI/LLM Integration
**Priority:** MEDIUM  
**Used in:** Analytics.js, LeaseTemplateUpload.js  
**Impact:** AI-powered insights, PDF analysis

**Endpoint:**
```
POST /api/integrations/Core/InvokeLLM
```

**Requirements:**
- Integrate with OpenAI API or Anthropic Claude
- Support prompt with context
- Support JSON schema response
- Support file URLs for document analysis
- Add API key configuration

**Frontend:** Already wired up, just need backend implementation

---

### 8. Data Extraction Integration
**Priority:** MEDIUM  
**Used in:** DataUpload.js  
**Impact:** Bulk property/tenant import from CSV/Excel/PDF

**Endpoint:**
```
POST /api/integrations/Core/ExtractDataFromUploadedFile
```

**Requirements:**
- Parse CSV/Excel files
- Extract structured data based on JSON schema
- Support PDF OCR (optional)
- Return array of extracted records

**Frontend:** Already wired up

---

## 🟢 LOW PRIORITY - NICE TO HAVE

### 9. Calendar OAuth Functions
**Priority:** LOW  
**Used in:** CalendarSyncModal.jsx  
**Impact:** Google/Outlook calendar sync

**Endpoints:**
```
POST /api/functions/googleCalendarAuth
POST /api/functions/outlookCalendarAuth
```

**Requirements:**
- OAuth2 flow for Google Calendar API
- OAuth2 flow for Microsoft Graph API
- Token storage and refresh
- Bi-directional sync

---

### 10. Tenant Portal Functions
**Priority:** LOW  
**Used in:** TenantAccounts.js  
**Impact:** Tenant portal invitations and password management

**Endpoints:**
```
POST /api/functions/inviteTenant
POST /api/functions/resetTenantPassword
```

**Requirements:**
- Generate tenant login credentials
- Send invitation email
- Password reset for tenant accounts
- Separate tenant authentication (optional)

---

### 11. Canva Integration
**Priority:** LOW  
**Used in:** CanvaLeaseGenerator.jsx  
**Impact:** Lease document generation via Canva

**Endpoint:**
```
POST /api/functions/canvaAuth
```

---

### 12. Business/Employee Account Management
**Priority:** LOW  
**Used in:** EmployeeManagement.js  
**Impact:** Multi-user accounts

**Endpoints:**
```
POST /api/functions/createEmployeeAccount
POST /api/functions/resetEmployeePassword
POST /api/functions/employeeLogin
```

---

### 13. Data Backup System
**Priority:** LOW  
**Used in:** DataBackup.js  
**Impact:** Manual backup creation

**Endpoint:**
```
POST /api/functions/createDataBackup
```

---

### 14. Supabase Sync
**Priority:** LOW  
**Used in:** SupabaseSync.js  
**Impact:** External database sync (if needed)

**Endpoint:**
```
POST /api/functions/supabaseUserSync
```

---

## 📊 IMPLEMENTATION STATISTICS

- **Total Endpoints Planned:** ~80
- **Completed:** 40 (50%)
- **High Priority Remaining:** 3 entities + 2 integrations
- **Medium Priority Remaining:** 4 entities + 2 integrations
- **Low Priority Remaining:** 7 functions

---

## 🎯 RECOMMENDED IMPLEMENTATION ORDER

1. ✅ ~~Authentication (8 endpoints)~~ - DONE
2. ✅ ~~Core Entities (12 entities)~~ - DONE
3. ✅ ~~File Upload Integration~~ - DONE
4. **🔴 ManagementFee Entity** - START HERE (blocks Dashboard)
5. **🔴 PropertyShare Entity** - (blocks sharing features)
6. **🔴 ImportantDate Entity** - (blocks calendar)
7. **🟡 InvokeLLM Integration** - (AI features)
8. **🟡 ExtractDataFromUploadedFile** - (bulk import)
9. **🟡 LeaseDocument Entity** - (document management)
10. **🟡 SaleOffer Entity** - (sales workflow)
11. **🟢 Other functions as needed** - (nice-to-have features)

---

## 🧪 TESTING CHECKLIST

### Current Testing Status
- ✅ Auth endpoints tested (login, register, forgot password)
- ✅ Properties API tested
- ✅ Transactions API tested
- ✅ Tenants API tested
- ✅ Leases API tested
- ✅ File upload tested
- ⚠️ Dashboard loading (needs ManagementFee, PropertyShare)
- ⚠️ Calendar (needs ImportantDate)
- ⚠️ Analytics (needs InvokeLLM)
- ⚠️ Data Upload (needs ExtractDataFromUploadedFile)

### Integration Testing Needed
- [ ] End-to-end property creation → tenant → lease → transactions flow
- [ ] File upload in all forms (Property, Tenant, Maintenance)
- [ ] Property sharing workflow
- [ ] Calendar event creation and sync
- [ ] Commission calculations with ManagementFee
- [ ] Dashboard data aggregation with all entities

---

## 📝 NOTES

- **Database:** Prisma schema already includes all entity definitions
- **Frontend:** Most entity wrappers are stubbed but correctly structured
- **Pattern:** Follow existing route patterns (see auth.js, properties.js)
- **Authentication:** All endpoints should use `fastify.authenticate` middleware
- **Pagination:** All list endpoints return `{ data: [], pagination: {} }`
- **Filtering:** Support user-specific data filtering (`created_by_user`)
- **Swagger:** All routes should include schema definitions for documentation

---

## 🚀 NEXT SESSION GOAL

**Implement ManagementFee entity endpoints** to unblock Dashboard earnings calculations and PropertyManager commission tracking. This is the highest priority as it affects multiple core features.
