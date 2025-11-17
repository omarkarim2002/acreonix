-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT,
    "full_name" TEXT,
    "role" TEXT NOT NULL DEFAULT 'user',
    "phone" TEXT,
    "timezone" TEXT,
    "email_notifications" BOOLEAN NOT NULL DEFAULT true,
    "weekly_reports" BOOLEAN NOT NULL DEFAULT true,
    "maintenance_alerts" BOOLEAN NOT NULL DEFAULT true,
    "google_calendar_tokens" JSONB,
    "outlook_calendar_tokens" JSONB,
    "canva_tokens" JSONB,
    "canva_code_verifier" TEXT,
    "sync_google_calendar" BOOLEAN NOT NULL DEFAULT true,
    "sync_outlook_calendar" BOOLEAN NOT NULL DEFAULT true,
    "auto_sync_calendars" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tenant_logins" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT,
    "temporary_password" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "first_login" BOOLEAN NOT NULL DEFAULT false,
    "last_login" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "tenant_logins_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "properties" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT,
    "city" TEXT,
    "country" TEXT,
    "owner_id" TEXT,
    "building_id" TEXT,
    "manager_id" TEXT,
    "management_company_id" TEXT,
    "management_type" TEXT,
    "created_by_user" TEXT NOT NULL,
    "ownership_type" TEXT NOT NULL DEFAULT 'owned',
    "description" TEXT,
    "monthly_rent" DECIMAL(10,2),
    "annual_rent" DECIMAL(10,2),
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "property_type" TEXT DEFAULT 'apartment',
    "status" TEXT NOT NULL DEFAULT 'vacant',
    "max_tenants" INTEGER NOT NULL DEFAULT 1,
    "current_tenant_count" INTEGER NOT NULL DEFAULT 0,
    "attachments" JSONB NOT NULL DEFAULT '[]',
    "images" JSONB NOT NULL DEFAULT '[]',
    "custom_fields" JSONB NOT NULL DEFAULT '{}',
    "service_charge_amount" DECIMAL(10,2),
    "service_charge_frequency" TEXT,
    "service_charge_custom_months" INTEGER,
    "service_charge_first_due_date" TIMESTAMP(3),
    "last_service_charge_created_for" TIMESTAMP(3),
    "ground_rent_amount" DECIMAL(10,2),
    "ground_rent_frequency" TEXT,
    "ground_rent_custom_months" INTEGER,
    "ground_rent_first_due_date" TIMESTAMP(3),
    "last_ground_rent_created_for" TIMESTAMP(3),
    "original_property_id" TEXT,
    "original_owner_email" TEXT,
    "bedrooms" DECIMAL(4,1),
    "bathrooms" DECIMAL(4,1),
    "square_footage" DECIMAL(10,2),
    "sale_property_id" TEXT,
    "is_sample" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,
    "buildingId" TEXT,

    CONSTRAINT "properties_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "buildings" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT,
    "city" TEXT,
    "country" TEXT,
    "image_url" TEXT,
    "attachments" JSONB NOT NULL DEFAULT '[]',
    "custom_fields" JSONB NOT NULL DEFAULT '{}',
    "created_by_user" TEXT NOT NULL,
    "is_sample" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "buildings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "property_owners" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "address" TEXT,
    "country" TEXT,
    "tax_id" TEXT,
    "created_by_user" TEXT NOT NULL,
    "notes" TEXT,
    "attachments" JSONB NOT NULL DEFAULT '[]',
    "custom_fields" JSONB NOT NULL DEFAULT '{}',
    "is_sample" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "property_owners_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "property_managers" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "company_id" TEXT,
    "position" TEXT,
    "license_number" TEXT,
    "created_by_user" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "attachments" JSONB NOT NULL DEFAULT '[]',
    "custom_fields" JSONB NOT NULL DEFAULT '{}',
    "is_sample" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "property_managers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "management_companies" (
    "id" TEXT NOT NULL,
    "company_name" TEXT NOT NULL,
    "contact_email" TEXT,
    "contact_phone" TEXT,
    "address" TEXT,
    "license_number" TEXT,
    "website" TEXT,
    "description" TEXT,
    "created_by_user" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "attachments" JSONB NOT NULL DEFAULT '[]',
    "custom_fields" JSONB NOT NULL DEFAULT '{}',
    "is_sample" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "management_companies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "property_shares" (
    "id" TEXT NOT NULL,
    "property_id" TEXT NOT NULL,
    "property_name" TEXT NOT NULL,
    "shared_with_email" TEXT NOT NULL,
    "shared_by_email" TEXT NOT NULL,
    "shared_by_name" TEXT NOT NULL,
    "shared_date" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'pending',
    "permission_level" TEXT NOT NULL DEFAULT 'view',
    "share_past_transactions" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "property_shares_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tenants" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "emergency_contact" TEXT,
    "occupation" TEXT,
    "monthly_income" DECIMAL(10,2),
    "lease_start" TIMESTAMP(3),
    "lease_end" TIMESTAMP(3),
    "security_deposit" DECIMAL(10,2),
    "security_deposit_currency" TEXT NOT NULL DEFAULT 'USD',
    "property_id" TEXT NOT NULL,
    "created_by_user" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "is_primary_tenant" BOOLEAN NOT NULL DEFAULT true,
    "has_shared_lease" BOOLEAN NOT NULL DEFAULT false,
    "individual_rent_amount" DECIMAL(10,2),
    "creates_separate_transactions" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "attachments" JSONB NOT NULL DEFAULT '[]',
    "custom_fields" JSONB NOT NULL DEFAULT '{}',
    "messaging_permissions" JSONB NOT NULL DEFAULT '{}',
    "rent_frequency" TEXT DEFAULT 'monthly',
    "rent_due_day" INTEGER NOT NULL DEFAULT 1,
    "rent_payment_method" TEXT DEFAULT 'bank_transfer',
    "is_sample" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "tenants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "leases" (
    "id" TEXT NOT NULL,
    "property_id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "lease_start_date" TIMESTAMP(3) NOT NULL,
    "lease_end_date" TIMESTAMP(3) NOT NULL,
    "rent_amount" DECIMAL(10,2) NOT NULL,
    "rent_frequency" TEXT NOT NULL DEFAULT 'monthly',
    "security_deposit" DECIMAL(10,2),
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "lease_terms" TEXT,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "renewal_date" TIMESTAMP(3),
    "late_fee_amount" DECIMAL(10,2),
    "grace_period_days" INTEGER NOT NULL DEFAULT 5,
    "created_by_user" TEXT NOT NULL,
    "attachments" JSONB NOT NULL DEFAULT '[]',
    "custom_fields" JSONB NOT NULL DEFAULT '{}',
    "generated_pdf_url" TEXT,
    "additional_tenant_ids" JSONB NOT NULL DEFAULT '[]',
    "is_sample" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "leases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lease_documents" (
    "id" TEXT NOT NULL,
    "lease_id" TEXT NOT NULL,
    "file_name" TEXT NOT NULL,
    "file_url" TEXT NOT NULL,
    "file_size" INTEGER,
    "mime_type" TEXT,
    "uploaded_by" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lease_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lease_templates" (
    "id" TEXT NOT NULL,
    "template_name" TEXT NOT NULL,
    "template_content" TEXT NOT NULL,
    "created_by_user" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "lease_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tenant_move_outs" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "property_id" TEXT,
    "move_out_date" TEXT NOT NULL,
    "final_inspection" TEXT,
    "deposit_returned" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tenant_move_outs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transactions" (
    "id" TEXT NOT NULL,
    "property_id" TEXT,
    "sale_property_id" TEXT,
    "transaction_context" TEXT,
    "tenant_id" TEXT,
    "source_lease_id" TEXT,
    "type" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "finance_account_id" TEXT,
    "description" TEXT,
    "amount" DECIMAL(10,2) NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "created_by_user" TEXT NOT NULL,
    "payment_method" TEXT,
    "cheque_number" TEXT,
    "cheque_due_date" TIMESTAMP(3),
    "cheque_status" TEXT,
    "bank_name" TEXT,
    "payment_frequency" TEXT,
    "payment_count" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "vat_rate" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "vat_amount" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "has_management_fee" BOOLEAN NOT NULL DEFAULT false,
    "management_fee_transaction_id" TEXT,
    "reference_number" TEXT,
    "due_date" TIMESTAMP(3),
    "attachments" JSONB NOT NULL DEFAULT '[]',
    "notes" TEXT,
    "custom_fields" JSONB NOT NULL DEFAULT '{}',
    "is_sample" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "finance_accounts" (
    "id" TEXT NOT NULL,
    "account_number" TEXT NOT NULL,
    "account_name" TEXT NOT NULL,
    "account_type" TEXT NOT NULL,
    "parent_account_id" TEXT,
    "description" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "default_tax_rate" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "opening_balance" DECIMAL(12,2),
    "current_balance" DECIMAL(12,2),
    "notes" TEXT,
    "custom_fields" JSONB NOT NULL DEFAULT '{}',
    "created_by_user" TEXT NOT NULL,
    "is_sample" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "finance_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "finance_account_shares" (
    "id" TEXT NOT NULL,
    "finance_account_id" TEXT NOT NULL,
    "owner_email" TEXT NOT NULL,
    "share_percentage" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "finance_account_shares_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "balance_sheets" (
    "id" TEXT NOT NULL,
    "property_id" TEXT,
    "period_start" TIMESTAMP(3) NOT NULL,
    "period_end" TIMESTAMP(3) NOT NULL,
    "fiscal_year" INTEGER,
    "fiscal_quarter" INTEGER,
    "assets" JSONB NOT NULL DEFAULT '{}',
    "liabilities" JSONB NOT NULL DEFAULT '{}',
    "equity" JSONB NOT NULL DEFAULT '{}',
    "total_assets" DECIMAL(12,2),
    "total_liabilities" DECIMAL(12,2),
    "total_equity" DECIMAL(12,2),
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "notes" TEXT,
    "created_by_user" TEXT NOT NULL,
    "is_sample" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "balance_sheets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "management_fees" (
    "id" TEXT NOT NULL,
    "property_id" TEXT NOT NULL,
    "property_manager_id" TEXT,
    "fee_type" TEXT NOT NULL DEFAULT 'percentage',
    "fee_percentage" DECIMAL(5,2),
    "fixed_amount" DECIMAL(10,2),
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "vat_rate" DECIMAL(5,2),
    "billing_frequency" TEXT NOT NULL DEFAULT 'monthly',
    "effective_date" TIMESTAMP(3),
    "end_date" TIMESTAMP(3),
    "description" TEXT,
    "notes" TEXT,
    "created_by_user" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "is_sample" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "management_fees_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "maintenance_requests" (
    "id" TEXT NOT NULL,
    "property_id" TEXT NOT NULL,
    "tenant_id" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT,
    "priority" TEXT NOT NULL DEFAULT 'medium',
    "status" TEXT NOT NULL DEFAULT 'open',
    "assigned_to" TEXT,
    "vendor_id" TEXT,
    "scheduled_date" TIMESTAMP(3),
    "completion_date" TIMESTAMP(3),
    "estimated_cost" DECIMAL(10,2),
    "actual_cost" DECIMAL(10,2),
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "notes" TEXT,
    "attachments" JSONB NOT NULL DEFAULT '[]',
    "custom_fields" JSONB NOT NULL DEFAULT '{}',
    "created_by_user" TEXT NOT NULL,
    "is_sample" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "maintenance_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vendors" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "company" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "address" TEXT,
    "service_type" TEXT,
    "specialties" JSONB NOT NULL DEFAULT '[]',
    "hourly_rate" DECIMAL(10,2),
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "rating" DECIMAL(2,1),
    "license_number" TEXT,
    "insurance_info" TEXT,
    "availability" TEXT,
    "notes" TEXT,
    "attachments" JSONB NOT NULL DEFAULT '[]',
    "custom_fields" JSONB NOT NULL DEFAULT '{}',
    "created_by_user" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "is_sample" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "vendors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sale_properties" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT,
    "city" TEXT,
    "country" TEXT,
    "listing_price" DECIMAL(12,2),
    "sale_price" DECIMAL(12,2),
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "property_type" TEXT,
    "bedrooms" DECIMAL(3,1),
    "bathrooms" DECIMAL(3,1),
    "square_footage" DECIMAL(10,2),
    "year_built" INTEGER,
    "parking_spaces" INTEGER,
    "amenities" JSONB NOT NULL DEFAULT '[]',
    "features" JSONB NOT NULL DEFAULT '[]',
    "owner_id" TEXT,
    "manager_id" TEXT,
    "listing_date" TIMESTAMP(3),
    "sale_date" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'available',
    "visibility" TEXT NOT NULL DEFAULT 'private',
    "description" TEXT,
    "images" JSONB NOT NULL DEFAULT '[]',
    "attachments" JSONB NOT NULL DEFAULT '[]',
    "custom_fields" JSONB NOT NULL DEFAULT '{}',
    "created_by_user" TEXT NOT NULL,
    "rental_property_id" TEXT,
    "is_sample" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "sale_properties_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sale_property_owners" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "address" TEXT,
    "notes" TEXT,
    "created_by_user" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sale_property_owners_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sales_managers" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "company_id" TEXT,
    "position" TEXT,
    "specialties" JSONB NOT NULL DEFAULT '[]',
    "commission_rate" DECIMAL(5,2),
    "territory" TEXT,
    "license_number" TEXT,
    "years_experience" INTEGER,
    "rating" DECIMAL(2,1),
    "notes" TEXT,
    "attachments" JSONB NOT NULL DEFAULT '[]',
    "custom_fields" JSONB NOT NULL DEFAULT '{}',
    "created_by_user" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "is_sample" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "sales_managers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sales_companies" (
    "id" TEXT NOT NULL,
    "company_name" TEXT NOT NULL,
    "contact_email" TEXT,
    "contact_phone" TEXT,
    "address" TEXT,
    "license_number" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sales_companies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sales_assignments" (
    "id" TEXT NOT NULL,
    "sales_manager_id" TEXT NOT NULL,
    "sale_property_id" TEXT NOT NULL,
    "commission_rate" DOUBLE PRECISION,
    "assigned_date" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sales_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sale_offers" (
    "id" TEXT NOT NULL,
    "sale_property_id" TEXT NOT NULL,
    "buyer_name" TEXT NOT NULL,
    "buyer_email" TEXT,
    "buyer_phone" TEXT,
    "buyer_address" TEXT,
    "offer_amount" DECIMAL(12,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "offer_date" TIMESTAMP(3) NOT NULL,
    "expiry_date" TIMESTAMP(3),
    "deposit_amount" DECIMAL(12,2),
    "financing_type" TEXT,
    "contingencies" JSONB NOT NULL DEFAULT '[]',
    "status" TEXT NOT NULL DEFAULT 'pending',
    "counter_offer_amount" DECIMAL(12,2),
    "acceptance_date" TIMESTAMP(3),
    "rejection_reason" TEXT,
    "notes" TEXT,
    "attachments" JSONB NOT NULL DEFAULT '[]',
    "created_by_user" TEXT NOT NULL,
    "is_sample" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "sale_offers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "messages" (
    "id" TEXT NOT NULL,
    "thread_id" TEXT,
    "parent_message_id" TEXT,
    "sender_email" TEXT NOT NULL,
    "sender_name" TEXT,
    "recipient_email" TEXT NOT NULL,
    "recipient_name" TEXT,
    "subject" TEXT,
    "content" TEXT NOT NULL,
    "sender_type" TEXT NOT NULL,
    "recipient_type" TEXT NOT NULL,
    "message_type" TEXT NOT NULL DEFAULT 'direct',
    "priority" TEXT NOT NULL DEFAULT 'normal',
    "related_entity_type" TEXT,
    "related_entity_id" TEXT,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "read_at" TIMESTAMP(3),
    "is_archived" BOOLEAN NOT NULL DEFAULT false,
    "is_deleted_by_sender" BOOLEAN NOT NULL DEFAULT false,
    "is_deleted_by_recipient" BOOLEAN NOT NULL DEFAULT false,
    "attachments" JSONB NOT NULL DEFAULT '[]',
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "legal_cases" (
    "id" TEXT NOT NULL,
    "case_number" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "case_type" TEXT,
    "property_id" TEXT,
    "tenant_id" TEXT,
    "status" TEXT NOT NULL DEFAULT 'open',
    "priority" TEXT NOT NULL DEFAULT 'medium',
    "date_started" TIMESTAMP(3),
    "date_closed" TIMESTAMP(3),
    "outcome" TEXT,
    "legal_representative" TEXT,
    "court_name" TEXT,
    "hearing_dates" JSONB NOT NULL DEFAULT '[]',
    "documents" JSONB NOT NULL DEFAULT '[]',
    "expenses" DECIMAL(10,2),
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "notes" TEXT,
    "attachments" JSONB NOT NULL DEFAULT '[]',
    "custom_fields" JSONB NOT NULL DEFAULT '{}',
    "created_by_user" TEXT NOT NULL,
    "is_sample" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "legal_cases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "compliance_checks" (
    "id" TEXT NOT NULL,
    "property_id" TEXT,
    "check_type" TEXT NOT NULL,
    "category" TEXT,
    "check_date" TIMESTAMP(3) NOT NULL,
    "due_date" TIMESTAMP(3),
    "expiry_date" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'pending',
    "inspector_name" TEXT,
    "certificate_number" TEXT,
    "regulatory_body" TEXT,
    "compliance_score" INTEGER,
    "findings" TEXT,
    "recommendations" TEXT,
    "corrective_actions" TEXT,
    "notes" TEXT,
    "attachments" JSONB NOT NULL DEFAULT '[]',
    "custom_fields" JSONB NOT NULL DEFAULT '{}',
    "created_by_user" TEXT NOT NULL,
    "is_sample" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "compliance_checks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "business_accounts" (
    "id" TEXT NOT NULL,
    "business_name" TEXT NOT NULL,
    "owner_email" TEXT NOT NULL,
    "business_type" TEXT,
    "industry" TEXT,
    "subscription_plan" TEXT NOT NULL DEFAULT 'free',
    "max_employees" INTEGER NOT NULL DEFAULT 5,
    "max_properties" INTEGER,
    "phone" TEXT,
    "address" TEXT,
    "tax_id" TEXT,
    "registration_number" TEXT,
    "website" TEXT,
    "logo_url" TEXT,
    "billing_email" TEXT,
    "billing_address" TEXT,
    "subscription_start" TIMESTAMP(3),
    "subscription_end" TIMESTAMP(3),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "is_trial" BOOLEAN NOT NULL DEFAULT false,
    "trial_end_date" TIMESTAMP(3),
    "settings" JSONB NOT NULL DEFAULT '{}',
    "custom_fields" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "business_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_accounts" (
    "id" TEXT NOT NULL,
    "business_account_id" TEXT NOT NULL,
    "employee_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'employee',
    "department" TEXT,
    "position" TEXT,
    "phone" TEXT,
    "hire_date" TIMESTAMP(3),
    "termination_date" TIMESTAMP(3),
    "permissions" JSONB NOT NULL DEFAULT '{}',
    "notification_preferences" JSONB NOT NULL DEFAULT '{}',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "can_login" BOOLEAN NOT NULL DEFAULT true,
    "last_login" TIMESTAMP(3),
    "avatar_url" TEXT,
    "notes" TEXT,
    "custom_fields" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "employee_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_subscriptions" (
    "id" TEXT NOT NULL,
    "user_email" TEXT NOT NULL,
    "subscription_tier" TEXT NOT NULL DEFAULT 'free',
    "subscription_status" TEXT NOT NULL DEFAULT 'trial',
    "properties_limit" INTEGER NOT NULL DEFAULT 5,
    "tenants_limit" INTEGER NOT NULL DEFAULT 10,
    "has_financial_access" BOOLEAN NOT NULL DEFAULT false,
    "has_analytics_access" BOOLEAN NOT NULL DEFAULT false,
    "has_api_access" BOOLEAN NOT NULL DEFAULT false,
    "is_admin" BOOLEAN NOT NULL DEFAULT false,
    "trial_end_date" TIMESTAMP(3),
    "billing_cycle_start" TIMESTAMP(3),
    "billing_cycle_end" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "important_dates" (
    "id" TEXT NOT NULL,
    "property_id" TEXT,
    "tenant_id" TEXT,
    "lease_id" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "type" TEXT,
    "date" TIMESTAMP(3) NOT NULL,
    "start_time" TIMESTAMP(3),
    "end_time" TIMESTAMP(3),
    "all_day" BOOLEAN NOT NULL DEFAULT true,
    "reminder" BOOLEAN NOT NULL DEFAULT false,
    "reminder_days" INTEGER,
    "reminder_sent" BOOLEAN NOT NULL DEFAULT false,
    "recurrence" TEXT,
    "recurrence_end" TIMESTAMP(3),
    "location" TEXT,
    "attendees" JSONB NOT NULL DEFAULT '[]',
    "notes" TEXT,
    "attachments" JSONB NOT NULL DEFAULT '[]',
    "status" TEXT NOT NULL DEFAULT 'scheduled',
    "created_by_user" TEXT NOT NULL,
    "is_sample" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "important_dates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "data_backup_records" (
    "id" TEXT NOT NULL,
    "backup_date" TEXT NOT NULL,
    "backup_type" TEXT NOT NULL,
    "file_url" TEXT,
    "file_size" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "created_by_user" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "data_backup_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "custom_field_keys" (
    "id" TEXT NOT NULL,
    "entity_type" TEXT NOT NULL,
    "field_name" TEXT NOT NULL,
    "field_type" TEXT NOT NULL,
    "is_required" BOOLEAN NOT NULL DEFAULT false,
    "created_by_user" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "custom_field_keys_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "tenant_logins_email_key" ON "tenant_logins"("email");

-- CreateIndex
CREATE INDEX "properties_owner_id_idx" ON "properties"("owner_id");

-- CreateIndex
CREATE INDEX "properties_manager_id_idx" ON "properties"("manager_id");

-- CreateIndex
CREATE INDEX "properties_management_company_id_idx" ON "properties"("management_company_id");

-- CreateIndex
CREATE INDEX "properties_building_id_idx" ON "properties"("building_id");

-- CreateIndex
CREATE INDEX "properties_created_by_user_idx" ON "properties"("created_by_user");

-- CreateIndex
CREATE INDEX "properties_status_idx" ON "properties"("status");

-- CreateIndex
CREATE INDEX "buildings_created_by_user_idx" ON "buildings"("created_by_user");

-- CreateIndex
CREATE INDEX "property_owners_email_idx" ON "property_owners"("email");

-- CreateIndex
CREATE INDEX "property_owners_created_by_user_idx" ON "property_owners"("created_by_user");

-- CreateIndex
CREATE INDEX "property_managers_email_idx" ON "property_managers"("email");

-- CreateIndex
CREATE INDEX "property_managers_company_id_idx" ON "property_managers"("company_id");

-- CreateIndex
CREATE INDEX "property_managers_created_by_user_idx" ON "property_managers"("created_by_user");

-- CreateIndex
CREATE INDEX "management_companies_created_by_user_idx" ON "management_companies"("created_by_user");

-- CreateIndex
CREATE INDEX "property_shares_property_id_idx" ON "property_shares"("property_id");

-- CreateIndex
CREATE INDEX "property_shares_shared_with_email_idx" ON "property_shares"("shared_with_email");

-- CreateIndex
CREATE INDEX "property_shares_shared_by_email_idx" ON "property_shares"("shared_by_email");

-- CreateIndex
CREATE INDEX "tenants_property_id_idx" ON "tenants"("property_id");

-- CreateIndex
CREATE INDEX "tenants_email_idx" ON "tenants"("email");

-- CreateIndex
CREATE INDEX "tenants_created_by_user_idx" ON "tenants"("created_by_user");

-- CreateIndex
CREATE INDEX "tenants_status_idx" ON "tenants"("status");

-- CreateIndex
CREATE INDEX "leases_property_id_idx" ON "leases"("property_id");

-- CreateIndex
CREATE INDEX "leases_tenant_id_idx" ON "leases"("tenant_id");

-- CreateIndex
CREATE INDEX "leases_status_idx" ON "leases"("status");

-- CreateIndex
CREATE INDEX "leases_created_by_user_idx" ON "leases"("created_by_user");

-- CreateIndex
CREATE INDEX "lease_documents_lease_id_idx" ON "lease_documents"("lease_id");

-- CreateIndex
CREATE INDEX "transactions_property_id_idx" ON "transactions"("property_id");

-- CreateIndex
CREATE INDEX "transactions_tenant_id_idx" ON "transactions"("tenant_id");

-- CreateIndex
CREATE INDEX "transactions_sale_property_id_idx" ON "transactions"("sale_property_id");

-- CreateIndex
CREATE INDEX "transactions_status_idx" ON "transactions"("status");

-- CreateIndex
CREATE INDEX "transactions_type_idx" ON "transactions"("type");

-- CreateIndex
CREATE INDEX "transactions_category_idx" ON "transactions"("category");

-- CreateIndex
CREATE INDEX "transactions_created_by_user_idx" ON "transactions"("created_by_user");

-- CreateIndex
CREATE INDEX "transactions_date_idx" ON "transactions"("date");

-- CreateIndex
CREATE UNIQUE INDEX "finance_accounts_account_number_key" ON "finance_accounts"("account_number");

-- CreateIndex
CREATE INDEX "finance_accounts_account_type_idx" ON "finance_accounts"("account_type");

-- CreateIndex
CREATE INDEX "finance_accounts_parent_account_id_idx" ON "finance_accounts"("parent_account_id");

-- CreateIndex
CREATE INDEX "finance_accounts_created_by_user_idx" ON "finance_accounts"("created_by_user");

-- CreateIndex
CREATE UNIQUE INDEX "finance_account_shares_finance_account_id_owner_email_key" ON "finance_account_shares"("finance_account_id", "owner_email");

-- CreateIndex
CREATE INDEX "balance_sheets_property_id_idx" ON "balance_sheets"("property_id");

-- CreateIndex
CREATE INDEX "balance_sheets_fiscal_year_idx" ON "balance_sheets"("fiscal_year");

-- CreateIndex
CREATE INDEX "balance_sheets_created_by_user_idx" ON "balance_sheets"("created_by_user");

-- CreateIndex
CREATE INDEX "management_fees_property_id_idx" ON "management_fees"("property_id");

-- CreateIndex
CREATE INDEX "management_fees_property_manager_id_idx" ON "management_fees"("property_manager_id");

-- CreateIndex
CREATE INDEX "management_fees_created_by_user_idx" ON "management_fees"("created_by_user");

-- CreateIndex
CREATE INDEX "maintenance_requests_property_id_idx" ON "maintenance_requests"("property_id");

-- CreateIndex
CREATE INDEX "maintenance_requests_tenant_id_idx" ON "maintenance_requests"("tenant_id");

-- CreateIndex
CREATE INDEX "maintenance_requests_vendor_id_idx" ON "maintenance_requests"("vendor_id");

-- CreateIndex
CREATE INDEX "maintenance_requests_status_idx" ON "maintenance_requests"("status");

-- CreateIndex
CREATE INDEX "maintenance_requests_priority_idx" ON "maintenance_requests"("priority");

-- CreateIndex
CREATE INDEX "maintenance_requests_category_idx" ON "maintenance_requests"("category");

-- CreateIndex
CREATE INDEX "maintenance_requests_created_by_user_idx" ON "maintenance_requests"("created_by_user");

-- CreateIndex
CREATE INDEX "vendors_service_type_idx" ON "vendors"("service_type");

-- CreateIndex
CREATE INDEX "vendors_created_by_user_idx" ON "vendors"("created_by_user");

-- CreateIndex
CREATE INDEX "vendors_is_active_idx" ON "vendors"("is_active");

-- CreateIndex
CREATE INDEX "sale_properties_status_idx" ON "sale_properties"("status");

-- CreateIndex
CREATE INDEX "sale_properties_visibility_idx" ON "sale_properties"("visibility");

-- CreateIndex
CREATE INDEX "sale_properties_property_type_idx" ON "sale_properties"("property_type");

-- CreateIndex
CREATE INDEX "sale_properties_created_by_user_idx" ON "sale_properties"("created_by_user");

-- CreateIndex
CREATE INDEX "sale_properties_rental_property_id_idx" ON "sale_properties"("rental_property_id");

-- CreateIndex
CREATE INDEX "sales_managers_company_id_idx" ON "sales_managers"("company_id");

-- CreateIndex
CREATE INDEX "sales_managers_created_by_user_idx" ON "sales_managers"("created_by_user");

-- CreateIndex
CREATE INDEX "sales_managers_is_active_idx" ON "sales_managers"("is_active");

-- CreateIndex
CREATE UNIQUE INDEX "sales_assignments_sales_manager_id_sale_property_id_key" ON "sales_assignments"("sales_manager_id", "sale_property_id");

-- CreateIndex
CREATE INDEX "sale_offers_sale_property_id_idx" ON "sale_offers"("sale_property_id");

-- CreateIndex
CREATE INDEX "sale_offers_status_idx" ON "sale_offers"("status");

-- CreateIndex
CREATE INDEX "sale_offers_offer_date_idx" ON "sale_offers"("offer_date");

-- CreateIndex
CREATE INDEX "sale_offers_created_by_user_idx" ON "sale_offers"("created_by_user");

-- CreateIndex
CREATE INDEX "messages_thread_id_idx" ON "messages"("thread_id");

-- CreateIndex
CREATE INDEX "messages_recipient_email_is_read_idx" ON "messages"("recipient_email", "is_read");

-- CreateIndex
CREATE INDEX "messages_sender_email_idx" ON "messages"("sender_email");

-- CreateIndex
CREATE INDEX "messages_related_entity_type_related_entity_id_idx" ON "messages"("related_entity_type", "related_entity_id");

-- CreateIndex
CREATE INDEX "messages_created_at_idx" ON "messages"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "legal_cases_case_number_key" ON "legal_cases"("case_number");

-- CreateIndex
CREATE INDEX "legal_cases_property_id_idx" ON "legal_cases"("property_id");

-- CreateIndex
CREATE INDEX "legal_cases_tenant_id_idx" ON "legal_cases"("tenant_id");

-- CreateIndex
CREATE INDEX "legal_cases_status_idx" ON "legal_cases"("status");

-- CreateIndex
CREATE INDEX "legal_cases_case_type_idx" ON "legal_cases"("case_type");

-- CreateIndex
CREATE INDEX "legal_cases_created_by_user_idx" ON "legal_cases"("created_by_user");

-- CreateIndex
CREATE INDEX "compliance_checks_property_id_idx" ON "compliance_checks"("property_id");

-- CreateIndex
CREATE INDEX "compliance_checks_check_type_idx" ON "compliance_checks"("check_type");

-- CreateIndex
CREATE INDEX "compliance_checks_category_idx" ON "compliance_checks"("category");

-- CreateIndex
CREATE INDEX "compliance_checks_status_idx" ON "compliance_checks"("status");

-- CreateIndex
CREATE INDEX "compliance_checks_created_by_user_idx" ON "compliance_checks"("created_by_user");

-- CreateIndex
CREATE INDEX "business_accounts_owner_email_idx" ON "business_accounts"("owner_email");

-- CreateIndex
CREATE INDEX "business_accounts_subscription_plan_idx" ON "business_accounts"("subscription_plan");

-- CreateIndex
CREATE INDEX "business_accounts_is_active_idx" ON "business_accounts"("is_active");

-- CreateIndex
CREATE UNIQUE INDEX "employee_accounts_email_key" ON "employee_accounts"("email");

-- CreateIndex
CREATE INDEX "employee_accounts_business_account_id_idx" ON "employee_accounts"("business_account_id");

-- CreateIndex
CREATE INDEX "employee_accounts_email_idx" ON "employee_accounts"("email");

-- CreateIndex
CREATE INDEX "employee_accounts_is_active_idx" ON "employee_accounts"("is_active");

-- CreateIndex
CREATE UNIQUE INDEX "user_subscriptions_user_email_key" ON "user_subscriptions"("user_email");

-- CreateIndex
CREATE INDEX "important_dates_property_id_idx" ON "important_dates"("property_id");

-- CreateIndex
CREATE INDEX "important_dates_tenant_id_idx" ON "important_dates"("tenant_id");

-- CreateIndex
CREATE INDEX "important_dates_lease_id_idx" ON "important_dates"("lease_id");

-- CreateIndex
CREATE INDEX "important_dates_type_idx" ON "important_dates"("type");

-- CreateIndex
CREATE INDEX "important_dates_date_idx" ON "important_dates"("date");

-- CreateIndex
CREATE INDEX "important_dates_created_by_user_idx" ON "important_dates"("created_by_user");

-- CreateIndex
CREATE UNIQUE INDEX "custom_field_keys_entity_type_field_name_key" ON "custom_field_keys"("entity_type", "field_name");

-- AddForeignKey
ALTER TABLE "tenant_logins" ADD CONSTRAINT "tenant_logins_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "properties" ADD CONSTRAINT "properties_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "property_owners"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "properties" ADD CONSTRAINT "properties_manager_id_fkey" FOREIGN KEY ("manager_id") REFERENCES "property_managers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "properties" ADD CONSTRAINT "properties_management_company_id_fkey" FOREIGN KEY ("management_company_id") REFERENCES "management_companies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "properties" ADD CONSTRAINT "properties_buildingId_fkey" FOREIGN KEY ("buildingId") REFERENCES "buildings"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "property_managers" ADD CONSTRAINT "property_managers_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "management_companies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "property_shares" ADD CONSTRAINT "property_shares_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tenants" ADD CONSTRAINT "tenants_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leases" ADD CONSTRAINT "leases_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leases" ADD CONSTRAINT "leases_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lease_documents" ADD CONSTRAINT "lease_documents_lease_id_fkey" FOREIGN KEY ("lease_id") REFERENCES "leases"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tenant_move_outs" ADD CONSTRAINT "tenant_move_outs_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_sale_property_id_fkey" FOREIGN KEY ("sale_property_id") REFERENCES "sale_properties"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_source_lease_id_fkey" FOREIGN KEY ("source_lease_id") REFERENCES "leases"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_finance_account_id_fkey" FOREIGN KEY ("finance_account_id") REFERENCES "finance_accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "finance_accounts" ADD CONSTRAINT "finance_accounts_parent_account_id_fkey" FOREIGN KEY ("parent_account_id") REFERENCES "finance_accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "finance_account_shares" ADD CONSTRAINT "finance_account_shares_finance_account_id_fkey" FOREIGN KEY ("finance_account_id") REFERENCES "finance_accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "balance_sheets" ADD CONSTRAINT "balance_sheets_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "management_fees" ADD CONSTRAINT "management_fees_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "management_fees" ADD CONSTRAINT "management_fees_property_manager_id_fkey" FOREIGN KEY ("property_manager_id") REFERENCES "property_managers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_requests" ADD CONSTRAINT "maintenance_requests_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_requests" ADD CONSTRAINT "maintenance_requests_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_requests" ADD CONSTRAINT "maintenance_requests_vendor_id_fkey" FOREIGN KEY ("vendor_id") REFERENCES "vendors"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sale_properties" ADD CONSTRAINT "sale_properties_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "sale_property_owners"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sale_properties" ADD CONSTRAINT "sale_properties_rental_property_id_fkey" FOREIGN KEY ("rental_property_id") REFERENCES "properties"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_managers" ADD CONSTRAINT "sales_managers_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "sales_companies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_assignments" ADD CONSTRAINT "sales_assignments_sales_manager_id_fkey" FOREIGN KEY ("sales_manager_id") REFERENCES "sales_managers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_assignments" ADD CONSTRAINT "sales_assignments_sale_property_id_fkey" FOREIGN KEY ("sale_property_id") REFERENCES "sale_properties"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sale_offers" ADD CONSTRAINT "sale_offers_sale_property_id_fkey" FOREIGN KEY ("sale_property_id") REFERENCES "sale_properties"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "legal_cases" ADD CONSTRAINT "legal_cases_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "legal_cases" ADD CONSTRAINT "legal_cases_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "compliance_checks" ADD CONSTRAINT "compliance_checks_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_accounts" ADD CONSTRAINT "employee_accounts_business_account_id_fkey" FOREIGN KEY ("business_account_id") REFERENCES "business_accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "important_dates" ADD CONSTRAINT "important_dates_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE CASCADE ON UPDATE CASCADE;

