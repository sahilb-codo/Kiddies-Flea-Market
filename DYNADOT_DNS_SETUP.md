# Dynadot DNS Setup Guide for SendGrid Authentication

## Issue: CNAME and A Record Conflict in Dynadot

The error "Cannot set CNAME Record and A Record together" means you need to remove existing A records before adding CNAME records for the same subdomain.

## Dynadot DNS Field Names
Dynadot typically uses these field names:
- **Host/Name/Subdomain** = The "HOST" from SendGrid
- **Target/Data/Content/Points To** = The "VALUE" from SendGrid

## Step-by-Step for Dynadot DNS

### 1. Login to Dynadot
- Go to dynadot.com
- Login to your account

### 2. Navigate to DNS Management
- My Domains → Manage Domains
- Select `kiddiesfleamarket.ch`
- Action → DNS Settings

### 3. Look for These Field Names
The "Value" field might be called:
- **Target**
- **Points To**
- **Data**
- **Content**
- **Destination**

### 4. Add SendGrid DNS Records
**Important**: For CNAME records, use the "IP Address / Destination" field for the target value.

**Step 1: Add CNAME Records**
Click "Add Record" for each CNAME record from SendGrid:

**Record 1:**
- Type: CNAME
- Host/Name: `u63927.kiddiesfleamarket.ch`
- Target/Data: `sendgrid.net`

**Record 2:**
- Type: CNAME  
- Host/Name: `s4118911.kiddiesfleamarket.ch`
- Target/Data: `sendgrid.net`

**Record 3:**
- Type: CNAME
- Host/Name: `em1584.kiddiesfleamarket.ch` 
- Target/Data: `u4118911.wl162.sendgrid.net`

**Record 4:**
- Type: CNAME
- Host/Name: `s1._domainkey.kiddiesfleamarket.ch`
- Target/Data: `s1.domainkey.u4118911.wl162.sendgrid.net`

**Record 5:**
- Type: CNAME
- Host/Name: `s2._domainkey.kiddiesfleamarket.ch`
- Target/Data: `s2.domainkey.u4118911.wl162.sendgrid.net`

### 5. TXT Record (DMARC)
- Type: TXT
- Host/Name: `_dmarc.kiddiesfleamarket.ch`
- Target/Data: `v=DMARC1; p=quarantine; rua=mailto:sofie@kiddiesfleamarket.ch`

## If You See Fewer Records in SendGrid

If you navigated away and now see fewer DNS records, here's how to get back to the full list:

### Method 1: Restart Domain Authentication
1. **SendGrid Dashboard** → **Settings** → **Sender Authentication**
2. **Click "Authenticate Your Domain"** again
3. **Select "Dynadot"** as DNS host
4. **Select "Yes"** for branding links
5. **Click "Next"** to see all 6 DNS records again

### Method 2: Check Current Status
1. **Settings** → **Sender Authentication** 
2. **Look for your domain** `kiddiesfleamarket.ch`
3. **Click "View Instructions"** if partially set up
4. This will show which records still need to be added

## DNS Record Conflicts in Dynadot

### CNAME and MX Record Conflict
If you see "Cannot set CNAME Record and MX Record together", this is because:
- MX records (for email) and CNAME records cannot exist on the same domain level
- Your subdomain records are correct - the issue is with root domain conflicts

### Solution: Keep Everything in Subdomain Records
**The good news**: All your SendGrid records are correctly set up in the **Subdomain Records** section! 

**Keep these Domain Records:**
- TXT: `replit-verify=...` ✅
- MX: `webhost.dynadot.com` ✅ (needed for email)

**Your Subdomain Records are perfect:**
- All SendGrid CNAME and TXT records are correctly configured

### Next Step: Verify in SendGrid
1. **Save your current DNS settings** (ignore the error - it's about root domain)
2. **Go back to SendGrid**
3. **Click "Verify"** - it should work because subdomain records are correct
4. **Wait 10-15 minutes** for DNS propagation if verification fails initially

## Alternative: Contact Dynadot Support
If you can't find the "Value/Target" field:
1. Contact Dynadot support chat/email
2. Ask them to add the SendGrid DNS records for domain authentication
3. Provide them the exact records from SendGrid

## Verification
After adding records:
1. Wait 10-15 minutes for DNS propagation
2. Go back to SendGrid
3. Click "Verify" to confirm the setup

This will dramatically improve your email deliverability by removing "via SendGrid" from emails.