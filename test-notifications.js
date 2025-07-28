// Test script to simulate unread messages and check notification system
// This will help debug the badge and notification issues

import { neon } from '@neondatabase/serverless';

async function testNotifications() {
  const connectionString = process.env.DATABASE_URL;
  
  if (!connectionString) {
    console.log('DATABASE_URL not found');
    return;
  }

  const db = neon(connectionString);
  
  try {
    // Check current unread count
    const result = await db(`
      SELECT COUNT(*) as count 
      FROM messages 
      WHERE is_read = false 
      AND sender_id != '44510632'
      AND conversation_id IN (
        SELECT id FROM conversations 
        WHERE (buyer_id = '44510632' OR seller_id = '44510632')
        AND (hidden_by IS NULL OR NOT ('44510632' = ANY(hidden_by)))
        AND environment = 'development'
      )
    `);
    
    console.log('Current unread count:', result[0].count);
    
    // If no unread messages, create a test message to trigger notifications
    if (result[0].count === '0') {
      console.log('Creating test unread message...');
      
      // Get a conversation where user is involved
      const convResult = await db(`
        SELECT id FROM conversations 
        WHERE (buyer_id = '44510632' OR seller_id = '44510632')
        AND environment = 'development'
        LIMIT 1
      `);
      
      if (convResult.length > 0) {
        const conversationId = convResult[0].id;
        
        // Create a test message from another user
        await db(`
          INSERT INTO messages (conversation_id, sender_id, content, is_read, environment, created_at)
          VALUES ($1, 'test-sender-123', 'Test notification message', false, 'development', NOW())
        `, [conversationId]);
        
        console.log('Test message created! This should trigger a notification.');
      } else {
        console.log('No conversations found for testing');
      }
    }
    
  } catch (error) {
    console.error('Test error:', error);
  } catch (error) {
    console.error('Test error:', error);
  }
}

testNotifications();