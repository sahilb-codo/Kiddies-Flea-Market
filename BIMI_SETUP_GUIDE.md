# BIMI Setup Guide for Kiddies Flea Market

## What is BIMI?
Brand Indicators for Message Identification (BIMI) is the email industry standard for displaying company logos in email clients like Gmail, Yahoo, and Fastmail.

## Requirements
1. ✅ Domain email configured (`sofie@kiddiesfleamarket.ch`)
2. ✅ DMARC policy in place
3. 🔄 SVG logo file hosted publicly
4. 🔄 BIMI DNS record

## Step 1: Prepare Your Logo
Your logo needs to be in SVG format and hosted publicly. I'll help you convert and host it.

**Logo Requirements:**
- SVG format (scalable vector graphics)
- Maximum 32KB file size
- Square aspect ratio (1:1) recommended
- Clean, simple design for small display

## Step 2: DNS Records to Add in Dynadot
**Important**: Add these records to your **main domain** (kiddiesfleamarket.ch) DNS settings, NOT the subdomain.

### DMARC Record (Required for BIMI)
- **Record Type**: TXT
- **Host/Name/Subdomain**: `_dmarc`
- **Value/Content**: `v=DMARC1; p=quarantine; rua=mailto:sofie@kiddiesfleamarket.ch`

### BIMI Record
- **Record Type**: TXT
- **Host/Name/Subdomain**: `default._bimi`
- **Value/Content**: `v=BIMI1; l=https://kiddiesfleamarket.ch/public-objects/logo.svg`

### SPF Record (Email Authentication)
- **Record Type**: TXT
- **Host/Name/Subdomain**: `@` (or leave blank for root domain)
- **Value/Content**: `v=spf1 include:sendgrid.net include:dynadot.com ~all`

### NoReply Email Setup
To use `noreply@kiddiesfleamarket.ch` for message notifications, add this to your Dynadot email settings:
- Create email alias: `noreply@kiddiesfleamarket.ch`  
- Forward to: your main account or set as non-deliverable

## Common DNS Interface Names:
- **"Name" field might be called**: Host, Subdomain, Record Name, or Hostname
- **"Value" field might be called**: Content, Data, or Target

### DKIM Record (Get from SendGrid)
1. Go to SendGrid → Settings → Sender Authentication
2. Click "Authenticate Your Domain"
3. Follow instructions to get DKIM records
4. Add the provided CNAME records to Dynadot

## Important Note About VMC/CMC
⚠️ **For full BIMI support in Gmail**: You'll eventually need a Verified Mark Certificate (VMC) or Common Mark Certificate (CMC). This requires:
- Registered trademark for your logo
- Certificate from authorized provider ($1000-3000/year)

**For now**: The basic BIMI setup will work with some email providers and prepare your domain for future VMC implementation.

## Timeline
- DNS changes: 24-48 hours to propagate
- BIMI recognition: 1-2 weeks after setup
- Logo display: Gradual rollout by email providers

## Verification
After setup, you can test BIMI compliance at:
- https://bimigroup.org/bimi-generator/
- Google Postmaster Tools

## Status Update (January 2025)
✅ Logo uploaded and accessible at https://kiddiesfleamarket.ch/public-objects/logo.svg
✅ DNS records verified and working:
  - DMARC: ✅ v=DMARC1; p=quarantine; rua=mailto:sofie@kiddiesfleamarket.ch
  - BIMI: ✅ v=BIMI1; l=https://kiddiesfleamarket.ch/public-objects/logo.svg
✅ BIMI setup complete - awaiting email provider adoption (1-2 weeks)

## Email Deliverability Enhanced
✅ Professional email template with proper HTML structure
✅ Anti-spam headers and authentication
✅ Unsubscribe compliance (Gmail/Yahoo requirements)
✅ Company branding and contact information

## Next Critical Step: SendGrid Domain Authentication
🔄 **MOST IMPORTANT**: Complete SendGrid domain authentication to remove "via SendGrid" and dramatically improve deliverability.

**Instructions:**
1. Login to SendGrid Dashboard
2. Settings → Sender Authentication → Authenticate Your Domain
3. Enter: kiddiesfleamarket.ch
4. Add the provided CNAME records to Dynadot DNS
5. Verify the domain in SendGrid

This will provide the biggest deliverability improvement.