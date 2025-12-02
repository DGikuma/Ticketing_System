-- Migration Script: Add Missing Fields to Users Table
-- Run this script to update your existing database schema

-- Add status field to users table
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active';

-- Add updated_at field to users table
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();

-- Add constraint for status field
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'chk_status' 
        AND conrelid = 'users'::regclass
    ) THEN
        ALTER TABLE users 
        ADD CONSTRAINT chk_status CHECK (status IN ('active', 'inactive'));
    END IF;
END $$;

-- Create index for status field
CREATE INDEX IF NOT EXISTS idx_users_status ON users (status);

-- Add trigger for automatic updated_at update on users table
-- (Uses existing update_updated_at_column function)
DROP TRIGGER IF EXISTS trigger_update_user ON users;
CREATE TRIGGER trigger_update_user
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE PROCEDURE update_updated_at_column();

-- Update existing users to have 'active' status if NULL
UPDATE users SET status = 'active' WHERE status IS NULL;

-- Verify the changes
SELECT 
    column_name, 
    data_type, 
    column_default,
    is_nullable
FROM information_schema.columns
WHERE table_name = 'users'
ORDER BY ordinal_position;

