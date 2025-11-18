# Acreonix Deployment Guide

This guide provides instructions for deploying the Acreonix Property Management System on a Debian-based Linux server.

## Prerequisites

- Fresh Debian/Ubuntu server with SSH access
- Root or sudo privileges
- At least 2GB RAM and 20GB disk space
- Domain name (optional, but recommended for production)

## Deployment Scripts

### 1. `deploy-install.sh` - Initial Installation

This script performs a complete installation from scratch on a new server.

**What it does:**
- Updates system packages
- Installs Docker, Docker Compose, and Node.js 20
- Creates application user (`acreonix`)
- Clones repository
- Sets up environment files
- Builds Docker images
- Starts all services (PostgreSQL, Redis, Backend, Frontend)
- Runs database migrations and seeds initial data
- Sets up systemd service for auto-start
- Optionally configures Nginx reverse proxy
- Configures firewall

**Usage:**

```bash
# Download the script
wget https://raw.githubusercontent.com/base44dev/acreonix-fb75a390/main/deploy-install.sh

# Make it executable
chmod +x deploy-install.sh

# Run as root
sudo ./deploy-install.sh
```

### 2. `setup-database.sh` - Database Setup

This script handles complete database initialization with migrations and seed data.

**What it does:**
- Checks database connectivity
- Installs dependencies
- Generates Prisma client
- Runs database migrations
- Seeds initial data
- Verifies database setup
- Works with Docker or local setup

**Usage:**

```bash
# Run migrations and seed data (default)
./setup-database.sh

# Reset database and start fresh (WARNING: deletes all data)
./setup-database.sh --reset

# Only run migrations (skip seeding)
./setup-database.sh --skip-seed

# Only seed data (skip migrations)
./setup-database.sh --skip-migration

# Run on local machine without Docker
./setup-database.sh --no-docker

# Show help
./setup-database.sh --help
```

**Examples:**

```bash
# Fresh installation
./setup-database.sh

# Development reset
./setup-database.sh --reset

# Production deployment (migrations only)
./setup-database.sh --skip-seed

# Local development
cd backend && ../setup-database.sh --no-docker
```

### 3. `deploy-update.sh` - Update and Restart

This script pulls the latest code from the main branch and restarts services.

**What it does:**
- Creates backup of database and uploads
- Pulls latest code from main branch
- Updates dependencies
- Rebuilds Docker images
- Restarts all services
- Runs database migrations
- Performs health checks
- Cleans up old Docker resources

**Usage:**

```bash
# Navigate to app directory
cd /opt/acreonix

# Run the update script
sudo ./deploy-update.sh

# Or if configured with systemd
sudo systemctl restart acreonix

# After pulling updates, if database schema changed
./setup-database.sh --skip-seed
```

## Manual Deployment Steps

If you prefer to deploy manually or understand the process:

### 1. Initial Server Setup

```bash
# Update system
sudo apt-get update && sudo apt-get upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo apt-get install docker-compose-plugin

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -
sudo apt-get install -y nodejs
```

### 2. Clone Repository

```bash
# Create app directory
sudo mkdir -p /opt/acreonix
cd /opt/acreonix

# Clone repository
sudo git clone https://github.com/base44dev/acreonix-fb75a390.git .
```

### 3. Configure Environment

```bash
# Backend environment
sudo nano backend/.env
```

Update these critical values:
- `JWT_SECRET` - Generate a strong random secret (min 32 chars)
- `POSTGRES_PASSWORD` - Use a strong password
- `CORS_ORIGIN` - Set to your domain or frontend URL
- Email provider credentials (SendGrid or AWS SES)

```bash
# Frontend environment
sudo nano .env
```

Update:
- `VITE_API_URL` - Set to your backend API URL

### 4. Build and Start

```bash
# Install dependencies
cd backend && npm install --production && cd ..
npm install

# Build and start containers
sudo docker compose up -d

# Wait for database, then run migrations
sleep 10
sudo docker compose exec backend npx prisma migrate deploy

# Seed initial data
sudo docker compose exec backend npm run seed
```

### 5. Configure Nginx (Optional but Recommended)

```bash
sudo apt-get install -y nginx

# Create Nginx configuration
sudo nano /etc/nginx/sites-available/acreonix
```

Use this configuration:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Frontend
    location / {
        proxy_pass http://localhost:5173;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # API Documentation
    location /docs {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/acreonix /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Install SSL certificate (Let's Encrypt)
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### 6. Set Up Systemd Service

```bash
sudo nano /etc/systemd/system/acreonix.service
```

```ini
[Unit]
Description=Acreonix Property Management System
After=docker.service
Requires=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=/opt/acreonix
User=acreonix
Group=acreonix
ExecStart=/usr/bin/docker compose up -d
ExecStop=/usr/bin/docker compose down
ExecReload=/usr/bin/docker compose restart

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable acreonix
sudo systemctl start acreonix
```

## Post-Deployment

### Default Credentials

```
Email: seed.user@example.com
Password: password123
```

**⚠️ IMPORTANT:** Change this password immediately after first login!

### Access Points

- **Frontend:** http://your-domain.com (or http://server-ip:5173)
- **Backend API:** http://your-domain.com/api (or http://server-ip:3001)
- **API Docs:** http://your-domain.com/docs (or http://server-ip:3001/docs)

### Database Management

```bash
# Setup fresh database
./setup-database.sh

# Reset and reseed database
./setup-database.sh --reset

# Run migrations after pulling updates
./setup-database.sh --skip-seed

# Open Prisma Studio (database GUI)
cd backend && npx prisma studio

# View migration status
cd backend && npx prisma migrate status

# Create new migration
cd backend && npx prisma migrate dev --name your_migration_name
```

### Useful Commands

```bash
# View logs
docker compose -f /opt/acreonix/docker-compose.yml logs -f

# View specific service logs
docker compose -f /opt/acreonix/docker-compose.yml logs -f backend
docker compose -f /opt/acreonix/docker-compose.yml logs -f frontend

# Check container status
docker compose -f /opt/acreonix/docker-compose.yml ps

# Restart services
sudo systemctl restart acreonix

# Stop services
sudo systemctl stop acreonix

# Update application
cd /opt/acreonix && sudo ./deploy-update.sh

# Access database
docker compose -f /opt/acreonix/docker-compose.yml exec postgres psql -U postgres acreonix_db

# Backup database
docker compose -f /opt/acreonix/docker-compose.yml exec postgres pg_dump -U postgres acreonix_db > backup.sql

# Restore database
cat backup.sql | docker compose -f /opt/acreonix/docker-compose.yml exec -T postgres psql -U postgres acreonix_db
```

## Troubleshooting

### Services Not Starting

```bash
# Check Docker status
sudo systemctl status docker

# Check logs
docker compose logs

# Restart services
docker compose down && docker compose up -d
```

### Database Connection Errors

```bash
# Check if PostgreSQL is running
docker compose ps postgres

# Check database logs
docker compose logs postgres

# Verify connection string in backend/.env
```

### Port Conflicts

If ports 5173, 3001, 5433, or 6379 are already in use:

1. Stop conflicting services
2. Or modify ports in `docker-compose.yml`
3. Update environment variables accordingly

### Permission Errors

```bash
# Fix ownership
sudo chown -R acreonix:acreonix /opt/acreonix

# Fix Docker permissions
sudo usermod -aG docker acreonix
```

## Security Checklist

- [ ] Change default user password
- [ ] Update `JWT_SECRET` with a strong random value
- [ ] Use strong `POSTGRES_PASSWORD`
- [ ] Configure firewall (UFW or iptables)
- [ ] Install SSL certificate (Let's Encrypt)
- [ ] Set up regular backups
- [ ] Configure email provider for production
- [ ] Disable debug mode in production
- [ ] Set up monitoring and logging
- [ ] Regular security updates

## Backup Strategy

### Automated Backup Script

```bash
#!/bin/bash
BACKUP_DIR="/backups/acreonix"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR

# Backup database
docker compose -f /opt/acreonix/docker-compose.yml exec -T postgres \
    pg_dump -U postgres acreonix_db > "$BACKUP_DIR/db_$DATE.sql"

# Backup uploads
tar -czf "$BACKUP_DIR/uploads_$DATE.tar.gz" /opt/acreonix/backend/uploads

# Keep only last 7 days
find $BACKUP_DIR -name "*.sql" -mtime +7 -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete
```

Add to crontab:
```bash
# Daily backup at 2 AM
0 2 * * * /opt/acreonix/backup.sh
```

## Monitoring

### Set Up Monitoring with Uptime Kuma

```bash
docker run -d --name uptime-kuma \
    -p 3002:3001 \
    -v uptime-kuma:/app/data \
    --restart=always \
    louislam/uptime-kuma:1
```

Access at: http://your-server:3002

### Log Monitoring

```bash
# Install logrotate
sudo apt-get install logrotate

# Create logrotate config
sudo nano /etc/logrotate.d/acreonix
```

```
/opt/acreonix/logs/*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 acreonix acreonix
}
```

## Support

For issues or questions:
- Check the logs: `docker compose logs`
- Review API documentation: http://your-domain.com/docs
- Contact support: [Your support email/channel]

## License

[Your License Here]
