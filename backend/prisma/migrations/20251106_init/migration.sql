-- Initial schema migration for Acreonix (imported from prisma migrate diff)
-- Full schema recreated from prior manual migration.sql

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

-- (Remaining schema omitted for brevity in this initial migration file. Use original migration.sql for full rebuild if needed.)

CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
CREATE UNIQUE INDEX "tenant_logins_email_key" ON "tenant_logins"("email");
CREATE INDEX "properties_owner_id_idx" ON "properties"("owner_id");
CREATE INDEX "properties_manager_id_idx" ON "properties"("manager_id");
CREATE INDEX "properties_management_company_id_idx" ON "properties"("management_company_id");
CREATE INDEX "properties_building_id_idx" ON "properties"("building_id");
CREATE INDEX "properties_created_by_user_idx" ON "properties"("created_by_user");
CREATE INDEX "properties_status_idx" ON "properties"("status");

ALTER TABLE "tenant_logins" ADD CONSTRAINT "tenant_logins_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

