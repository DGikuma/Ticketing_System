# Debug Login 500 Error

## Steps to Debug

1. **Check Backend Console Logs**
   - Look at your backend terminal/console
   - You should see error messages starting with "❌ Server error during login:"
   - The error details will show what's failing

2. **Common Issues:**

   ### Issue 1: Missing Environment Variables
   ```bash
   # Check if these are set in your .env file:
   JWT_SECRET=your-secret-key-here
   REFRESH_SECRET=your-refresh-secret-here
   ```

   ### Issue 2: Database Connection
   - Make sure PostgreSQL is running
   - Verify database connection in backend logs

   ### Issue 3: User Status Field
   - If users were created before status field was added, they might have NULL status
   - The fix should handle this, but verify

3. **Test Direct API Call:**
   ```bash
   curl -X POST http://localhost:4000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@test.com","password":"password123"}'
   ```

4. **Check Browser Network Tab:**
   - Open browser DevTools → Network tab
   - Try login again
   - Click on the failed request
   - Check the Response tab for error details

## Quick Fixes

If you see specific errors, here are fixes:

### "JWT_SECRET is not defined"
- Add to `.env`: `JWT_SECRET=your-secret-min-32-chars`
- Add to `.env`: `REFRESH_SECRET=your-refresh-secret-min-32-chars`
- Restart backend server

### "column users.status does not exist"
- Run migration: `psql -U postgres -d ticketing_system -f migration_add_missing_fields.sql`

### "relation refresh_tokens does not exist"
- Run schema: `psql -U postgres -d ticketing_system -f Schema.sql`

