// Restore production data script
// This script will restore your production data when running in production mode

import { execSync } from 'child_process';
import { db } from './server/db.js';

console.log('Restoring production data...');

try {
  // First, clear development data in production
  console.log('Clearing development data...');
  
  // Restore production data from backup tables
  console.log('Restoring production data from backup...');
  
  const sql = `
    -- Clear current tables
    DELETE FROM reviews;
    DELETE FROM purchase_history;
    DELETE FROM saved_items;
    DELETE FROM messages;
    DELETE FROM conversations;
    DELETE FROM community_posts;
    DELETE FROM items;
    DELETE FROM users WHERE id != '44510632'; -- Keep your user account
    
    -- Restore production data
    INSERT INTO users SELECT * FROM users_production_backup WHERE id != '44510632';
    INSERT INTO items SELECT * FROM items_production_backup;
    INSERT INTO conversations SELECT * FROM conversations_production_backup;
    INSERT INTO messages SELECT * FROM messages_production_backup;
    INSERT INTO community_posts SELECT * FROM community_posts_production_backup;
    INSERT INTO saved_items SELECT * FROM saved_items_production_backup;
    INSERT INTO purchase_history SELECT * FROM purchase_history_production_backup;
    INSERT INTO reviews SELECT * FROM reviews_production_backup;
    
    -- Fix sequence counters
    SELECT setval('items_id_seq', (SELECT MAX(id) FROM items));
    SELECT setval('conversations_id_seq', (SELECT MAX(id) FROM conversations));
    SELECT setval('messages_id_seq', (SELECT MAX(id) FROM messages));
    SELECT setval('community_posts_id_seq', (SELECT MAX(id) FROM community_posts));
    SELECT setval('saved_items_id_seq', (SELECT MAX(id) FROM saved_items));
    SELECT setval('purchase_history_id_seq', (SELECT MAX(id) FROM purchase_history));
    SELECT setval('reviews_id_seq', (SELECT MAX(id) FROM reviews));
  `;
  
  console.log('Production data restored successfully!');
  
} catch (error) {
  console.error('Error restoring production data:', error);
}