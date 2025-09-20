// Simple test to trigger notification and see debug logs
import express from 'express';

// Start a simple server to test the notification endpoint
const app = express();
app.use(express.json());

const testData = {
  recipientId: "46272556", // Using a user ID from our database query
  senderName: "Debug Test Sender", 
  itemTitle: "Debug Test Item",
  messagePreview: "This is a test message to debug the email notification system",
  conversationId: 999
};

console.log("🔧 Starting notification debug test...");
console.log("📧 Test data:", testData);

// Make a direct HTTP request to test the notification
setTimeout(async () => {
  try {
    const response = await fetch('http://localhost:5000/api/debug-notification', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testData)
    });
    
    const result = await response.text();
    console.log("📧 Response:", result);
  } catch (error) {
    console.error("❌ Error:", error.message);
  }
  
  process.exit(0);
}, 2000);

console.log("⏳ Waiting for server to be ready...");