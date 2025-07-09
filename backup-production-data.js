import { db } from './server/db.js';
import { items, users, conversations, messages, communityPosts, savedItems, purchaseHistory, reviews } from './shared/schema.js';
import fs from 'fs';

console.log('Creating backup of current production data...');

async function backupData() {
  try {
    // Get all current data
    const allItems = await db.select().from(items);
    const allUsers = await db.select().from(users);
    const allConversations = await db.select().from(conversations);
    const allMessages = await db.select().from(messages);
    const allCommunityPosts = await db.select().from(communityPosts);
    const allSavedItems = await db.select().from(savedItems);
    const allPurchaseHistory = await db.select().from(purchaseHistory);
    const allReviews = await db.select().from(reviews);

    const backup = {
      timestamp: new Date().toISOString(),
      items: allItems,
      users: allUsers,
      conversations: allConversations,
      messages: allMessages,
      communityPosts: allCommunityPosts,
      savedItems: allSavedItems,
      purchaseHistory: allPurchaseHistory,
      reviews: allReviews
    };

    // Save to file
    const backupFile = `backup-${Date.now()}.json`;
    fs.writeFileSync(backupFile, JSON.stringify(backup, null, 2));
    
    console.log(`Backup saved to ${backupFile}`);
    console.log(`Items: ${allItems.length}`);
    console.log(`Users: ${allUsers.length}`);
    console.log(`Conversations: ${allConversations.length}`);
    console.log(`Messages: ${allMessages.length}`);
    
    return backup;
  } catch (error) {
    console.error('Backup failed:', error);
    throw error;
  }
}

backupData().catch(console.error);