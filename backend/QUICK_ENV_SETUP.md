# Quick .env Setup

## The Problem
Your backend is missing a `.env` file, which contains required configuration like JWT secrets and database credentials. This is causing the 500 error on login.

## Quick Fix

### Option 1: Automated Setup (Recommended)
```bash
cd backend
node create_env.js
```
Follow the prompts to create your `.env` file.

### Option 2: Manual Setup

1. Create a file named `.env` in the `backend` directory

2. Copy this template and fill in your values:

```env
# Database Configuration
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_password_here
POSTGRES_DATABASE=ticketing_system

# JWT Secrets (REQUIRED - use the generated ones below)
JWT_SECRET=fc3efb91614523f442f80ccb086c4a584c44ae895641c835641434245f5720a3
REFRESH_SECRET=1c38e665b8b63b46cb6aa54fd0fac8537a0b987f3a667a768244ec53b2f76f42

# Server Configuration
PORT=4000
NODE_ENV=development

# Email Configuration (optional - for password reset)
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Frontend URL
FRONTEND_URL=http://localhost:5173
```

3. **IMPORTANT**: Replace `your_password_here` with your actual PostgreSQL password

4. Save the file

5. **Restart your backend server**:
   ```bash
   # Stop the current server (Ctrl+C)
   # Then restart:
   npm start
   ```

## Verify It Works

After creating `.env` and restarting:

1. Check backend console - you should see:
   ```
   ✅ Connected to PostgreSQL database
   🚀 Server running at: http://localhost:4000
   ```

2. Try logging in again - it should work!

## Security Note

- **Never commit `.env` to git** (it should be in `.gitignore`)
- **Change JWT secrets in production**
- **Use strong passwords for database**

