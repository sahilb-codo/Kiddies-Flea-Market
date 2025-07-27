import { MailService } from '@sendgrid/mail';

const mailService = new MailService();
mailService.setApiKey(process.env.SENDGRID_API_KEY);

async function testWithVerifiedSender() {
  try {
    console.log('Testing with verified sender email...');
    
    await mailService.send({
      to: 'sofiemaltha@gmail.com',
      from: 'sofiemaltha@gmail.com', // Use your verified email as sender
      subject: 'SendGrid Test - Kiddies Flea Market',
      text: 'This is a test email using verified sender address.',
    });
    
    console.log('✅ Test email sent successfully with verified sender!');
    return true;
  } catch (error) {
    console.error('❌ SendGrid test failed:', error.response?.body || error);
    return false;
  }
}

testWithVerifiedSender();
