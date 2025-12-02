# Fix PostgreSQL Password Error

## Error
```
❌ Failed to connect to PostgreSQL: SASL: SCRAM-SERVER-FIRST-MESSAGE: client password must be a string
```

## Problem
The `POSTGRES_PASSWORD` in your `.env` file is empty or not set.

## Solution

### Step 1: Find Your PostgreSQL Password

If you don't know your PostgreSQL password, try one of these:

**Option A: Check if PostgreSQL uses no password (default Windows install)**
- Some PostgreSQL installations on Windows don't require a password for the `postgres` user
- Try leaving it empty or using an empty string

**Option B: Reset PostgreSQL Password**
1. Open Command Prompt as Administrator
2. Navigate to PostgreSQL bin directory (usually `C:\Program Files\PostgreSQL\15\bin` or similar)
3. Run:
   ```cmd
   psql -U postgres
   ```
4. If that doesn't work, try:
   ```cmd
   psql -U postgres -d postgres
   ```
5. Once connected, change password:
   ```sql
   ALTER USER postgres WITH PASSWORD 'your_new_password';
   ```

**Option C: Check PostgreSQL Configuration**
- Look for `pg_hba.conf` file (usually in `C:\Program Files\PostgreSQL\15\data\`)
- Check authentication method

### Step 2: Update .env File

Open `backend/.env` and update the password:

```env
POSTGRES_PASSWORD=your_actual_password_here
```

**If your PostgreSQL doesn't require a password**, you can try:
```env
POSTGRES_PASSWORD=
```

But the better approach is to set a password for security.

### Step 3: Test Connection

After updating `.env`, restart your backend server:

```bash
cd backend
npm start
```

You should see:
```
✅ Connected to PostgreSQL database
```

### Step 4: If Still Having Issues

Try connecting manually to verify credentials:

```bash
psql -U postgres -h localhost -d ticketing_system
```

If this works, use the same password in your `.env` file.

## Common PostgreSQL Passwords (Default Installations)

- Empty password (try leaving `POSTGRES_PASSWORD=` empty)
- `postgres`
- `admin`
- `root`
- The password you set during PostgreSQL installation

## Still Stuck?

1. Check PostgreSQL is running:
   ```bash
   # Windows
   Get-Service postgresql*
   
   # Or check Task Manager for postgres.exe
   ```

2. Verify PostgreSQL is listening on port 5432:
   ```bash
   netstat -ano | findstr :5432
   ```

3. Check PostgreSQL logs for authentication errors:
   - Usually in `C:\Program Files\PostgreSQL\15\data\log\`

