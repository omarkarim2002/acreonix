#!/bin/bash

###############################################################################
# Acreonix Property Management System - Update and Restart Script
# Pull latest code from main branch and restart services
###############################################################################

set -e  # Exit on any error

echo "=========================================="
echo "Acreonix Deployment - Update Script"
echo "=========================================="

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
APP_DIR="/opt/acreonix"
BRANCH="main"
APP_USER="acreonix"

# Check if app directory exists
if [ ! -d "$APP_DIR" ]; then
    echo -e "${RED}Error: Application directory $APP_DIR not found${NC}"
    echo -e "${YELLOW}Run deploy-install.sh first${NC}"
    exit 1
fi

cd "$APP_DIR"

echo -e "${GREEN}Step 1: Creating backup...${NC}"
BACKUP_DIR="/opt/acreonix-backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_PATH="$BACKUP_DIR/backup_$TIMESTAMP"

mkdir -p "$BACKUP_DIR"

# Backup database
echo -e "${YELLOW}Backing up database...${NC}"
if [ "$EUID" -eq 0 ]; then
    sudo -u "$APP_USER" docker compose exec -T postgres pg_dump -U postgres acreonix_db > "$BACKUP_PATH.sql"
else
    docker compose exec -T postgres pg_dump -U postgres acreonix_db > "$BACKUP_PATH.sql"
fi

# Backup uploads directory
echo -e "${YELLOW}Backing up uploads...${NC}"
if [ -d "backend/uploads" ]; then
    tar -czf "$BACKUP_PATH-uploads.tar.gz" backend/uploads/
fi

echo -e "${GREEN}Backup created: $BACKUP_PATH${NC}"

echo -e "${GREEN}Step 2: Pulling latest code from $BRANCH branch...${NC}"
if [ "$EUID" -eq 0 ]; then
    sudo -u "$APP_USER" git fetch origin
    sudo -u "$APP_USER" git checkout "$BRANCH"
    
    # Check if there are any changes
    LOCAL=$(sudo -u "$APP_USER" git rev-parse @)
    REMOTE=$(sudo -u "$APP_USER" git rev-parse @{u})
    
    if [ "$LOCAL" = "$REMOTE" ]; then
        echo -e "${YELLOW}Already up to date. No changes to deploy.${NC}"
        read -p "Continue with restart anyway? (y/n): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 0
        fi
    fi
    
    sudo -u "$APP_USER" git pull origin "$BRANCH"
else
    git fetch origin
    git checkout "$BRANCH"
    
    LOCAL=$(git rev-parse @)
    REMOTE=$(git rev-parse @{u})
    
    if [ "$LOCAL" = "$REMOTE" ]; then
        echo -e "${YELLOW}Already up to date. No changes to deploy.${NC}"
        read -p "Continue with restart anyway? (y/n): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 0
        fi
    fi
    
    git pull origin "$BRANCH"
fi

echo -e "${GREEN}Step 3: Installing/updating dependencies...${NC}"

# Backend dependencies
echo -e "${YELLOW}Updating backend dependencies...${NC}"
cd backend
if [ "$EUID" -eq 0 ]; then
    sudo -u "$APP_USER" npm install --production
else
    npm install --production
fi
cd ..

# Frontend dependencies
echo -e "${YELLOW}Updating frontend dependencies...${NC}"
if [ "$EUID" -eq 0 ]; then
    sudo -u "$APP_USER" npm install
else
    npm install
fi

echo -e "${GREEN}Step 4: Rebuilding Docker images...${NC}"
if [ "$EUID" -eq 0 ]; then
    sudo -u "$APP_USER" docker compose build --no-cache
else
    docker compose build --no-cache
fi

echo -e "${GREEN}Step 5: Stopping services...${NC}"
if [ "$EUID" -eq 0 ]; then
    sudo -u "$APP_USER" docker compose down
else
    docker compose down
fi

echo -e "${GREEN}Step 6: Starting services...${NC}"
if [ "$EUID" -eq 0 ]; then
    sudo -u "$APP_USER" docker compose up -d
else
    docker compose up -d
fi

echo -e "${GREEN}Step 7: Running database migrations...${NC}"
sleep 10  # Wait for database to be ready
if [ "$EUID" -eq 0 ]; then
    sudo -u "$APP_USER" docker compose exec -T backend npx prisma migrate deploy
else
    docker compose exec -T backend npx prisma migrate deploy
fi

echo -e "${GREEN}Step 8: Checking service health...${NC}"
sleep 5

# Check if containers are running
echo -e "${YELLOW}Container Status:${NC}"
if [ "$EUID" -eq 0 ]; then
    sudo -u "$APP_USER" docker compose ps
else
    docker compose ps
fi

# Check backend health
echo -e "${YELLOW}Checking backend health...${NC}"
for i in {1..30}; do
    if curl -sf http://localhost:3001/health > /dev/null 2>&1; then
        echo -e "${GREEN}✓ Backend is healthy${NC}"
        break
    fi
    if [ $i -eq 30 ]; then
        echo -e "${RED}✗ Backend health check failed${NC}"
        echo -e "${YELLOW}Check logs: docker compose logs backend${NC}"
    fi
    sleep 2
done

# Check frontend health
echo -e "${YELLOW}Checking frontend...${NC}"
for i in {1..30}; do
    if curl -sf http://localhost:5173 > /dev/null 2>&1; then
        echo -e "${GREEN}✓ Frontend is accessible${NC}"
        break
    fi
    if [ $i -eq 30 ]; then
        echo -e "${RED}✗ Frontend check failed${NC}"
        echo -e "${YELLOW}Check logs: docker compose logs frontend${NC}"
    fi
    sleep 2
done

echo -e "${GREEN}Step 9: Cleaning up old Docker resources...${NC}"
docker system prune -f

echo ""
echo -e "${GREEN}=========================================="
echo "Update Complete!"
echo -e "==========================================${NC}"
echo ""
echo -e "${YELLOW}Deployment Summary:${NC}"
echo "  Branch: $BRANCH"
echo "  Commit: $(git rev-parse --short HEAD)"
echo "  Backup: $BACKUP_PATH.sql"
echo ""
echo -e "${YELLOW}Services:${NC}"
if [ "$EUID" -eq 0 ]; then
    sudo -u "$APP_USER" docker compose ps
else
    docker compose ps
fi
echo ""
echo -e "${YELLOW}View Logs:${NC}"
echo "  All services: docker compose -f $APP_DIR/docker-compose.yml logs -f"
echo "  Backend only: docker compose -f $APP_DIR/docker-compose.yml logs -f backend"
echo "  Frontend only: docker compose -f $APP_DIR/docker-compose.yml logs -f frontend"
echo ""
echo -e "${YELLOW}Rollback (if needed):${NC}"
echo "  1. Restore database: docker compose exec -T postgres psql -U postgres acreonix_db < $BACKUP_PATH.sql"
echo "  2. Git reset: git reset --hard <previous-commit>"
echo "  3. Restart: docker compose down && docker compose up -d"
echo ""
