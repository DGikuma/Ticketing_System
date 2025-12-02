-- Migration: Add must_reset_password field to users table
-- This field tracks if a user needs to reset their password on first login

ALTER TABLE users 
ADD COLUMN IF NOT EXISTS must_reset_password BOOLEAN DEFAULT FALSE;

-- Set must_reset_password to FALSE for existing users (they've already logged in)
UPDATE users SET must_reset_password = FALSE WHERE must_reset_password IS NULL;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_users_must_reset_password ON users (must_reset_password);

COMMENT ON COLUMN users.must_reset_password IS 'Set to TRUE for new users who must reset password on first login';

