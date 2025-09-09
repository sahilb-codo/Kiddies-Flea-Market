// Test the actual message notification system
import { sendMessageEmailNotification } from './server/notifications.js';

async function testMessageNotification() {
  console.log('🧪 Testing message notification system...');
  
  // Test data - simulating a real message notification
  const testData = {
    recipientId: '44510632', // Sofie Biehle's actual user ID
    senderName: 'Test Sender',
    itemTitle: 'Star Wars Costume',
    messagePreview: 'Hi, is this item still available? Testing email notifications.',
    conversationId: 1
  };
  
  try {
    await sendMessageEmailNotification(testData);
    console.log('✅ Message notification test completed');
  } catch (error) {
    console.error('❌ Message notification test failed:', error);
  }
}

testMessageNotification();