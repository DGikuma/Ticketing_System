-- Quick Database Setup Script (for psql)
-- Run this with: psql -U postgres -f setup_database.sql

-- Create database if it doesn't exist
SELECT 'CREATE DATABASE ticketing_system'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'ticketing_system')\gexec

-- Connect to the new database
\c ticketing_system

-- Now run the schema
\i Schema.sql

-- Verify tables were created
\dt

