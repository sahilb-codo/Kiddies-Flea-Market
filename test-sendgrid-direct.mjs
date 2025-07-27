import { MailService } from '@sendgrid/mail';

const mailService = new MailService();
mailService.setApiKey(process.env.SENDGRID_API_KEY);

async function testSendGrid() {
  try {
    console.log('Testing SendGrid with API key:', process.env.SENDGRID_API_KEY ? 'Present' : 'Missing');
    
    await mailService.send({
      to: 'sofiemaltha@gmail.com',
      from: 'support@kiddiesfleamarket.ch', 
      subject: 'SendGrid Test - Kiddies Flea Market',
      text: 'This is a test email to verify SendGrid configuration is working correctly. Sent from direct Node.js test.',
    });
    
    console.log('✅ Test email sent successfully to sofiemaltha@gmail.com');
    return true;
  } catch (error) {
    console.error('❌ SendGrid test failed:', error);
    return false;
  }
}

testSendGrid();
