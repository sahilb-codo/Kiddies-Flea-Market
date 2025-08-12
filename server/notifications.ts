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

  try {
    const result = await mailService.send({
      to,
      from: {
        email: process.env.NOTIFICATION_FROM_EMAIL || 'support@kiddiesfleamarket.ch',
        name: 'Kiddies Flea Market'
      },
      subject,
      text,
      html,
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
    
    const htmlContent = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #7BA5A3; padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 24px;">Kiddies Flea Market</h1>
        </div>
        
        <div style="padding: 30px; background: #f8f7f4;">
          <h2 style="color: #2d2d2d; margin-bottom: 20px;">You have a new message!</h2>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #7BA5A3;">
            <p style="margin: 0 0 10px 0; color: #666;"><strong>From:</strong> ${data.senderName}</p>
            <p style="margin: 0 0 10px 0; color: #666;"><strong>About:</strong> ${data.itemTitle}</p>
            <p style="margin: 0; color: #2d2d2d; font-style: italic;">"${data.messagePreview}"</p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.REPLIT_DOMAINS ? `https://${process.env.REPLIT_DOMAINS.split(',')[0]}` : 'http://localhost:5000'}/messages/${data.conversationId}" 
               style="background: #7BA5A3; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
              Reply to Message
            </a>
          </div>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 14px;">
            <p>You're receiving this because you have email notifications enabled. You can change your notification preferences in your profile settings.</p>
          </div>
        </div>
      </div>
    `;

    const textContent = `
      New message on Kiddies Flea Market
      
      From: ${data.senderName}
      About: ${data.itemTitle}
      Message: "${data.messagePreview}"
      
      Reply at: ${process.env.REPLIT_DOMAINS ? `https://${process.env.REPLIT_DOMAINS.split(',')[0]}` : 'http://localhost:5000'}/messages/${data.conversationId}
      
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