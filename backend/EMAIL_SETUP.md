# Email Configuration Guide

## Problem: SMTP Connection Failed

If you're seeing `❌ SMTP Connection Failed: Error: connect ECONNREFUSED ::1:587`, it means the email configuration is missing or incorrect.

## Solution: Configure Email in `.env`

Add one of the following configurations to your `backend/.env` file:

### Option 1: Gmail (Recommended for Development)

```env
# Email Configuration - Gmail
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM="Support" <your-email@gmail.com>
```

**Note:** For Gmail, you need to:
1. Enable 2-Factor Authentication
2. Generate an "App Password" (not your regular password)
3. Use the app password in `EMAIL_PASS`

### Option 2: Custom SMTP Server

```env
# Email Configuration - Custom SMTP
EMAIL_HOST=smtp.yourdomain.com
EMAIL_PORT=587
EMAIL_USER=your-email@yourdomain.com
EMAIL_PASS=your-password
EMAIL_FROM="Support" <your-email@yourdomain.com>
```

### Option 3: Disable Email (Development Only)

If you don't need email functionality, you can leave email unconfigured. The system will:
- Log warnings instead of sending emails
- Still allow password reset tokens to be created (but emails won't be sent)
- Not crash on email operations

## Common SMTP Providers

### Gmail
```env
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

### Outlook/Hotmail
```env
EMAIL_SERVICE=outlook
EMAIL_USER=your-email@outlook.com
EMAIL_PASS=your-password
```

### Custom Server (e.g., Site4Now)
```env
EMAIL_HOST=mail5016.site4now.net
EMAIL_PORT=587
EMAIL_USER=ict@birdviewinsurance.com
EMAIL_PASS=your-password
EMAIL_FROM="Support" <ict@birdviewinsurance.com>
```

**⚠️ IMPORTANT:** If you're using port **456**, change it to **587** (TLS) or **465** (SSL). Port 456 is not a standard SMTP port and will cause connection timeouts.

## Testing Email Configuration

After configuring email, restart your backend server. You should see:

```
✅ .env loaded successfully
EMAIL_HOST = smtp.gmail.com
EMAIL_USER = your-email@gmail.com
EMAIL_PASSWORD = ✅ Present
✅ SMTP ready to send emails
```

If you see warnings instead, check your `.env` file configuration.

## Troubleshooting

### Error: `connect ECONNREFUSED ::1:587`
- **Cause:** No email configuration found, trying to connect to localhost
- **Fix:** Add email configuration to `.env` or use Option 3 above

### Error: `Invalid login`
- **Cause:** Wrong username/password
- **Fix:** Double-check `EMAIL_USER` and `EMAIL_PASS` in `.env`

### Error: `Connection timeout`
- **Cause:** Firewall blocking SMTP port
- **Fix:** Check firewall settings or use port 465 with `secure: true`

### Gmail: "Less secure app access"
- **Cause:** Gmail requires App Passwords for third-party apps
- **Fix:** Generate an App Password in Google Account settings

## Environment Variables Reference

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `EMAIL_SERVICE` | No* | Email service name | `gmail`, `outlook` |
| `EMAIL_HOST` | No* | SMTP server hostname | `smtp.gmail.com` |
| `EMAIL_PORT` | No | SMTP port (default: 587) | `587`, `465` |
| `EMAIL_USER` | Yes | Email username | `user@example.com` |
| `EMAIL_PASS` | Yes | Email password/app password | `your-password` |
| `EMAIL_PASSWORD` | Yes | Alternative to EMAIL_PASS | `your-password` |
| `EMAIL_FROM` | No | From address | `"Support" <user@example.com>` |

*Either `EMAIL_SERVICE` OR `EMAIL_HOST` must be set

## Quick Setup Script

Run this to add email configuration to your `.env`:

```bash
cd backend
node create_env.js
```

Follow the prompts to configure email settings.

