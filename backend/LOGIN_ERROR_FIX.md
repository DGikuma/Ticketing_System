# Login Error Fix

## Issue
Login endpoint was returning 500 Internal Server Error.

## Root Causes Found

### 1. Missing `expires_at` Field in refresh_tokens INSERT
- **Problem**: The `refresh_tokens` table requires `expires_at TIMESTAMP NOT NULL`, but the INSERT statement was only providing `user_id` and `token`
- **Error**: PostgreSQL constraint violation
- **Fix**: Added `expires_at` calculation and included it in the INSERT statement

### 2. Missing JWT Secret Validation
- **Problem**: If `JWT_SECRET` or `REFRESH_SECRET` are not set, jwt.sign() would fail
- **Fix**: Added validation check before signing tokens

### 3. NULL Status Handling
- **Problem**: Existing users might have NULL status field (created before status was added)
- **Fix**: Added default status assignment if NULL

## Changes Made

### File: `backend/src/routes/authRoutes.ts`

1. **Added expires_at to refresh_tokens INSERT**:
   ```javascript
   const expiresAt = new Date();
   expiresAt.setDate(expiresAt.getDate() + 7);
   
   await db.query(
     "INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)",
     [user.id, refreshToken, expiresAt]
   );
   ```

2. **Added JWT secret validation**:
   ```javascript
   if (!process.env.JWT_SECRET || !process.env.REFRESH_SECRET) {
     return res.status(500).json({ error: "Server configuration error" });
   }
   ```

3. **Added NULL status handling**:
   ```javascript
   if (!user.status) {
     user.status = "active";
   }
   ```

4. **Improved error logging**:
   - Added detailed error information for debugging
   - Shows error details in development mode

## Environment Variables Required

Make sure your `.env` file has:
```env
JWT_SECRET=your-secret-key-here-min-32-chars
REFRESH_SECRET=your-refresh-secret-key-here-min-32-chars
```

## Testing

After applying the fix:
1. Restart your backend server
2. Try logging in with valid credentials
3. Check server logs for any remaining errors

## Verification

The login should now:
- ✅ Successfully insert refresh tokens with expiration
- ✅ Handle users with NULL status
- ✅ Provide clear error messages if JWT secrets are missing
- ✅ Return proper error responses

