-- Initialize Acreonix Database
-- This script runs automatically when PostgreSQL container starts

-- Grant all privileges on public schema to acreonix user
GRANT ALL PRIVILEGES ON SCHEMA public TO acreonix;
GRANT ALL ON DATABASE acreonix_db TO acreonix;
ALTER SCHEMA public OWNER TO acreonix;

-- Set default privileges for future objects
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO acreonix;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO acreonix;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO acreonix;

-- Create shadow database for Prisma migrations
CREATE DATABASE acreonix_db_shadow OWNER acreonix;
GRANT ALL PRIVILEGES ON DATABASE acreonix_db_shadow TO acreonix;
