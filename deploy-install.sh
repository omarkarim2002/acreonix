#!/bin/bash

###############################################################################
# Acreonix Property Management System - Initial Deployment Script
# For Debian-based Linux systems (Debian, Ubuntu)
###############################################################################

set -e  # Exit on any error

echo "=========================================="
echo "Acreonix Deployment - Initial Setup"
echo "=========================================="

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
APP_DIR="/opt/acreonix"
REPO_URL="https://github.com/base44dev/acreonix-fb75a390.git"
BRANCH="main"
APP_USER="acreonix"
POSTGRES_PORT=5433
BACKEND_PORT=3001
FRONTEND_PORT=5173

# Check if running as root
if [ "$EUID" -ne 0 ]; then 
    echo -e "${RED}Please run as root (use sudo)${NC}"
    exit 1
fi

echo -e "${GREEN}Step 1: Updating system packages...${NC}"
apt-get update
apt-get upgrade -y

echo -e "${GREEN}Step 2: Installing required packages...${NC}"
apt-get install -y \
    curl \
    wget \
    git \
    build-essential \
    ca-certificates \
    gnupg \
    lsb-release

echo -e "${GREEN}Step 3: Installing Docker...${NC}"
# Remove old Docker versions
apt-get remove -y docker docker-engine docker.io containerd runc || true

# Add Docker's official GPG key
mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/debian/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg

# Set up Docker repository
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/debian \
  $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null

# Install Docker
apt-get update
apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Start and enable Docker
systemctl start docker
systemctl enable docker

echo -e "${GREEN}Step 4: Installing Node.js (v20)...${NC}"
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs

# Verify installations
echo -e "${YELLOW}Installed versions:${NC}"
docker --version
docker compose version
node --version
npm --version

echo -e "${GREEN}Step 5: Creating application user...${NC}"
if id "$APP_USER" &>/dev/null; then
    echo -e "${YELLOW}User $APP_USER already exists${NC}"
else
    useradd -m -s /bin/bash "$APP_USER"
    usermod -aG docker "$APP_USER"
    echo -e "${GREEN}Created user: $APP_USER${NC}"
fi

echo -e "${GREEN}Step 6: Creating application directory...${NC}"
mkdir -p "$APP_DIR"
chown -R "$APP_USER:$APP_USER" "$APP_DIR"

echo -e "${GREEN}Step 7: Cloning repository...${NC}"
if [ -d "$APP_DIR/.git" ]; then
    echo -e "${YELLOW}Repository already exists, pulling latest...${NC}"
    cd "$APP_DIR"
    sudo -u "$APP_USER" git fetch origin
    sudo -u "$APP_USER" git checkout "$BRANCH"
    sudo -u "$APP_USER" git pull origin "$BRANCH"
else
    cd /opt
    sudo -u "$APP_USER" git clone -b "$BRANCH" "$REPO_URL" acreonix
fi

cd "$APP_DIR"

echo -e "${GREEN}Step 8: Setting up environment files...${NC}"

# Backend .env
if [ ! -f "backend/.env" ]; then
    echo -e "${YELLOW}Creating backend/.env file...${NC}"
    cat > backend/.env << 'EOF'
# Database
DATABASE_URL="postgresql://postgres:password@postgres:5432/acreonix_db"
POSTGRES_USER=postgres
POSTGRES_PASSWORD=password
POSTGRES_DB=acreonix_db

# Redis
REDIS_URL="redis://redis:6379"

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production-min-32-chars

# Server
NODE_ENV=production
PORT=3001
HOST=0.0.0.0

# CORS (Update with your domain)
CORS_ORIGIN=http://localhost:5173

# File Upload
UPLOAD_DIR=/app/uploads
MAX_FILE_SIZE=10485760

# Email (Configure for production)
EMAIL_FROM=noreply@acreonix.com
SENDGRID_API_KEY=
AWS_SES_REGION=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=

# LLM (Optional - for AI features)
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
EOF
    chown "$APP_USER:$APP_USER" backend/.env
    echo -e "${RED}⚠️  IMPORTANT: Edit backend/.env and update:${NC}"
    echo -e "   - JWT_SECRET (generate a strong secret)"
    echo -e "   - POSTGRES_PASSWORD (use a strong password)"
    echo -e "   - CORS_ORIGIN (set to your domain)"
    echo -e "   - Email provider credentials"
fi

# Frontend .env
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}Creating .env file for frontend...${NC}"
    cat > .env << 'EOF'
VITE_API_URL=http://localhost:3001
EOF
    chown "$APP_USER:$APP_USER" .env
    echo -e "${RED}⚠️  IMPORTANT: Edit .env and update VITE_API_URL with your domain${NC}"
fi

echo -e "${GREEN}Step 9: Installing dependencies...${NC}"
cd "$APP_DIR"

# Backend dependencies
echo -e "${YELLOW}Installing backend dependencies...${NC}"
cd backend
sudo -u "$APP_USER" npm install --production
cd ..

# Frontend dependencies
echo -e "${YELLOW}Installing frontend dependencies...${NC}"
sudo -u "$APP_USER" npm install

echo -e "${GREEN}Step 10: Building Docker images...${NC}"
sudo -u "$APP_USER" docker compose build

echo -e "${GREEN}Step 11: Starting services...${NC}"
sudo -u "$APP_USER" docker compose up -d

echo -e "${GREEN}Step 12: Running database migrations...${NC}"
sleep 10  # Wait for database to be ready
sudo -u "$APP_USER" docker compose exec -T backend npx prisma migrate deploy

echo -e "${GREEN}Step 13: Seeding initial data...${NC}"
sudo -u "$APP_USER" docker compose exec -T backend npm run seed

echo -e "${GREEN}Step 14: Setting up systemd service...${NC}"
cat > /etc/systemd/system/acreonix.service << EOF
[Unit]
Description=Acreonix Property Management System
After=docker.service
Requires=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=$APP_DIR
User=$APP_USER
Group=$APP_USER

# Start
ExecStart=/usr/bin/docker compose up -d

# Stop
ExecStop=/usr/bin/docker compose down

# Reload
ExecReload=/usr/bin/docker compose restart

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable acreonix.service

echo -e "${GREEN}Step 15: Setting up Nginx reverse proxy (optional)...${NC}"
if command -v nginx &> /dev/null; then
    echo -e "${YELLOW}Nginx is already installed${NC}"
else
    read -p "Install and configure Nginx reverse proxy? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        apt-get install -y nginx
        
        cat > /etc/nginx/sites-available/acreonix << 'EOF'
server {
    listen 80;
    server_name your-domain.com;  # Change this to your domain

    # Frontend
    location / {
        proxy_pass http://localhost:5173;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Swagger docs
    location /docs {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOF
        
        ln -sf /etc/nginx/sites-available/acreonix /etc/nginx/sites-enabled/
        nginx -t && systemctl restart nginx
        systemctl enable nginx
        
        echo -e "${GREEN}Nginx configured. Remember to:${NC}"
        echo -e "   1. Update server_name in /etc/nginx/sites-available/acreonix"
        echo -e "   2. Install SSL certificate (Let's Encrypt recommended)"
        echo -e "   3. certbot --nginx -d your-domain.com"
    fi
fi

echo -e "${GREEN}Step 16: Configuring firewall...${NC}"
if command -v ufw &> /dev/null; then
    ufw allow 22/tcp    # SSH
    ufw allow 80/tcp    # HTTP
    ufw allow 443/tcp   # HTTPS
    ufw --force enable
    echo -e "${GREEN}Firewall configured${NC}"
else
    echo -e "${YELLOW}UFW not installed, skipping firewall configuration${NC}"
fi

echo ""
echo -e "${GREEN}=========================================="
echo "Installation Complete!"
echo -e "==========================================${NC}"
echo ""
echo -e "${YELLOW}Services Status:${NC}"
sudo -u "$APP_USER" docker compose ps
echo ""
echo -e "${YELLOW}Access Points:${NC}"
echo "  Frontend: http://$(hostname -I | awk '{print $1}'):5173"
echo "  Backend API: http://$(hostname -I | awk '{print $1}'):3001"
echo "  API Docs: http://$(hostname -I | awk '{print $1}'):3001/docs"
echo ""
echo -e "${YELLOW}Default Credentials:${NC}"
echo "  Email: seed.user@example.com"
echo "  Password: password123"
echo ""
echo -e "${RED}IMPORTANT NEXT STEPS:${NC}"
echo "  1. Update backend/.env with secure JWT_SECRET and POSTGRES_PASSWORD"
echo "  2. Update .env with your domain for VITE_API_URL"
echo "  3. Configure email provider credentials in backend/.env"
echo "  4. If using Nginx, update server_name and install SSL certificate"
echo "  5. Change default user password after first login"
echo ""
echo -e "${YELLOW}Useful Commands:${NC}"
echo "  View logs: docker compose -f $APP_DIR/docker-compose.yml logs -f"
echo "  Restart app: systemctl restart acreonix"
echo "  Stop app: systemctl stop acreonix"
echo "  Update app: $APP_DIR/deploy-update.sh"
echo ""
