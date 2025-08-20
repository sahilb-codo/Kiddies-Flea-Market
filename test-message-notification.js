// Test the actual message notification system
const { sendMessageEmailNotification } = require('./server/notifications.ts');

async function testMessageNotification() {
  console.log('🧪 Testing message notification system...');
  
  // Test data - simulating a real message notification
  const testData = {
    recipientId: 'test-user-id', // You'll need to replace with a real user ID from your database
    senderName: 'Test Sender',
    itemTitle: 'Ergo Baby Carrier',
    messagePreview: 'Hi, is this item still available?',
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