import { MailService } from '@sendgrid/mail';

if (!process.env.SENDGRID_API_KEY) {
  console.warn("SENDGRID_API_KEY environment variable not set - email functionality will be disabled");
}

const mailService = new MailService();
if (process.env.SENDGRID_API_KEY) {
  mailService.setApiKey(process.env.SENDGRID_API_KEY);
}

interface SupportEmailParams {
  category: string;
  subject: string;
  message: string;
  userEmail?: string;
  userId?: string;
}

export async function sendSupportEmail(params: SupportEmailParams): Promise<boolean> {
  if (!process.env.SENDGRID_API_KEY) {
    console.error('SendGrid API key not configured');
    return false;
  }

  try {
    // Email to owner (Sofie)
    const ownerEmailContent = `
Support Request Details:
========================

Category: ${params.category}
Subject: ${params.subject}

Message:
${params.message}

User Information:
- Email: ${params.userEmail || 'Not provided'}
- User ID: ${params.userId || 'Not provided'}

Submitted: ${new Date().toLocaleString()}
`;

    // Email to user (confirmation)
    const userEmailContent = `
Hi there,

Thank you for contacting Kiddies Flea Market support. We've received your message and will get back to you within 24 hours.

Your Request Details:
- Category: ${params.category}
- Subject: ${params.subject}
- Submitted: ${new Date().toLocaleString()}

We appreciate your patience and look forward to helping you!

Best regards,
The Kiddies Flea Market Team

---
For fastest support, reply directly to this email or contact us at support@kiddiesfleamarket.ch
`;

    // Send both emails
    const emailPromises = [
      // Email to owner
      mailService.send({
        to: 'sofiemaltha@gmail.com',
        from: {
          email: 'sofiemaltha@gmail.com',
          name: 'Kiddies Flea Market Support'
        },
        replyTo: 'support@kiddiesfleamarket.ch',
        subject: `🎯 Support Request: ${params.subject}`,
        text: ownerEmailContent,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">New Support Request - Kiddies Flea Market</h2>
            <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p><strong>Category:</strong> ${params.category}</p>
              <p><strong>Subject:</strong> ${params.subject}</p>
              <p><strong>User Email:</strong> ${params.userEmail || 'Not provided'}</p>
              <p><strong>User ID:</strong> ${params.userId || 'Not provided'}</p>
              <p><strong>Submitted:</strong> ${new Date().toLocaleString()}</p>
            </div>
            <div style="background: white; padding: 20px; border-left: 4px solid #2563eb;">
              <h3>Message:</h3>
              <p style="white-space: pre-wrap;">${params.message}</p>
            </div>
            <p style="color: #64748b; font-size: 14px; margin-top: 30px;">
              This email was sent from the Kiddies Flea Market support system.
            </p>
          </div>
        `
      }),
      // Confirmation email to user (if email provided)
      ...(params.userEmail ? [mailService.send({
        to: params.userEmail,
        from: {
          email: 'sofiemaltha@gmail.com',
          name: 'Kiddies Flea Market Support'
        },
        replyTo: 'support@kiddiesfleamarket.ch',
        subject: '✅ Support Request Received - Kiddies Flea Market',
        text: userEmailContent,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #16a34a;">Thank you for contacting us!</h2>
            <p>We've received your support request and will get back to you within 24 hours.</p>
            
            <div style="background: #f0fdf4; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #16a34a;">
              <h3>Your Request Details:</h3>
              <p><strong>Category:</strong> ${params.category}</p>
              <p><strong>Subject:</strong> ${params.subject}</p>
              <p><strong>Submitted:</strong> ${new Date().toLocaleString()}</p>
            </div>
            
            <p>We appreciate your patience and look forward to helping you!</p>
            <p style="margin-top: 30px;">
              <strong>Best regards,</strong><br>
              The Kiddies Flea Market Team
            </p>
            
            <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
            <p style="color: #64748b; font-size: 14px;">
              For fastest support, reply directly to this email or contact us at support@kiddiesfleamarket.ch
            </p>
          </div>
        `
      })] : [])
    ];

    await Promise.all(emailPromises);

    console.log('Support emails sent successfully');
    return true;
  } catch (error) {
    console.error('SendGrid email error:', error);
    return false;
  }
}