# Database Setup Guide

## Quick Setup

### Option 1: Using Node.js Script (Recommended)

```bash
cd backend
node setup_database.js
```

This script will:
- ✅ Check if database exists
- ✅ Create database if it doesn't exist
- ✅ Run the schema SQL
- ✅ Verify tables were created

### Option 2: Using psql Command Line

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE ticketing_system;

# Exit psql
\q

# Run schema
psql -U postgres -d ticketing_system -f Schema.sql

# (Optional) Add dummy users
psql -U postgres -d ticketing_system -f dummy_users.sql
```

### Option 3: Using SQL Script

```bash
psql -U postgres -f setup_database.sql
```

## Environment Variables

Make sure your `.env` file has these variables:

```env
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_password
POSTGRES_DATABASE=ticketing_system
```

## Troubleshooting

### Error: "database does not exist"
- Run the setup script: `node setup_database.js`
- Or manually create: `CREATE DATABASE ticketing_system;`

### Error: "role does not exist"
- Make sure PostgreSQL user exists: `CREATE USER postgres WITH PASSWORD 'your_password';`
- Or use an existing user in your `.env` file

### Error: "password authentication failed"
- Check your `.env` file has the correct `POSTGRES_PASSWORD`
- Verify PostgreSQL is running: `pg_isready`

### Error: "connection refused"
- Make sure PostgreSQL is running
- Check if PostgreSQL is listening on the correct port (default: 5432)
- Verify firewall settings

## Verify Setup

After setup, verify tables exist:

```sql
\c ticketing_system
\dt
```

You should see:
- users
- tickets
- comments
- attachments
- refresh_tokens
- password_resets

## Next Steps

1. ✅ Database created and schema applied
2. ✅ (Optional) Add dummy users: `psql -U postgres -d ticketing_system -f dummy_users.sql`
3. ✅ Start your server: `npm start`

