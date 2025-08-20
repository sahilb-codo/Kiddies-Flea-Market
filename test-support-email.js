import sgMail from '@sendgrid/mail';

// Set your SendGrid API Key
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

async function testSupportEmail() {
  const msg = {
    to: 'sofiemaltha@gmail.com', // Your test email
    from: {
      email: 'support@kiddiesfleamarket.ch',
      name: 'Kiddies Flea Market Support'
    },
    subject: 'Test Email - Support System Working',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #0d9488;">Kiddies Flea Market - Email Test</h2>
        
        <p>This is a test email to verify that the support@kiddiesfleamarket.ch email system is working correctly.</p>
        
        <div style="background-color: #f0fdfa; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #0d9488; margin-top: 0;">Test Details:</h3>
          <ul>
            <li><strong>From:</strong> support@kiddiesfleamarket.ch</li>
            <li><strong>SendGrid Status:</strong> Verified ✅</li>
            <li><strong>Domain Status:</strong> Configured ✅</li>
            <li><strong>Test Date:</strong> ${new Date().toLocaleString()}</li>
          </ul>
        </div>
        
        <p>If you receive this email, your support email system is working perfectly!</p>
        
        <hr style="margin: 30px 0;">
        <div style="color: #666; font-size: 12px;">
          <p><strong>Kiddies Flea Market</strong><br>
          Alte Landstrasse 114<br>
          Thalwil, 8800 CHE</p>
          <p>This is a test email from your marketplace system.</p>
        </div>
      </div>
    `,
    text: `
Kiddies Flea Market - Email Test

This is a test email to verify that the support@kiddiesfleamarket.ch email system is working correctly.

Test Details:
- From: support@kiddiesfleamarket.ch
- SendGrid Status: Verified
- Domain Status: Configured
- Test Date: ${new Date().toLocaleString()}

If you receive this email, your support email system is working perfectly!

--
Kiddies Flea Market
Alte Landstrasse 114
Thalwil, 8800 CHE
This is a test email from your marketplace system.
    `
  };

  try {
    console.log('🚀 Sending test email from support@kiddiesfleamarket.ch...');
    const result = await sgMail.send(msg);
    console.log('✅ Email sent successfully!');
    console.log('Message ID:', result[0].headers['x-message-id']);
    console.log('Status Code:', result[0].statusCode);
    
    return {
      success: true,
      messageId: result[0].headers['x-message-id'],
      statusCode: result[0].statusCode
    };
  } catch (error) {
    console.error('❌ Error sending email:', error);
    
    if (error.response) {
      console.error('Response Body:', error.response.body);
    }
    
    return {
      success: false,
      error: error.message,
      details: error.response?.body || null
    };
  }
}

// Run the test
testSupportEmail()
  .then(result => {
    if (result.success) {
      console.log('\n🎉 SUCCESS: Support email system is working!');
      console.log('📧 Check your inbox for the test email.');
    } else {
      console.log('\n❌ FAILED: Email test unsuccessful.');
      console.log('Error:', result.error);
    }
  })
  .catch(error => {
    console.error('\n💥 Test script error:', error);
  });