# Check Your .env File

## SMTP Configuration Lines to Check

Look for these lines in your `backend/.env` file:

```env
EMAIL_HOST=mail5016.site4now.net
EMAIL_PORT=587          # ← Should be 587 or 465, NOT 456
EMAIL_USER=your-email@birdviewinsurance.com
EMAIL_PASSWORD=your-password
EMAIL_FROM="Support" <your-email@birdviewinsurance.com>
FRONTEND_URL=http://localhost:5173
```

## Common Issues

### Issue 1: Port is 456
```env
EMAIL_PORT=456  # ❌ WRONG - This will timeout
```
**Fix:** Change to:
```env
EMAIL_PORT=587  # ✅ Correct (TLS)
# OR
EMAIL_PORT=465  # ✅ Alternative (SSL)
```

### Issue 2: Missing EMAIL_PASSWORD
```env
EMAIL_PASSWORD=  # ❌ Empty password
```
**Fix:** Add your actual email password

### Issue 3: Wrong EMAIL_HOST
```env
EMAIL_HOST=mail5016.site4now.net:456  # ❌ Port in hostname
```
**Fix:** Remove port from hostname:
```env
EMAIL_HOST=mail5016.site4now.net  # ✅ Correct
EMAIL_PORT=587                    # Port goes here
```

## Quick Fix Checklist

1. ✅ `EMAIL_PORT` should be `587` or `465` (NOT `456`)
2. ✅ `EMAIL_HOST` should NOT include port number
3. ✅ `EMAIL_PASSWORD` should be set (not empty)
4. ✅ `EMAIL_USER` should match your email address
5. ✅ Save the file after making changes
6. ✅ Restart backend server: `npm run dev`

## After Fixing

When you restart, you should see in logs:
```
EMAIL_HOST = mail5016.site4now.net
EMAIL_PORT = 587
EMAIL_USER = your-email@birdviewinsurance.com
EMAIL_PASSWORD = ✅ Present
📧 SMTP Config: mail5016.site4now.net:587 (TLS)
✅ SMTP ready to send emails
```

If you still see timeouts, try port 465 instead:
```env
EMAIL_PORT=465
```

