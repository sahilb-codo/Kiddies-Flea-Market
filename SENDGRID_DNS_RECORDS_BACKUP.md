# SendGrid DNS Records - Quick Setup Guide

## Domain Records (Root Level)
Keep these existing records:
- **TXT**: `replit-verify=68b45648-5697-4bf0-8881-a26293171a4`
- **MX**: `0` → `webhost.dynadot.com`
- **TXT**: `v=spf1 mx include:webhost-mail-out.dynadot.com include:spfm`
- **TXT**: `v=DMARC1; p=quarantine; rua=mailto:sofie@kiddiesfleamarket.ch`
- **TXT**: `v=BIMI1; l=https://kiddiesfleamarket.ch/public-objects/logo.svg`
- **TXT**: `v=spf1 include:sendgrid.net include:dynadot.com ~all`

## Subdomain Records (SendGrid Authentication)
Add these exact records:

### CNAME Records:
1. **Subdomain**: `url1642`
   - **Record Type**: CNAME
   - **IP Address/Destination**: `sendgrid.net`

2. **Subdomain**: `s4159911`
   - **Record Type**: CNAME
   - **IP Address/Destination**: `sendgrid.net`

3. **Subdomain**: `em674`
   - **Record Type**: CNAME
   - **IP Address/Destination**: `u54159911.wl162.sendgrid.net`

4. **Subdomain**: `s1._domainkey`
   - **Record Type**: CNAME
   - **IP Address/Destination**: `s1.domainkey.u54159911.wl162.sendgrid.net`

5. **Subdomain**: `s2._domainkey`
   - **Record Type**: CNAME
   - **IP Address/Destination**: `s2.domainkey.u54159911.wl162.sendgrid.net`

### TXT Records:
6. **Subdomain**: `_dmarc`
   - **Record Type**: TXT
   - **IP Address/Destination**: `v=DMARC1; p=quarantine; rua=mailto:sofie@kiddiesfleamarket.ch`

### Other Subdomains (Keep if they exist):
- **www** → CNAME → `kiddiesfleamarket.ch`
- **default._domainkey** → CNAME → `clients._domainkey.webhost.dynadot.com`
- **default._bimi** → TXT → `v=BIMI1; l=https://kiddiesfleamarket.ch/public-objects/logo.svg`

## Quick Steps:
1. Login to Dynadot
2. Go to DNS Settings for kiddiesfleamarket.ch
3. Add each subdomain record above
4. Save settings
5. Go to SendGrid → Click "Verify"

## Expected Result:
- SendGrid domain authentication completes
- "via SendGrid" removed from emails
- Professional email delivery

## DNS Propagation Time:
- **Wait 15-30 minutes** before verifying in SendGrid
- DNS changes can take up to 24 hours to fully propagate globally
- Most DNS changes are visible within 15-30 minutes

## If Verification Fails:
1. **Wait longer** - try again in 30 minutes
2. **Check record accuracy** - ensure all values match exactly
3. **Use DNS checker tools** to verify records are live:
   - whatsmydns.net
   - dnschecker.org
4. **Try verification again** - sometimes takes multiple attempts

## Troubleshooting SendGrid Verification:
- **"DNS record not found"**: Wait longer, records still propagating
- **"Invalid CNAME"**: Double-check the destination values
- **Partial success**: Some records verified, others still propagating