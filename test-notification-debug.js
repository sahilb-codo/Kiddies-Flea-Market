// Debug the notification system to see why emails aren't being sent
import { sendMessageEmailNotification } from "./server/notifications.js";

console.log("🔍 Testing message email notification system...");

// Test with a known user ID from the database
const testData = {
  recipientId: "46272556", // Use one of the user IDs we saw earlier
  senderName: "Test Sender",
  itemTitle: "Test Item",
  messagePreview: "This is a test message to debug email notifications",
  conversationId: 1
};

console.log("📧 Test data:", testData);

try {
  await sendMessageEmailNotification(testData);
  console.log("✅ Test completed - check logs for details");
} catch (error) {
  console.error("❌ Test failed:", error);
}