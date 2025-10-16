import { MailService } from '@sendgrid/mail';
import { storage } from "./storage";

const mailService = new MailService();
if (process.env.SENDGRID_API_KEY) {
  mailService.setApiKey(process.env.SENDGRID_API_KEY);
}

// Send notification email directly
async function sendNotificationEmail(to: string, subject: string, text: string, html: string): Promise<boolean> {
  if (!process.env.SENDGRID_API_KEY) {
    console.log("❌ SendGrid not configured - email notification skipped");
    return false;
  }

  console.log(`📧 Attempting to send email to: ${to}`);
  console.log(`📧 Subject: ${subject}`);
  console.log(`📧 From: ${process.env.NOTIFICATION_FROM_EMAIL || 'support@kiddiesfleamarket.ch'}`);

  // Get the correct app URL for unsubscribe links
  const getAppUrl = () => {
    if (process.env.NODE_ENV === 'production' || process.env.PRODUCTION_DOMAIN) {
      return 'https://kiddiesfleamarket.ch';
    }
    if (process.env.REPLIT_DOMAINS) {
      const domains = process.env.REPLIT_DOMAINS.split(',');
      const mainDomain = domains.find(d => !d.includes('url')) || domains[0];
      return `https://${mainDomain}`;
    }
    return 'http://localhost:5000';
  };

  const appUrl = getAppUrl();

  try {
    const result = await mailService.send({
      to,
      from: {
        email: process.env.NOTIFICATION_FROM_EMAIL || 'support@kiddiesfleamarket.ch',
        name: 'Kiddies Flea Market'
      },
      replyTo: {
        email: 'support@kiddiesfleamarket.ch',
        name: 'Kiddies Flea Market Support'
      },
      subject,
      text,
      html,
      // Improved deliverability headers
      headers: {
        'X-Priority': '3',
        'X-MSMail-Priority': 'Normal',
        'Importance': 'Normal',
        'List-Unsubscribe': `<${appUrl}/profile/settings>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
        'X-Entity-ID': 'kiddiesfleamarket.ch',
        'X-Mailer': 'Kiddies Flea Market v1.0'
      },
      // Custom categories for tracking
      categories: ['message-notification', 'transactional']
    });
    console.log(`✅ SendGrid API response:`, result[0]?.statusCode);
    return true;
  } catch (error: any) {
    console.error('❌ Failed to send notification email:', error);
    if (error.response) {
      console.error('SendGrid error details:', error.response.body);
    }
    return false;
  }
}

interface MessageNotificationData {
  recipientId: string;
  senderName: string;
  itemTitle: string;
  messagePreview: string;
  conversationId: number;
}

// Send email notification for new message
export async function sendMessageEmailNotification(data: MessageNotificationData) {
  console.log(`📧📧📧 EMAIL NOTIFICATION - Processing for recipient: ${data.recipientId} 📧📧📧`);
  try {
    const recipient = await storage.getUser(data.recipientId);
    
    console.log(`📧 Email notification check for user ${data.recipientId}:`);
    console.log(`📧 - User exists: ${!!recipient}`);
    console.log(`📧 - Has email: ${!!recipient?.email} (${recipient?.email})`);
    console.log(`📧 - Email notifications enabled: ${recipient?.emailNotifications}`);
    
    if (!recipient || !recipient.email || !recipient.emailNotifications) {
      console.log(`📧 Email notification SKIPPED for ${data.recipientId}:`);
      console.log(`📧 - Recipient exists: ${!!recipient}`);
      console.log(`📧 - Has email: ${!!recipient?.email}`);
      console.log(`📧 - Email notifications enabled: ${recipient?.emailNotifications}`);
      return; // User doesn't want email notifications or no email
    }

    const subject = `New message about "${data.itemTitle}" - Kiddies Flea Market`;
    
    // Get the correct app URL (production domain or dev domain)
    const getAppUrl = () => {
      // Production domain
      if (process.env.NODE_ENV === 'production' || process.env.PRODUCTION_DOMAIN) {
        return 'https://kiddiesfleamarket.ch';
      }
      // Dev environment - use first Replit domain
      if (process.env.REPLIT_DOMAINS) {
        const domains = process.env.REPLIT_DOMAINS.split(',');
        // Find the main domain (not url1642 subdomain)
        const mainDomain = domains.find(d => !d.includes('url')) || domains[0];
        return `https://${mainDomain}`;
      }
      return 'http://localhost:5000';
    };

    const appUrl = getAppUrl();

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Message - Kiddies Flea Market</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f8f7f4; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
        <table role="presentation" style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 20px 0; text-align: center;">
              <table role="presentation" style="max-width: 600px; margin: 0 auto; background: white; border-collapse: collapse; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                <!-- Header -->
                <tr>
                  <td style="background: #7BA5A3; padding: 15px 20px; text-align: center;">
                    <div style="display: inline-flex; align-items: center; justify-content: center; gap: 12px;">
                      <img src="${appUrl}/logo.png" 
                           alt="Kiddies Flea Market Logo" 
                           style="width: 48px; height: 48px; vertical-align: middle;">
                      <div style="text-align: left;">
                        <h1 style="color: white; margin: 0; font-size: 18px; font-weight: 600; line-height: 1.2;">Kiddies Flea Market</h1>
                        <p style="color: #e8f5f4; margin: 0; font-size: 14px; line-height: 1.2;">Swiss Kids Items Marketplace</p>
                      </div>
                    </div>
                  </td>
                </tr>
                
                <!-- Content -->
                <tr>
                  <td style="padding: 40px 30px;">
                    <h2 style="color: #2d2d2d; margin: 0 0 25px 0; font-size: 24px; font-weight: 600;">New Message Received</h2>
                    
                    <div style="background: #f9f9f9; padding: 25px; border-radius: 8px; margin-bottom: 30px; border-left: 4px solid #7BA5A3;">
                      <p style="margin: 0 0 15px 0; color: #555; font-size: 16px;"><strong style="color: #2d2d2d;">From:</strong> ${data.senderName}</p>
                      <p style="margin: 0 0 15px 0; color: #555; font-size: 16px;"><strong style="color: #2d2d2d;">About:</strong> ${data.itemTitle}</p>
                      <p style="margin: 0; color: #2d2d2d; font-size: 16px; font-style: italic; line-height: 1.4;">"${data.messagePreview}"</p>
                    </div>
                    
                    <div style="text-align: center; margin: 35px 0;">
                      <a href="${appUrl}/messages/${data.conversationId}" 
                         style="background: #7BA5A3; color: white; padding: 15px 35px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold; font-size: 16px;">
                        Reply to Message
                      </a>
                    </div>
                  </td>
                </tr>
                
                <!-- Footer -->
                <tr>
                  <td style="background: #f8f7f4; padding: 30px; border-top: 1px solid #e5e5e5; text-align: center;">
                    <p style="margin: 0 0 15px 0; color: #666; font-size: 14px; line-height: 1.4;">
                      You're receiving this because you have email notifications enabled for new messages.
                    </p>
                    <p style="margin: 0 0 20px 0; color: #666; font-size: 14px;">
                      <a href="${appUrl}/profile/settings" 
                         style="color: #7BA5A3; text-decoration: underline;">Change notification preferences</a> | 
                      <a href="${appUrl}/profile/settings" 
                         style="color: #7BA5A3; text-decoration: underline;">Unsubscribe</a>
                    </p>
                    <p style="margin: 0; color: #999; font-size: 12px; line-height: 1.4;">
                      Kiddies Flea Market<br>
                      Swiss Kids Items Marketplace<br>
                      Thalwil, Switzerland
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    const textContent = `
      New message on Kiddies Flea Market
      
      From: ${data.senderName}
      About: ${data.itemTitle}
      Message: "${data.messagePreview}"
      
      Reply at: ${appUrl}/messages/${data.conversationId}
      
      You can change your notification preferences in your profile settings.
    `;

    const emailSent = await sendNotificationEmail(recipient.email, subject, textContent, htmlContent);

    if (emailSent) {
      console.log(`✅ Email notification sent successfully to ${recipient.email} for new message`);
    } else {
      console.log(`❌ Failed to send email notification to ${recipient.email}`);
    }
  } catch (error) {
    console.error("Failed to send email notification:", error);
  }
}

// Send SMS notification for new message (requires Twilio setup)
export async function sendMessageSMSNotification(data: MessageNotificationData) {
  try {
    const recipient = await storage.getUser(data.recipientId);
    
    if (!recipient || !recipient.phone || !recipient.smsNotifications) {
      return; // User doesn't want SMS notifications or no phone
    }

    // Check if Twilio credentials are available
    if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN || !process.env.TWILIO_PHONE_NUMBER) {
      console.log("Twilio not configured - SMS notification skipped");
      return;
    }

    // SMS content (keep it short due to character limits)
    const message = `New message from ${data.senderName} about "${data.itemTitle}": "${data.messagePreview.substring(0, 80)}${data.messagePreview.length > 80 ? '...' : ''}" - Reply at kiddiesfleamarket.ch`;

    // Here you would integrate with Twilio SDK
    // For now, we'll log what would be sent
    console.log(`SMS would be sent to ${recipient.phone}: ${message}`);
    
    // TODO: Implement actual Twilio SMS sending
    // const client = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    // await client.messages.create({
    //   body: message,
    //   from: process.env.TWILIO_PHONE_NUMBER,
    //   to: recipient.phone
    // });

  } catch (error) {
    console.error("Failed to send SMS notification:", error);
  }
}

// Main function to send all enabled notifications
export async function sendMessageNotifications(data: MessageNotificationData) {
  console.log(`🔔🔔🔔 NOTIFICATIONS - sendMessageNotifications called 🔔🔔🔔`);
  console.log(`🔔 Data:`, data);
  
  try {
    // Send notifications in parallel
    await Promise.all([
      sendMessageEmailNotification(data),
      sendMessageSMSNotification(data)
    ]);
    console.log(`✅ NOTIFICATIONS - All notifications processed for recipient: ${data.recipientId}`);
  } catch (error) {
    console.error(`❌ NOTIFICATIONS - Error processing notifications:`, error);
  }
}