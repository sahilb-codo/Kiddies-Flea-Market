import sgMail from '@sendgrid/mail';

// Test the support email system
async function testEmail() {
  // Check if API key is available
  if (!process.env.SENDGRID_API_KEY) {
    console.log('❌ SENDGRID_API_KEY not found in environment variables');
    return;
  }

  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
  
  const msg = {
    to: 'sofiemaltha@gmail.com',
    from: {
      email: 'support@kiddiesfleamarket.ch',
      name: 'Kiddies Flea Market Support'
    },
    subject: '✅ Support Email Test - System Working',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #0d9488;">🎉 Email System Test Successful!</h2>
        
        <p>Great news! Your support@kiddiesfleamarket.ch email system is working perfectly.</p>
        
        <div style="background-color: #f0fdfa; padding: 20px; border-radius: 8px; border-left: 4px solid #0d9488;">
          <h3 style="color: #0d9488; margin-top: 0;">Configuration Status:</h3>
          <ul style="margin: 10px 0;">
            <li>✅ SendGrid API: Connected</li>
            <li>✅ Sender Email: support@kiddiesfleamarket.ch</li>
            <li>✅ Domain Verification: Complete</li>
            <li>✅ Email Delivery: Working</li>
          </ul>
        </div>
        
        <p><strong>Next Steps:</strong></p>
        <ol>
          <li>Message notifications will now work properly</li>
          <li>Support form emails will be delivered</li>
          <li>All automated emails use the professional domain</li>
        </ol>
        
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
        <div style="color: #666; font-size: 12px; line-height: 1.4;">
          <p><strong>Kiddies Flea Market</strong><br>
          Alte Landstrasse 114<br>
          Thalwil, 8800 Switzerland</p>
          <p>This is a test email from your Swiss marketplace system.</p>
        </div>
      </div>
    `,
    text: `
Email System Test Successful!

Your support@kiddiesfleamarket.ch email system is working perfectly.

Configuration Status:
✅ SendGrid API: Connected
✅ Sender Email: support@kiddiesfleamarket.ch
✅ Domain Verification: Complete  
✅ Email Delivery: Working

Next Steps:
1. Message notifications will now work properly
2. Support form emails will be delivered
3. All automated emails use the professional domain

--
Kiddies Flea Market
Alte Landstrasse 114
Thalwil, 8800 Switzerland
This is a test email from your Swiss marketplace system.
    `
  };

  try {
    console.log('🚀 Testing support@kiddiesfleamarket.ch email...');
    const result = await sgMail.send(msg);
    
    console.log('✅ SUCCESS! Email sent successfully');
    console.log(`📧 Status: ${result[0].statusCode}`);
    console.log(`📬 Message ID: ${result[0].headers['x-message-id']}`);
    console.log('📮 Check your inbox for the test email');
    
  } catch (error) {
    console.error('❌ Email test failed:', error.message);
    if (error.response?.body) {
      console.error('SendGrid Error Details:', JSON.stringify(error.response.body, null, 2));
    }
  }
}

testEmail();