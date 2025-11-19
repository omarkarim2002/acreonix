# Environment Configuration Guide

This document explains all environment variables used in the Acreonix Property Management System.

## Overview

The application uses environment variables for configuration to support different deployment environments (development, staging, production) without code changes.

## Environment Files

- **`backend/.env`** - Backend API server configuration
- **`.env`** - Frontend application configuration (root directory)
- **`docker-compose.yml`** - Docker container environment variables

## Backend Environment Variables

### Database Configuration

```bash
# PostgreSQL connection string
DATABASE_URL="postgresql://user:password@host:port/database?schema=public"

# Shadow database for migrations (optional, used in development)
SHADOW_DATABASE_URL="postgresql://user:password@host:port/database_shadow"
```

**Examples:**
- Docker: `postgresql://acreonix:password@postgres:5432/acreonix_db`
- Local: `postgresql://postgres:password@localhost:5433/acreonix_db`
- Production: `postgresql://user:password@db.example.com:5432/acreonix_db`

### Server Configuration

```bash
# Port the backend server listens on
PORT=3001

# Node environment (development, production, test)
NODE_ENV=development

# Host address to bind to (0.0.0.0 for all interfaces, 127.0.0.1 for localhost only)
HOST=0.0.0.0

# Public backend URL (used for file URLs, email links, OAuth callbacks)
# This is the URL where the backend is accessible from the internet
BACKEND_URL=http://localhost:3001
```

**Production Examples:**
- `BACKEND_URL=https://api.yourdomain.com`
- `BACKEND_URL=https://yourdomain.com/api`

### Authentication

```bash
# JWT secret key for signing tokens (MUST be changed in production!)
JWT_SECRET="your-super-secret-jwt-key-minimum-32-characters-long"

# JWT token expiration time
JWT_EXPIRES_IN="7d"
```

**Important:** Generate a strong random secret for production:
```bash
# Generate a secure JWT secret
openssl rand -base64 32
```

### CORS Configuration

```bash
# Comma-separated list of allowed origins for CORS
CORS_ORIGIN="http://localhost:5173,http://localhost:3000"
```

**Production Examples:**
- Single domain: `CORS_ORIGIN="https://yourdomain.com"`
- Multiple domains: `CORS_ORIGIN="https://yourdomain.com,https://www.yourdomain.com,https://app.yourdomain.com"`

### Redis Configuration

```bash
# Redis connection URL (for caching and sessions)
REDIS_URL="redis://redis:6379"
```

**Examples:**
- Docker: `redis://redis:6379`
- Local: `redis://localhost:6379`
- Production: `redis://username:password@redis.example.com:6379`

### File Upload

```bash
# Maximum file size in bytes (10MB default)
MAX_FILE_SIZE=10485760

# Directory for uploaded files (relative to backend root)
UPLOAD_DIR=./uploads
```

### Pagination

```bash
# Default number of items per page
DEFAULT_PAGE_SIZE=50

# Maximum allowed items per page
MAX_PAGE_SIZE=200
```

### Email Configuration (Optional)

```bash
# Email sender address
EMAIL_FROM=noreply@acreonix.com

# SendGrid API key (if using SendGrid)
SENDGRID_API_KEY=your_sendgrid_api_key

# AWS SES configuration (if using AWS SES)
AWS_SES_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
```

### AI/LLM Configuration (Optional)

```bash
# OpenAI API key for AI features
OPENAI_API_KEY=sk-your-openai-api-key

# Anthropic API key for Claude
ANTHROPIC_API_KEY=sk-ant-your-anthropic-api-key
```

### Logging

```bash
# Log level (error, warn, info, debug)
LOG_LEVEL=info
```

## Frontend Environment Variables

### API Configuration

```bash
# Backend API base URL that the frontend connects to
VITE_API_BASE=http://localhost:3001
```

**Production Examples:**
- `VITE_API_BASE=https://api.yourdomain.com`
- `VITE_API_BASE=https://yourdomain.com/api`

**Important:** This must match where your backend is actually accessible from the user's browser.

## Docker Compose Environment Variables

You can override environment variables in docker-compose.yml:

```yaml
backend:
  environment:
    DATABASE_URL: postgresql://user:pass@postgres:5432/db
    BACKEND_URL: ${BACKEND_URL:-http://localhost:3001}
    JWT_SECRET: ${JWT_SECRET:-default-secret}
    NODE_ENV: ${NODE_ENV:-production}
    PORT: 3001
    HOST: 0.0.0.0
    CORS_ORIGIN: ${CORS_ORIGIN:-http://localhost:5173}

frontend:
  environment:
    VITE_API_BASE: ${VITE_API_BASE:-http://localhost:3001}
```

## Environment-Specific Configurations

### Development

```bash
# backend/.env
NODE_ENV=development
BACKEND_URL=http://localhost:3001
CORS_ORIGIN="http://localhost:5173,http://localhost:3000"

# .env (frontend)
VITE_API_BASE=http://localhost:3001
```

### Production

```bash
# backend/.env
NODE_ENV=production
BACKEND_URL=https://api.yourdomain.com
CORS_ORIGIN="https://yourdomain.com,https://www.yourdomain.com"
JWT_SECRET="<strong-random-secret-generated-with-openssl>"
DATABASE_URL="postgresql://user:password@production-db:5432/acreonix_db"

# .env (frontend)
VITE_API_BASE=https://api.yourdomain.com
```

### Staging

```bash
# backend/.env
NODE_ENV=production
BACKEND_URL=https://staging-api.yourdomain.com
CORS_ORIGIN="https://staging.yourdomain.com"
DATABASE_URL="postgresql://user:password@staging-db:5432/acreonix_staging"

# .env (frontend)
VITE_API_BASE=https://staging-api.yourdomain.com
```

## Best Practices

### Security

1. **Never commit .env files to version control**
   - Add `.env` to `.gitignore`
   - Use `.env.example` as a template

2. **Use strong secrets in production**
   ```bash
   # Generate secure secrets
   openssl rand -base64 32  # For JWT_SECRET
   openssl rand -hex 32     # For other secrets
   ```

3. **Restrict CORS origins in production**
   - Only include your actual domain(s)
   - Don't use wildcard `*` in production

4. **Use environment variables for all secrets**
   - Never hard-code API keys, passwords, or tokens
   - Use secret management tools in production (AWS Secrets Manager, HashiCorp Vault, etc.)

### Development

1. **Use localhost for development**
   ```bash
   BACKEND_URL=http://localhost:3001
   VITE_API_BASE=http://localhost:3001
   ```

2. **Enable debug logging**
   ```bash
   LOG_LEVEL=debug
   NODE_ENV=development
   ```

3. **Allow multiple CORS origins for testing**
   ```bash
   CORS_ORIGIN="http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173"
   ```

### Production

1. **Use HTTPS for all URLs**
   ```bash
   BACKEND_URL=https://api.yourdomain.com
   VITE_API_BASE=https://api.yourdomain.com
   ```

2. **Set appropriate log level**
   ```bash
   LOG_LEVEL=info
   NODE_ENV=production
   ```

3. **Use production database credentials**
   - Store in secure secret manager
   - Use read-only replicas for reporting
   - Enable connection pooling

4. **Configure email provider**
   - SendGrid, AWS SES, or similar
   - Verify sender domain
   - Set up DKIM/SPF records

## Validation

### Check Backend Configuration

```bash
# View current environment
docker compose exec backend printenv | grep -E "DATABASE_URL|BACKEND_URL|NODE_ENV|PORT|CORS"

# Test database connection
docker compose exec backend npx prisma db execute --stdin <<< "SELECT 1;"

# Check server health
curl http://localhost:3001/health

# View Swagger docs
open http://localhost:3001/docs
```

### Check Frontend Configuration

```bash
# View Vite config
cat .env

# Test frontend connection to backend
# Open browser console at http://localhost:5173
# Check Network tab for API requests
```

## Troubleshooting

### CORS Errors

**Problem:** Browser shows "CORS policy" errors

**Solution:**
1. Check `CORS_ORIGIN` includes your frontend URL
2. Restart backend after changing `.env`
3. Clear browser cache

```bash
# backend/.env
CORS_ORIGIN="http://localhost:5173"

# Restart
docker compose restart backend
```

### Connection Refused

**Problem:** Frontend can't connect to backend

**Solution:**
1. Check `VITE_API_BASE` matches actual backend URL
2. Verify backend is running: `docker compose ps`
3. Check firewall/network settings

```bash
# Test backend
curl http://localhost:3001/health

# Check if port is open
netstat -an | grep 3001
```

### JWT Authentication Errors

**Problem:** "Unauthorized" or "Invalid token" errors

**Solution:**
1. Ensure `JWT_SECRET` matches between environments
2. Clear localStorage/cookies in browser
3. Check token expiration time

### Database Connection Errors

**Problem:** "Can't connect to database" errors

**Solution:**
1. Verify `DATABASE_URL` is correct
2. Check database is running
3. Test connection manually

```bash
# Test connection
docker compose exec backend sh -c 'npx prisma db execute --stdin <<< "SELECT 1;"'

# Check database logs
docker compose logs postgres
```

## Related Documentation

- [Deployment Guide](DEPLOYMENT.md)
- [Database Setup](DATABASE_SETUP.md)
- [Docker Configuration](docker-compose.yml)

---

**Last Updated:** November 2025
