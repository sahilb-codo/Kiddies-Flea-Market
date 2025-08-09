# Company Email Setup Guide for Kiddies Flea Market

## Current Status
✅ Email notifications are working with personal Gmail address (`sofiemaltha@gmail.com`)
✅ Company email created and verified: `sofie@kiddiesfleamarket.ch`
✅ **DNS configured** - Email is now active and working
✅ **SendGrid verified** - Ready for production use
✅ **System fully updated** - All emails now use company address as sender

## Setting Up Company Email with Dynadot

### Step 1: Domain Email Hosting
1. Log into your Dynadot account
2. Navigate to "Email Hosting" or "Email Services"
3. Select your domain (`kiddiesfleamarket.ch`)
4. Purchase email hosting plan if not already active
5. Create your desired email address (e.g., `sofie@kiddiesfleamarket.ch`)

### Step 1.5: CRITICAL - Configure DNS for Email
**This step is required for email to work!**
1. In Dynadot, look for the banner message "Update your DNS to use your Email plan"
2. Click "Learn how to setup your Email using our DNS"
3. Follow the instructions to add MX records to your domain
4. Common MX records needed:
   - `mail.dynadot.com` with priority 10
   - May also need A records or CNAME records
5. Wait 24-48 hours for DNS propagation
6. Test by sending an email to your new address

### Step 2: SendGrid Domain Authentication
1. Log into SendGrid
2. Go to **Settings** → **Sender Authentication**
3. Click **"Authenticate Your Domain"**
4. Enter your domain: `kiddiesfleamarket.ch`
5. Follow DNS setup instructions:
   - Add CNAME records to your Dynadot DNS settings
   - Add any required SPF/DKIM records

### Step 3: Alternative - Single Sender Verification
If domain authentication seems complex, you can verify just one email:
1. In SendGrid, go to **Settings** → **Sender Authentication**
2. Click **"Single Sender Verification"**
3. Enter your company email (e.g., `hello@kiddiesfleamarket.ch`)
4. Check the email and click the verification link

### Step 4: Update Application
Once your company email is verified in SendGrid:

1. Set the environment variable in Replit:
   ```
   NOTIFICATION_FROM_EMAIL=hello@kiddiesfleamarket.ch
   ```

2. The system will automatically use this email for all notifications

## Benefits of Company Email
- More professional appearance
- Better email deliverability
- Consistent branding
- Compliance with email authentication standards

## Current Configuration
The system currently uses:
- **From Email**: `sofiemaltha@gmail.com` (personal Gmail - working)
- **Fallback**: Configured to switch to `NOTIFICATION_FROM_EMAIL` when set
- **SendGrid Integration**: Fully functional
- **Notification Types**: New message alerts with sender info and message preview

## Testing
After setup, test with:
```bash
curl -X POST http://localhost:5000/api/trigger-notification
```

The system will show the new sender email in the logs and send test notifications.