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
        subject: `Support Request: ${params.subject}`,
        text: ownerEmailContent,
      }),
      // Confirmation email to user (if email provided)
      ...(params.userEmail ? [mailService.send({
        to: params.userEmail,
        from: {
          email: 'sofiemaltha@gmail.com',
          name: 'Kiddies Flea Market Support'
        },
        replyTo: 'support@kiddiesfleamarket.ch',
        subject: 'Support Request Received - Kiddies Flea Market',
        text: userEmailContent,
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