import { MailService } from '@sendgrid/mail';

const mailService = new MailService();
mailService.setApiKey(process.env.SENDGRID_API_KEY);

async function testGmailSender() {
  try {
    console.log('Testing SendGrid with Gmail sender verification...');
    
    await mailService.send({
      to: 'sofiemaltha@gmail.com',
      from: {
        email: 'sofiemaltha@gmail.com',
        name: 'Kiddies Flea Market Support'
      },
      replyTo: 'support@kiddiesfleamarket.ch',
      subject: 'Support System Test - Working!',
      text: 'This confirms your support system is now working correctly. Users can submit support requests and you will receive them at this email address.',
    });
    
    console.log('✅ Support system is working! Email sent successfully.');
    return true;
  } catch (error) {
    console.error('❌ SendGrid error:', error.response?.body || error);
    
    if (error.response?.body?.errors?.[0]?.message?.includes('Sender Identity')) {
      console.log('\n📧 SOLUTION: You need to verify sofiemaltha@gmail.com in SendGrid:');
      console.log('1. Go to SendGrid Dashboard → Settings → Sender Authentication');
      console.log('2. Click "Verify a Single Sender"');
      console.log('3. Use: sofiemaltha@gmail.com as both From Email and Reply To');
      console.log('4. Use: "Kiddies Flea Market Support" as From Name');
      console.log('5. Check your Gmail for verification email from SendGrid');
    }
    
    return false;
  }
}

testGmailSender();
