// Simple script to create a test unread message for notification testing
import { neon } from '@neondatabase/serverless';

async function createTestMessage() {
  const connectionString = process.env.DATABASE_URL;
  
  if (!connectionString) {
    console.log('DATABASE_URL not found');
    return;
  }

  const db = neon(connectionString);
  
  try {
    // Get user's first conversation
    const convResult = await db(`
      SELECT id FROM conversations 
      WHERE (buyer_id = '44510632' OR seller_id = '44510632')
      AND environment = 'development'
      LIMIT 1
    `);
    
    if (convResult.length > 0) {
      const conversationId = convResult[0].id;
      
      // Create test message from another user
      await db(`
        INSERT INTO messages (conversation_id, sender_id, content, is_read, environment, created_at)
        VALUES ($1, 'test-sender-badge', 'Test message for badge notification', false, 'development', NOW())
      `, [conversationId]);
      
      console.log('✓ Test message created! Check the Messages tab for a red badge.');
    } else {
      console.log('No conversations found - you need to start a conversation first');
    }
    
  } catch (error) {
    console.error('Error:', error);
  }
}

createTestMessage();