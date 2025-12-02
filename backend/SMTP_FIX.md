# SMTP Port Fix Guide

## Current Issue
Your SMTP connection is timing out on port **456**, which is not a standard SMTP port.

**Error:** `connect ETIMEDOUT 208.98.34.66:456`

## Standard SMTP Ports
- **Port 587** - SMTP with STARTTLS (Recommended, most secure)
- **Port 465** - SMTP over SSL (Secure)
- **Port 25** - Traditional SMTP (Often blocked by ISPs)

## Site4Now SMTP Configuration

Based on your logs showing `mail5016.site4now.net`, update your `backend/.env` file with one of these configurations:

### Option 1: Port 587 with TLS (Recommended)
```env
EMAIL_HOST=mail5016.site4now.net
EMAIL_PORT=587
EMAIL_USER=your-email@birdviewinsurance.com
EMAIL_PASSWORD=your-password
EMAIL_FROM="Support" <your-email@birdviewinsurance.com>
```

### Option 2: Port 465 with SSL
```env
EMAIL_HOST=mail5016.site4now.net
EMAIL_PORT=465
EMAIL_USER=your-email@birdviewinsurance.com
EMAIL_PASSWORD=your-password
EMAIL_FROM="Support" <your-email@birdviewinsurance.com>
```

## Steps to Fix

1. **Open `backend/.env` file**

2. **Find these lines:**
   ```
   EMAIL_HOST=mail5016.site4now.net
   EMAIL_PORT=456
   ```

3. **Change `EMAIL_PORT` to either:**
   - `587` (for TLS/STARTTLS)
   - `465` (for SSL)

4. **Save the file**

5. **Restart your backend server:**
   ```bash
   npm run dev
   ```

6. **Test by creating a new user** - you should see:
   ```
   ✅ SMTP ready to send emails
   ✅ Welcome email sent to user@example.com
   ```

## If Email Still Fails

If emails still fail after changing the port, you can:

1. **Use the Resend Welcome Email endpoint:**
   ```
   POST /api/admin/users/:id/resend-welcome
   ```
   This will return a `resetUrl` in the response that you can manually share with the user.

2. **Check your Site4Now email account settings:**
   - Verify your email password is correct
   - Check if SMTP authentication is enabled
   - Contact Site4Now support for the correct SMTP port

## Testing Email Configuration

After updating, you should see in your server logs:
```
✅ .env loaded successfully
EMAIL_HOST = mail5016.site4now.net
EMAIL_PORT = 587
EMAIL_USER = your-email@birdviewinsurance.com
EMAIL_PASSWORD = ✅ Present
✅ SMTP ready to send emails
```

If you see warnings instead, double-check your `.env` file configuration.

