# Database Setup Complete ✅

## Summary

Your Acreonix database has been successfully set up with:
- ✅ PostgreSQL database running (port 5433 → 5432 internal)
- ✅ Database migrations applied
- ✅ Sample data seeded

## Database Configuration

### Connection Details
- **User:** `acreonix`
- **Password:** `acreonix_secure_password`
- **Database:** `acreonix_db`
- **Host (internal):** `postgres:5432`
- **Host (external):** `localhost:5433`

### Environment Variables (backend/.env)
```bash
DATABASE_URL="postgresql://acreonix:acreonix_secure_password@postgres:5432/acreonix_db?schema=public"
```

## Seeded Data

The database now contains sample data:

| Entity               | Count |
|---------------------|-------|
| Users               | 1     |
| Property Owners     | 2     |
| Property Managers   | 1     |
| Buildings           | 1     |
| Properties          | 2     |
| Tenants             | 2     |
| Leases              | 2     |
| Transactions        | 2     |
| Finance Accounts    | 2     |
| Vendors             | 1     |
| Maintenance Requests| 1     |
| Sale Properties     | 1     |

## Default Login Credentials

```
Email: seed.user@example.com
Password: password123
```

**⚠️ Important:** Change this password after first login!

## Quick Commands

### Database Operations
```bash
# Run migrations + seed (fresh start)
./setup-database.sh

# Only run migrations
./setup-database.sh --skip-seed

# Reset database (WARNING: deletes all data)
./setup-database.sh --reset

# Seed data only
docker compose exec backend npm run seed
```

### Database Access
```bash
# Connect to database
docker compose exec postgres psql -U acreonix acreonix_db

# View tables
docker compose exec postgres psql -U acreonix acreonix_db -c "\dt"

# Backup database
docker compose exec postgres pg_dump -U acreonix acreonix_db > backup.sql

# Restore database
cat backup.sql | docker compose exec -T postgres psql -U acreonix acreonix_db
```

### Prisma Commands
```bash
# Generate Prisma Client
docker compose exec backend npx prisma generate

# View database in GUI
docker compose exec backend npx prisma studio

# Check migration status
docker compose exec backend npx prisma migrate status

# Create new migration
docker compose exec backend npx prisma migrate dev --name your_migration_name

# Reset database (dev only)
docker compose exec backend npx prisma migrate reset
```

## Troubleshooting

### Failed Migration
If you get migration errors:
```bash
# Mark failed migration as rolled back
docker compose exec backend npx prisma migrate resolve --rolled-back MIGRATION_NAME

# Or mark as applied if tables exist
docker compose exec backend npx prisma migrate resolve --applied MIGRATION_NAME
```

### Connection Errors
If you can't connect to database:
1. Check containers are running: `docker compose ps`
2. Check postgres logs: `docker compose logs postgres`
3. Verify .env has correct credentials
4. Restart backend: `docker compose restart backend`

### Reseed Database
To reseed without losing existing data structure:
```bash
# This will wipe domain data but keep the schema
docker compose exec backend npm run seed
```

To completely reset:
```bash
./setup-database.sh --reset
```

## Next Steps

1. ✅ Database is ready
2. ✅ Sample data loaded
3. 🔄 Access the application at http://localhost:5173
4. 🔄 Login with seed.user@example.com / password123
5. 🔄 Explore the API docs at http://localhost:3001/docs

## Files Created/Modified

- ✅ `setup-database.sh` - Database setup automation script
- ✅ `backend/.env` - Updated with correct PostgreSQL credentials  
- ✅ `DEPLOYMENT.md` - Updated with database setup instructions
- ✅ `DATABASE_SETUP.md` - This file (setup summary)

---

**Database setup completed successfully!** 🎉

For deployment to production, see: [DEPLOYMENT.md](DEPLOYMENT.md)
