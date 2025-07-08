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
    const emailContent = `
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

    await mailService.send({
      to: 'sofiemaltha@gmail.com',
      from: 'support@kiddiesfleamarket.com', // This should be a verified sender in SendGrid
      subject: `Support Request: ${params.subject}`,
      text: emailContent,
    });

    console.log('Support email sent successfully');
    return true;
  } catch (error) {
    console.error('SendGrid email error:', error);
    return false;
  }
}