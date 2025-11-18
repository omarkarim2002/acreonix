#!/bin/bash

###############################################################################
# Acreonix Database Setup Script
# Complete database initialization: migrations + seed data
# For new installations or database resets
###############################################################################

set -e  # Exit on any error

echo "=========================================="
echo "Acreonix Database Setup"
echo "=========================================="

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
APP_DIR="${APP_DIR:-$(pwd)}"
BACKEND_DIR="$APP_DIR/backend"
USE_DOCKER="${USE_DOCKER:-true}"

# Parse command line arguments
RESET_DB=false
SKIP_MIGRATION=false
SKIP_SEED=false

while [[ $# -gt 0 ]]; do
    case $1 in
        --reset)
            RESET_DB=true
            shift
            ;;
        --skip-migration)
            SKIP_MIGRATION=true
            shift
            ;;
        --skip-seed)
            SKIP_SEED=true
            shift
            ;;
        --no-docker)
            USE_DOCKER=false
            shift
            ;;
        --help)
            echo "Usage: $0 [OPTIONS]"
            echo ""
            echo "Options:"
            echo "  --reset          Drop and recreate the database (WARNING: destructive)"
            echo "  --skip-migration Skip running migrations"
            echo "  --skip-seed      Skip seeding data"
            echo "  --no-docker      Run commands directly (not in Docker container)"
            echo "  --help           Show this help message"
            echo ""
            echo "Examples:"
            echo "  $0                    # Run migrations and seed (default)"
            echo "  $0 --reset            # Reset database, run migrations and seed"
            echo "  $0 --skip-seed        # Only run migrations"
            echo "  $0 --no-docker        # Run directly on host (development)"
            exit 0
            ;;
        *)
            echo -e "${RED}Unknown option: $1${NC}"
            echo "Run with --help for usage information"
            exit 1
            ;;
    esac
done

# Check if backend directory exists
if [ ! -d "$BACKEND_DIR" ]; then
    echo -e "${RED}Error: Backend directory not found at $BACKEND_DIR${NC}"
    exit 1
fi

# Check if .env file exists
if [ ! -f "$BACKEND_DIR/.env" ]; then
    echo -e "${YELLOW}Warning: .env file not found at $BACKEND_DIR/.env${NC}"
    echo -e "${YELLOW}Creating .env from .env.example...${NC}"
    if [ -f "$BACKEND_DIR/.env.example" ]; then
        cp "$BACKEND_DIR/.env.example" "$BACKEND_DIR/.env"
        echo -e "${GREEN}Created .env file. Please update it with your configuration.${NC}"
    else
        echo -e "${RED}Error: .env.example not found. Cannot proceed.${NC}"
        exit 1
    fi
fi

cd "$BACKEND_DIR"

# Function to run commands in Docker or locally
run_command() {
    local cmd="$1"
    if [ "$USE_DOCKER" = true ]; then
        cd "$APP_DIR"
        if docker compose ps backend | grep -q "Up"; then
            echo -e "${BLUE}Running in Docker: $cmd${NC}"
            docker compose exec -T backend sh -c "cd /app && $cmd"
        else
            echo -e "${YELLOW}Backend container not running. Starting services...${NC}"
            docker compose up -d postgres redis backend
            sleep 5
            echo -e "${BLUE}Running in Docker: $cmd${NC}"
            docker compose exec -T backend sh -c "cd /app && $cmd"
        fi
        cd "$BACKEND_DIR"
    else
        echo -e "${BLUE}Running locally: $cmd${NC}"
        eval "$cmd"
    fi
}

# Function to check database connection
check_database() {
    echo -e "${GREEN}Checking database connection...${NC}"
    local max_attempts=15
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        if [ "$USE_DOCKER" = true ]; then
            # Check if postgres container is healthy
            if docker compose exec -T postgres pg_isready -U postgres > /dev/null 2>&1; then
                # Also check if we can connect from backend container
                if docker compose exec -T backend sh -c "npx prisma db execute --stdin <<< 'SELECT 1;'" > /dev/null 2>&1; then
                    echo -e "${GREEN}✓ Database is ready${NC}"
                    return 0
                fi
            fi
        else
            if command -v psql &> /dev/null; then
                if psql "${DATABASE_URL:-postgresql://postgres:password@localhost:5433/acreonix_db}" -c "SELECT 1" > /dev/null 2>&1; then
                    echo -e "${GREEN}✓ Database is ready${NC}"
                    return 0
                fi
            else
                echo -e "${YELLOW}psql not found, skipping connection test${NC}"
                return 0
            fi
        fi
        
        if [ $attempt -eq 1 ]; then
            echo -e "${YELLOW}Waiting for database connection...${NC}"
        fi
        sleep 2
        ((attempt++))
    done
    
    echo -e "${RED}✗ Database connection timeout${NC}"
    echo -e "${YELLOW}Continuing anyway - migrations will fail if database is not accessible${NC}"
    return 0
}

# Function to reset database
reset_database() {
    echo -e "${RED}=========================================="
    echo "WARNING: DATABASE RESET"
    echo -e "==========================================${NC}"
    echo -e "${RED}This will DELETE ALL DATA in the database!${NC}"
    echo ""
    read -p "Are you sure you want to continue? (type 'yes' to confirm): " confirmation
    
    if [ "$confirmation" != "yes" ]; then
        echo -e "${YELLOW}Database reset cancelled.${NC}"
        exit 0
    fi
    
    echo -e "${GREEN}Resetting database...${NC}"
    
    if [ "$USE_DOCKER" = true ]; then
        echo -e "${YELLOW}Dropping existing database...${NC}"
        docker compose exec -T postgres psql -U postgres -c "DROP DATABASE IF EXISTS acreonix_db;" || true
        echo -e "${YELLOW}Creating fresh database...${NC}"
        docker compose exec -T postgres psql -U postgres -c "CREATE DATABASE acreonix_db;"
    else
        echo -e "${YELLOW}Dropping existing database...${NC}"
        psql "${DATABASE_URL:-postgresql://postgres:password@localhost:5433/postgres}" -c "DROP DATABASE IF EXISTS acreonix_db;" || true
        echo -e "${YELLOW}Creating fresh database...${NC}"
        psql "${DATABASE_URL:-postgresql://postgres:password@localhost:5433/postgres}" -c "CREATE DATABASE acreonix_db;"
    fi
    
    echo -e "${GREEN}✓ Database reset complete${NC}"
}

# Main execution
echo -e "${BLUE}Configuration:${NC}"
echo "  App Directory: $APP_DIR"
echo "  Backend Directory: $BACKEND_DIR"
echo "  Use Docker: $USE_DOCKER"
echo "  Reset Database: $RESET_DB"
echo "  Skip Migration: $SKIP_MIGRATION"
echo "  Skip Seed: $SKIP_SEED"
echo ""

# Step 1: Ensure services are running (if using Docker)
if [ "$USE_DOCKER" = true ]; then
    echo -e "${GREEN}Step 1: Ensuring Docker services are running...${NC}"
    cd "$APP_DIR"
    if ! docker compose ps postgres | grep -q "Up"; then
        echo -e "${YELLOW}Starting Docker services...${NC}"
        docker compose up -d postgres redis
        sleep 5
    else
        echo -e "${GREEN}✓ Docker services already running${NC}"
    fi
    cd "$BACKEND_DIR"
fi

# Step 2: Check database connection
echo -e "${GREEN}Step 2: Checking database connection...${NC}"
if ! check_database; then
    echo -e "${RED}Failed to connect to database. Please check your configuration.${NC}"
    exit 1
fi

# Step 3: Reset database if requested
if [ "$RESET_DB" = true ]; then
    echo -e "${GREEN}Step 3: Resetting database...${NC}"
    reset_database
else
    echo -e "${GREEN}Step 3: Skipping database reset${NC}"
fi

# Step 4: Install dependencies
echo -e "${GREEN}Step 4: Installing dependencies...${NC}"
if [ "$USE_DOCKER" = false ]; then
    if [ ! -d "node_modules" ] || [ ! -d "node_modules/@prisma" ]; then
        echo -e "${YELLOW}Installing npm dependencies...${NC}"
        npm install
    else
        echo -e "${GREEN}✓ Dependencies already installed${NC}"
    fi
fi

# Step 5: Generate Prisma client
echo -e "${GREEN}Step 5: Generating Prisma client...${NC}"
run_command "npx prisma generate"

# Step 6: Run database migrations
if [ "$SKIP_MIGRATION" = false ]; then
    echo -e "${GREEN}Step 6: Running database migrations...${NC}"
    
    # Check if this is a fresh database or needs migration
    if [ "$RESET_DB" = true ]; then
        echo -e "${YELLOW}Deploying migrations for fresh database...${NC}"
        run_command "npx prisma migrate deploy"
    else
        echo -e "${YELLOW}Running migrations...${NC}"
        if [ "$USE_DOCKER" = false ]; then
            # In development, use migrate dev
            npm run migrate || npx prisma migrate deploy
        else
            # In production/Docker, use migrate deploy
            run_command "npx prisma migrate deploy"
        fi
    fi
    
    echo -e "${GREEN}✓ Migrations completed${NC}"
else
    echo -e "${YELLOW}Step 6: Skipping migrations${NC}"
fi

# Step 7: Seed database
if [ "$SKIP_SEED" = false ]; then
    echo -e "${GREEN}Step 7: Seeding database...${NC}"
    
    # Check if seed script exists
    if [ -f "prisma/seed.js" ]; then
        run_command "npm run seed"
        echo -e "${GREEN}✓ Database seeded successfully${NC}"
    elif [ -f "prisma/seed.ts" ]; then
        run_command "npm run seed"
        echo -e "${GREEN}✓ Database seeded successfully${NC}"
    else
        echo -e "${YELLOW}⚠ No seed script found (prisma/seed.js or prisma/seed.ts)${NC}"
        echo -e "${YELLOW}Skipping seed data...${NC}"
    fi
else
    echo -e "${YELLOW}Step 7: Skipping seed data${NC}"
fi

# Step 8: Verify database setup
echo -e "${GREEN}Step 8: Verifying database setup...${NC}"

# Check if tables exist
if [ "$USE_DOCKER" = true ]; then
    TABLE_COUNT=$(docker compose exec -T postgres psql -U postgres acreonix_db -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';" 2>/dev/null | tr -d ' ' || echo "0")
else
    TABLE_COUNT=$(psql "${DATABASE_URL:-postgresql://postgres:password@localhost:5433/acreonix_db}" -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';" 2>/dev/null | tr -d ' ' || echo "0")
fi

if [ "$TABLE_COUNT" -gt 0 ]; then
    echo -e "${GREEN}✓ Database tables created successfully ($TABLE_COUNT tables)${NC}"
else
    echo -e "${RED}✗ No tables found in database${NC}"
    echo -e "${YELLOW}This might indicate a migration failure${NC}"
fi

# Step 9: Display database info
echo -e "${GREEN}Step 9: Database information...${NC}"

if [ "$USE_DOCKER" = true ]; then
    echo -e "${YELLOW}Tables in database:${NC}"
    docker compose exec -T postgres psql -U postgres acreonix_db -c "\dt" 2>/dev/null || echo "Could not list tables"
    
    if [ "$SKIP_SEED" = false ]; then
        echo ""
        echo -e "${YELLOW}Sample data counts:${NC}"
        docker compose exec -T postgres psql -U postgres acreonix_db -t -c "SELECT 'Users: ' || COUNT(*) FROM \"User\";" 2>/dev/null || true
        docker compose exec -T postgres psql -U postgres acreonix_db -t -c "SELECT 'Properties: ' || COUNT(*) FROM \"Property\";" 2>/dev/null || true
        docker compose exec -T postgres psql -U postgres acreonix_db -t -c "SELECT 'Tenants: ' || COUNT(*) FROM \"Tenant\";" 2>/dev/null || true
    fi
fi

echo ""
echo -e "${GREEN}=========================================="
echo "Database Setup Complete!"
echo -e "==========================================${NC}"
echo ""

if [ "$SKIP_SEED" = false ]; then
    echo -e "${YELLOW}Default Credentials:${NC}"
    echo "  Email: seed.user@example.com"
    echo "  Password: password123"
    echo ""
fi

echo -e "${YELLOW}Database Commands:${NC}"
if [ "$USE_DOCKER" = true ]; then
    echo "  Connect to DB: docker compose exec postgres psql -U postgres acreonix_db"
    echo "  View logs: docker compose logs postgres"
    echo "  Reset DB: $0 --reset"
else
    echo "  Connect to DB: psql \"\${DATABASE_URL}\""
    echo "  View migrations: npx prisma migrate status"
    echo "  Reset DB: $0 --reset --no-docker"
fi
echo ""

echo -e "${YELLOW}Prisma Commands:${NC}"
echo "  View studio: npx prisma studio"
echo "  Create migration: npx prisma migrate dev --name <migration-name>"
echo "  Reset database: npx prisma migrate reset"
echo ""

exit 0
