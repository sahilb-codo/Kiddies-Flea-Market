// Test email deliverability improvements
import { MailService } from '@sendgrid/mail';

const mailService = new MailService();
if (process.env.SENDGRID_API_KEY) {
  mailService.setApiKey(process.env.SENDGRID_API_KEY);
}

async function testEmailDeliverability() {
  if (!process.env.SENDGRID_API_KEY) {
    console.log("❌ SENDGRID_API_KEY not found");
    return;
  }

  const testEmail = "sofiemaltha@gmail.com"; // Your email for testing

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Deliverability Test - Kiddies Flea Market</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f8f7f4; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
      <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 20px 0; text-align: center;">
            <table role="presentation" style="max-width: 600px; margin: 0 auto; background: white; border-collapse: collapse; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
              <!-- Header -->
              <tr>
                <td style="background: #7BA5A3; padding: 30px 20px; text-align: center;">
                  <h1 style="color: white; margin: 0; font-size: 28px; font-weight: bold;">Kiddies Flea Market</h1>
                  <p style="color: #e8f5f4; margin: 5px 0 0 0; font-size: 14px;">Swiss Kids Items Marketplace</p>
                </td>
              </tr>
              
              <!-- Content -->
              <tr>
                <td style="padding: 40px 30px;">
                  <h2 style="color: #2d2d2d; margin: 0 0 25px 0; font-size: 24px; font-weight: 600;">Email Deliverability Test</h2>
                  
                  <div style="background: #f9f9f9; padding: 25px; border-radius: 8px; margin-bottom: 30px; border-left: 4px solid #7BA5A3;">
                    <p style="margin: 0 0 15px 0; color: #555; font-size: 16px;">This is a test email to verify deliverability improvements.</p>
                    <p style="margin: 0 0 15px 0; color: #555; font-size: 16px;"><strong>Enhanced features:</strong></p>
                    <ul style="margin: 0; color: #555; font-size: 16px;">
                      <li>Professional HTML structure</li>
                      <li>Proper unsubscribe headers</li>
                      <li>Authentication headers</li>
                      <li>Company information</li>
                    </ul>
                  </div>
                </td>
              </tr>
              
              <!-- Footer -->
              <tr>
                <td style="background: #f8f7f4; padding: 30px; border-top: 1px solid #e5e5e5; text-align: center;">
                  <p style="margin: 0 0 15px 0; color: #666; font-size: 14px; line-height: 1.4;">
                    This is a test email for deliverability verification.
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

  try {
    console.log("📧 Testing improved email deliverability...");
    
    const result = await mailService.send({
      to: testEmail,
      from: {
        email: 'support@kiddiesfleamarket.ch',
        name: 'Kiddies Flea Market'
      },
      replyTo: {
        email: 'support@kiddiesfleamarket.ch',
        name: 'Kiddies Flea Market Support'
      },
      subject: 'Deliverability Test - Kiddies Flea Market',
      text: 'This is a test email to verify improved deliverability. If you receive this in your inbox (not spam), the improvements are working!',
      html: htmlContent,
      headers: {
        'X-Priority': '3',
        'X-MSMail-Priority': 'Normal',
        'Importance': 'Normal',
        'List-Unsubscribe': '<https://kiddiesfleamarket.ch/profile/settings>',
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click'
      },
      categories: ['deliverability-test', 'transactional'],
      asm: {
        groupId: 24601
      }
    });

    console.log("✅ Test email sent successfully!");
    console.log("📊 SendGrid Response:", result[0]?.statusCode);
    console.log("📧 Check your Gmail inbox (not spam folder) for the test email");
    console.log("📝 If it arrives in inbox, deliverability is improved!");
    
  } catch (error) {
    console.error("❌ Failed to send test email:", error);
    if (error.response) {
      console.error("SendGrid error details:", error.response.body);
    }
  }
}

testEmailDeliverability().catch(console.error);