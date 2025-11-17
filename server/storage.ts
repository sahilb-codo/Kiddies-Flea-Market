import {
  users,
  sessions,
  items,
  conversations,
  messages,
  messageReactions,
  communityPosts,
  savedItems,
  purchaseHistory,
  reviews,
  type User,
  type UpsertUser,
  type Item,
  type InsertItem,
  type Conversation,
  type Message,
  type InsertMessage,
  type MessageReaction,
  type InsertMessageReaction,
  type CommunityPost,
  type InsertCommunityPost,
  type PurchaseHistory,
  type Review,
  type InsertReview,
} from "@shared/schema";
import { db, dbConfig } from "./db";
import { eq, desc, and, or, sql, inArray, ilike, isNull, count, gte, ne } from "drizzle-orm";
import { getCitiesWithinRadius, getDistrictsForCity, getCityDisplayName, getMainAreaForLocation, SWISS_CITIES } from "@shared/cities";

// Environment filtering helper
const getEnvironmentFilter = () => {
  const environment = dbConfig.environment;
  console.log(`Database operations using environment: ${environment}`);
  return environment;
};

export interface IStorage {
  // User operations - mandatory for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: Partial<User> & { id: string; email: string }): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserProfile(id: string, updates: Partial<Pick<User, 'firstName' | 'lastName' | 'phone' | 'location' | 'preferredLanguage' | 'profileImageUrl' | 'email' | 'emailFeatureUpdates' | 'emailCommunityNews' | 'emailSellerTips' | 'emailMarketingOptIn' | 'emailNotifications'>>): Promise<User>;
  updateUserLoginTime(id: string): Promise<void>;
  setPasswordResetToken(userId: string, token: string, expires: Date): Promise<void>;
  getUserByResetToken(token: string): Promise<User | undefined>;
  updatePassword(userId: string, passwordHash: string): Promise<void>;
  clearPasswordResetToken(userId: string): Promise<void>;
  deleteUser(userId: string): Promise<void>;

  // Item operations
  getItems(filters?: {
    category?: string;
    location?: string;
    locations?: string[];
    sellerId?: string;
    status?: string;
    size?: string;
    sizes?: string[];
    search?: string;
  }): Promise<Item[]>;
  getItem(id: number): Promise<Item | undefined>;
  createItem(item: InsertItem): Promise<Item>;
  updateItem(id: number, updates: Partial<InsertItem>): Promise<Item | undefined>;
  archiveItem(id: number): Promise<boolean>;
  deleteItem(id: number): Promise<boolean>;
  getAvailableSizes(category: string): Promise<string[]>;

  // Conversation operations
  getConversations(userId: string): Promise<Conversation[]>;
  getConversation(id: number): Promise<Conversation | undefined>;
  getConversationWithDetails(id: number): Promise<any>;
  findExistingConversation(itemId: number, buyerId: string, sellerId: string): Promise<Conversation | undefined>;
  createConversation(conversation: {
    itemId: number;
    buyerId: string;
    sellerId: string;
  }): Promise<Conversation>;
  deleteConversation(id: number): Promise<boolean>;

  // Message operations
  getMessages(conversationId: number): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  markMessagesAsRead(conversationId: number, userId: string): Promise<void>;
  getUnreadMessageCount(userId: string): Promise<number>;
  
  // Message reaction operations
  getMessageReactions(messageId: number): Promise<MessageReaction[]>;
  toggleMessageReaction(messageId: number, userId: string, reaction?: string): Promise<void>;
  getMessagesWithReactions(conversationId: number): Promise<any[]>;

  // Community operations
  getCommunityPosts(userArea?: string): Promise<any[]>;
  createCommunityPost(post: InsertCommunityPost): Promise<CommunityPost>;
  deleteCommunityPost(postId: number, userId: string): Promise<boolean>;
  toggleCommunityPostLike(postId: number, userId: string): Promise<void>;
  
  // Location operations
  getNearbyLocations(userLocation: string): string[];

  // Saved items operations
  getSavedItems(userId: string): Promise<Item[]>;
  saveItem(userId: string, itemId: number): Promise<void>;
  unsaveItem(userId: string, itemId: number): Promise<void>;

  // Purchase history operations
  getPurchaseHistory(userId: string): Promise<PurchaseHistory[]>;
  createPurchaseRecord(purchase: {
    buyerId: string;
    itemId: number;
    sellerId: string;
    price?: string;
    isFree?: boolean;
  }): Promise<PurchaseHistory>;

  // Review operations
  getUserReviews(userId: string): Promise<Review[]>;
  getUserAverageRating(userId: string): Promise<{ averageRating: number; totalReviews: number }>;
  canUserReviewPurchase(userId: string, purchaseId: number): Promise<boolean>;
  createReview(review: InsertReview): Promise<Review>;
  getUserPurchasesForReview(userId: string): Promise<any[]>;

  // Admin operations
  getAdminStats(): Promise<any>;
  getAllUsersWithStats(): Promise<any[]>;
  getAllItemsWithStats(): Promise<any[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations - mandatory for Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: Partial<User> & { id: string; email: string }): Promise<User> {
    const [user] = await db.insert(users).values(userData as any).returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserLoginTime(id: string): Promise<void> {
    await db
      .update(users)
      .set({ lastLoginAt: new Date(), updatedAt: new Date() })
      .where(eq(users.id, id));
  }

  async updateUserProfile(id: string, updates: Partial<Pick<User, 'firstName' | 'lastName' | 'phone' | 'location' | 'preferredLanguage' | 'profileImageUrl' | 'email' | 'emailFeatureUpdates' | 'emailCommunityNews' | 'emailSellerTips' | 'emailMarketingOptIn' | 'emailNotifications' | 'pushToken'>>): Promise<User> {
    const [updatedUser] = await db
      .update(users)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    return updatedUser;
  }

  async updateUserPushToken(userId: string, pushToken: string): Promise<void> {
    await db
      .update(users)
      .set({ pushToken, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  async setPasswordResetToken(userId: string, token: string, expires: Date): Promise<void> {
    await db
      .update(users)
      .set({
        passwordResetToken: token,
        passwordResetExpires: expires,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  }

  async getUserByResetToken(token: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.passwordResetToken, token));
    return user;
  }

  async updatePassword(userId: string, passwordHash: string): Promise<void> {
    await db
      .update(users)
      .set({
        passwordHash,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  }

  async clearPasswordResetToken(userId: string): Promise<void> {
    await db
      .update(users)
      .set({
        passwordResetToken: null,
        passwordResetExpires: null,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  }

  async deleteUser(userId: string): Promise<void> {
    console.log(`Deleting user account and all related data for user: ${userId}`);
    
    // Delete all user-related data in correct order to respect foreign key constraints
    // This must be done in a specific order to avoid constraint violations
    
    try {
      // 1. Delete message reactions (references messages and users)
      const userMessages = await db
        .select({ id: messages.id })
        .from(messages)
        .where(eq(messages.senderId, userId));
      
      if (userMessages.length > 0) {
        const messageIds = userMessages.map(m => m.id);
        await db
          .delete(messageReactions)
          .where(inArray(messageReactions.messageId, messageIds));
      }
      
      await db
        .delete(messageReactions)
        .where(eq(messageReactions.userId, userId));
      
      console.log(`Deleted message reactions for user: ${userId}`);
      
      // 2. Delete messages sent by user
      await db
        .delete(messages)
        .where(eq(messages.senderId, userId));
      
      console.log(`Deleted messages for user: ${userId}`);
      
      // 3. Delete conversations where user is buyer or seller
      await db
        .delete(conversations)
        .where(or(
          eq(conversations.buyerId, userId),
          eq(conversations.sellerId, userId)
        ));
      
      console.log(`Deleted conversations for user: ${userId}`);
      
      // 4. Delete saved items
      await db
        .delete(savedItems)
        .where(eq(savedItems.userId, userId));
      
      console.log(`Deleted saved items for user: ${userId}`);
      
      // 5. Delete community posts
      await db
        .delete(communityPosts)
        .where(eq(communityPosts.authorId, userId));
      
      console.log(`Deleted community posts for user: ${userId}`);
      
      // 6. Delete reviews (both given and received)
      await db
        .delete(reviews)
        .where(or(
          eq(reviews.reviewerId, userId),
          eq(reviews.reviewedUserId, userId)
        ));
      
      console.log(`Deleted reviews for user: ${userId}`);
      
      // 7. Delete purchase history
      await db
        .delete(purchaseHistory)
        .where(or(
          eq(purchaseHistory.buyerId, userId),
          eq(purchaseHistory.sellerId, userId)
        ));
      
      console.log(`Deleted purchase history for user: ${userId}`);
      
      // 8. Delete items posted by user
      await db
        .delete(items)
        .where(eq(items.sellerId, userId));
      
      console.log(`Deleted items for user: ${userId}`);
      
      // 9. Delete all sessions for this user
      // Sessions are keyed by session ID, not user ID, so we need to find them differently
      // We'll rely on the session expiration to clean these up naturally
      // Or delete via session middleware on logout
      
      // 10. Finally, delete the user record
      await db
        .delete(users)
        .where(eq(users.id, userId));
      
      console.log(`Successfully deleted user account: ${userId}`);
    } catch (error) {
      console.error(`Error deleting user ${userId}:`, error);
      throw new Error(`Failed to delete user account: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Item operations
  async getItems(filters?: {
    category?: string;
    location?: string;
    locations?: string[];
    sellerId?: string;
    status?: string;
    size?: string;
    sizes?: string[];
    search?: string;
  }): Promise<any[]> {
    let query = db.select({
      id: items.id,
      title: items.title,
      description: items.description,
      price: items.price,
      isFree: items.isFree,
      category: items.category,
      size: items.size,
      ageRange: items.ageRange,
      condition: items.condition,
      location: items.location,
      images: items.images,
      sellerId: items.sellerId,
      status: items.status,
      isArchived: items.isArchived,
      createdAt: items.createdAt,
      updatedAt: items.updatedAt,
      seller: {
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        profileImageUrl: users.profileImageUrl,
      }
    }).from(items).leftJoin(users, eq(items.sellerId, users.id));
    
    const conditions = [];
    
    // Always filter by environment to separate development and production data
    const environment = getEnvironmentFilter();
    conditions.push(eq(items.environment, environment));
    
    // Always hide archived items from ALL listings (public and personal)
    conditions.push(eq(items.isArchived, false));
    
    if (filters?.category) {
      conditions.push(eq(items.category, filters.category));
    }
    
    // Handle multiple locations
    if (filters?.locations && filters.locations.length > 0) {
      conditions.push(inArray(items.location, filters.locations));
    } else if (filters?.location) {
      conditions.push(eq(items.location, filters.location));
    }
    
    if (filters?.sellerId) {
      conditions.push(eq(items.sellerId, filters.sellerId));
    }
    if (filters?.status) {
      conditions.push(eq(items.status, filters.status));
    }
    
    // Handle multiple sizes
    if (filters?.sizes && filters.sizes.length > 0) {
      conditions.push(inArray(items.size, filters.sizes));
    } else if (filters?.size) {
      conditions.push(eq(items.size, filters.size));
    }

    // Handle search query (case-insensitive search in title, description, and category)
    if (filters?.search) {
      const searchTerm = `%${filters.search.toLowerCase()}%`;
      const searchConditions = [
        ilike(items.title, searchTerm),
        ilike(items.description, searchTerm),
        ilike(items.category, searchTerm)
      ];

      // Map common search terms to categories for better matching
      const searchTermLower = filters.search.toLowerCase();
      const categoryMappings: { [key: string]: string[] } = {
        'shoes': ['shoes'],
        'clothes': ['clothes'],
        'clothing': ['clothes'],
        'toys': ['toys-games'],
        'games': ['toys-games'],
        'baby': ['baby-gear'],
        'furniture': ['furniture'],
        'books': ['books-learning'],
        'outdoor': ['outdoor-sports'],
        'sports': ['outdoor-sports'],
        'party': ['party-seasonal'],
        'feeding': ['feeding-nursing'],
        'nursing': ['feeding-nursing']
      };

      // Add category matches for mapped search terms
      for (const [term, categories] of Object.entries(categoryMappings)) {
        if (searchTermLower.includes(term) || term.includes(searchTermLower)) {
          categories.forEach(cat => {
            searchConditions.push(eq(items.category, cat));
          });
        }
      }

      conditions.push(or(...searchConditions));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    return await query.orderBy(desc(items.createdAt));
  }

  async getItem(id: number): Promise<any | undefined> {
    const [result] = await db
      .select({
        id: items.id,
        title: items.title,
        description: items.description,
        price: items.price,
        isFree: items.isFree,
        category: items.category,
        size: items.size,
        ageRange: items.ageRange,
        condition: items.condition,
        location: items.location,
        images: items.images,
        sellerId: items.sellerId,
        status: items.status,
        createdAt: items.createdAt,
        updatedAt: items.updatedAt,
        seller: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        }
      })
      .from(items)
      .leftJoin(users, eq(items.sellerId, users.id))
      .where(and(eq(items.id, id), eq(items.environment, getEnvironmentFilter())));
    return result;
  }

  async createItem(item: InsertItem): Promise<Item> {
    // Add environment to new items
    const environment = getEnvironmentFilter();
    const itemWithEnv = { ...item, environment };
    const [newItem] = await db.insert(items).values(itemWithEnv).returning();
    return newItem;
  }

  async updateItem(id: number, updates: Partial<InsertItem>): Promise<Item | undefined> {
    const [updatedItem] = await db
      .update(items)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(items.id, id))
      .returning();
    return updatedItem;
  }

  async archiveItem(id: number): Promise<boolean> {
    try {
      console.log('STORAGE - Archiving item (better than deletion):', id);
      
      // Archive the item instead of deleting - this keeps all relationships intact
      // while hiding it from the seller's active listings
      const result = await db
        .update(items)
        .set({ 
          isArchived: true,
          updatedAt: new Date()
        })
        .where(eq(items.id, id));
      
      console.log('STORAGE - Archived item count:', result.rowCount);
      
      const success = (result.rowCount || 0) > 0;
      console.log('STORAGE - Archive item success:', success);
      
      return success;
    } catch (error) {
      console.error('STORAGE - Error archiving item:', error);
      return false;
    }
  }

  // Keep the old deleteItem method for backwards compatibility but rename it
  async deleteItem(id: number): Promise<boolean> {
    // For now, just archive the item instead of deleting
    // This prevents foreign key constraint errors while providing the same UX
    return this.archiveItem(id);
  }

  // Conversation operations
  async getConversations(userId: string): Promise<any[]> {
    const environment = getEnvironmentFilter();
    
    // Get conversations with item details (including orphaned conversations)
    const conversationsWithItems = await db
      .select({
        id: conversations.id,
        itemId: conversations.itemId,
        buyerId: conversations.buyerId,
        sellerId: conversations.sellerId,
        hiddenBy: conversations.hiddenBy,
        itemTitle: conversations.itemTitle,
        itemImages: conversations.itemImages,
        lastMessageAt: conversations.lastMessageAt,
        createdAt: conversations.createdAt,
        item: {
          id: items.id,
          title: items.title,
          images: items.images,
        },
      })
      .from(conversations)
      .leftJoin(items, eq(conversations.itemId, items.id))
      .where(and(
        or(eq(conversations.buyerId, userId), eq(conversations.sellerId, userId)),
        or(
          eq(items.environment, environment),
          isNull(conversations.itemId) // Include orphaned conversations
        )
      ))
      .orderBy(desc(sql`COALESCE(${conversations.lastMessageAt}, ${conversations.createdAt})`));

    // Filter out conversations hidden by this user
    const visibleConversations = conversationsWithItems.filter(conv => {
      const hiddenByArray = conv.hiddenBy || [];
      return !hiddenByArray.includes(userId);
    });

    // Get all unique user IDs from visible conversations
    const userIds = new Set<string>();
    visibleConversations.forEach(conv => {
      userIds.add(conv.buyerId);
      userIds.add(conv.sellerId);
    });

    // Get user details for all users
    const userDetails = await db
      .select({
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        profileImageUrl: users.profileImageUrl,
      })
      .from(users)
      .where(inArray(users.id, Array.from(userIds)));

    // Create user lookup map
    const userMap = new Map(userDetails.map(user => [user.id, user]));

    // Get unread counts for each visible conversation
    const unreadCounts = await Promise.all(
      visibleConversations.map(async (conv) => {
        const [result] = await db
          .select({ count: sql<number>`COUNT(*)` })
          .from(messages)
          .where(
            and(
              eq(messages.conversationId, conv.id),
              sql`${messages.senderId} != ${userId}`,
              eq(messages.isRead, false)
            )
          );
        return { conversationId: conv.id, unreadCount: result.count || 0 };
      })
    );

    // Create unread count lookup map
    const unreadMap = new Map(unreadCounts.map(item => [item.conversationId, item.unreadCount]));

    // Combine visible conversation data with user details and unread counts
    return visibleConversations.map(conv => ({
      ...conv,
      seller: userMap.get(conv.sellerId) || { id: conv.sellerId, firstName: null, lastName: null, profileImageUrl: null },
      buyer: userMap.get(conv.buyerId) || { id: conv.buyerId, firstName: null, lastName: null, profileImageUrl: null },
      unreadCount: unreadMap.get(conv.id) || 0,
      // Use stored item context if item is deleted, otherwise use live item data
      item: conv.item?.id ? conv.item : (conv.itemTitle ? {
        id: null,
        title: conv.itemTitle,
        images: conv.itemImages || [],
      } : null),
    }));
  }

  async getConversation(id: number): Promise<Conversation | undefined> {
    const [conversation] = await db
      .select()
      .from(conversations)
      .where(eq(conversations.id, id));
    return conversation;
  }

  async getConversationWithDetails(id: number): Promise<any | null> {
    // Get conversation with item details (no environment filter for deletion)
    const [conversation] = await db
      .select({
        id: conversations.id,
        itemId: conversations.itemId,
        buyerId: conversations.buyerId,
        sellerId: conversations.sellerId,
        hiddenBy: conversations.hiddenBy,
        itemTitle: conversations.itemTitle,
        itemImages: conversations.itemImages,
        lastMessageAt: conversations.lastMessageAt,
        createdAt: conversations.createdAt,
        item: {
          id: items.id,
          title: items.title,
          images: items.images,
        },
      })
      .from(conversations)
      .leftJoin(items, eq(conversations.itemId, items.id))
      .where(eq(conversations.id, id));
    
    if (!conversation) return null;
    
    // Get seller details
    const [seller] = await db
      .select({
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        profileImageUrl: users.profileImageUrl,
      })
      .from(users)
      .where(eq(users.id, conversation.sellerId));
    
    // Get buyer details
    const [buyer] = await db
      .select({
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        profileImageUrl: users.profileImageUrl,
      })
      .from(users)
      .where(eq(users.id, conversation.buyerId));
    
    return {
      ...conversation,
      seller: seller || null,
      buyer: buyer || null,
      // Use stored item context if item is deleted, otherwise use live item data
      item: conversation.item?.id ? conversation.item : (conversation.itemTitle ? {
        id: null,
        title: conversation.itemTitle,
        images: conversation.itemImages || [],
      } : null),
    };
  }

  async findExistingConversation(itemId: number, buyerId: string, sellerId: string): Promise<Conversation | undefined> {
    // First try to find a conversation with messages (join with messages table)
    const [conversationWithMessages] = await db
      .select({
        id: conversations.id,
        itemId: conversations.itemId,
        buyerId: conversations.buyerId,
        sellerId: conversations.sellerId,
        hiddenBy: conversations.hiddenBy,
        itemTitle: conversations.itemTitle,
        itemImages: conversations.itemImages,
        lastMessageAt: conversations.lastMessageAt,
        createdAt: conversations.createdAt,
      })
      .from(conversations)
      .innerJoin(messages, eq(conversations.id, messages.conversationId))
      .where(
        and(
          eq(conversations.itemId, itemId),
          eq(conversations.buyerId, buyerId),
          eq(conversations.sellerId, sellerId)
        )
      )
      .orderBy(desc(conversations.lastMessageAt))
      .limit(1);
    
    if (conversationWithMessages) {
      return conversationWithMessages;
    }
    
    // If no conversation with messages, return the most recent empty one
    const [conversation] = await db
      .select({
        id: conversations.id,
        itemId: conversations.itemId,
        buyerId: conversations.buyerId,
        sellerId: conversations.sellerId,
        hiddenBy: conversations.hiddenBy,
        itemTitle: conversations.itemTitle,
        itemImages: conversations.itemImages,
        lastMessageAt: conversations.lastMessageAt,
        createdAt: conversations.createdAt,
      })
      .from(conversations)
      .where(
        and(
          eq(conversations.itemId, itemId),
          eq(conversations.buyerId, buyerId),
          eq(conversations.sellerId, sellerId)
        )
      )
      .orderBy(desc(conversations.createdAt))
      .limit(1);
    
    return conversation;
  }

  async createConversation(conversation: {
    itemId: number;
    buyerId: string;
    sellerId: string;
  }): Promise<Conversation> {
    // Store item context when creating conversation for independence from item deletion
    const itemContext = await db
      .select({ title: items.title, images: items.images })
      .from(items)
      .where(eq(items.id, conversation.itemId))
      .then(rows => rows[0]);
    
    const [newConversation] = await db
      .insert(conversations)
      .values({
        ...conversation,
        itemTitle: itemContext?.title || null,
        itemImages: itemContext?.images || null,
        lastMessageAt: new Date(), // Set initial timestamp so it appears in Messages
      })
      .returning();
    return newConversation;
  }

  async hideConversation(conversationId: number, userId: string): Promise<boolean> {
    try {
      console.log('STORAGE - Hiding conversation:', conversationId, 'for user:', userId);
      
      // Get current hiddenBy array
      const [conversation] = await db
        .select({ hiddenBy: conversations.hiddenBy })
        .from(conversations)
        .where(eq(conversations.id, conversationId));
      
      if (!conversation) {
        console.log('STORAGE - Conversation not found:', conversationId);
        return false;
      }
      
      const currentHiddenBy = conversation.hiddenBy || [];
      
      // Add user to hiddenBy array if not already present
      if (!currentHiddenBy.includes(userId)) {
        const newHiddenBy = [...currentHiddenBy, userId];
        console.log('STORAGE - Updating hiddenBy from', currentHiddenBy, 'to', newHiddenBy);
        
        const result = await db
          .update(conversations)
          .set({ hiddenBy: newHiddenBy })
          .where(eq(conversations.id, conversationId));
        
        const success = (result.rowCount || 0) > 0;
        console.log('STORAGE - Hide conversation success:', success);
        return success;
      }
      
      console.log('STORAGE - Conversation already hidden for user');
      return true;
    } catch (error) {
      console.error('STORAGE - Error hiding conversation:', error);
      return false;
    }
  }

  async unhideConversation(conversationId: number, userId: string): Promise<boolean> {
    try {
      console.log('STORAGE - Unhiding conversation:', conversationId, 'for user:', userId);
      
      // Get current hiddenBy array
      const [conversation] = await db
        .select({ hiddenBy: conversations.hiddenBy })
        .from(conversations)
        .where(eq(conversations.id, conversationId));
      
      if (!conversation) {
        console.log('STORAGE - Conversation not found:', conversationId);
        return false;
      }
      
      const currentHiddenBy = conversation.hiddenBy || [];
      
      // Remove user from hiddenBy array if present
      if (currentHiddenBy.includes(userId)) {
        const newHiddenBy = currentHiddenBy.filter(id => id !== userId);
        console.log('STORAGE - Updating hiddenBy from', currentHiddenBy, 'to', newHiddenBy);
        
        const result = await db
          .update(conversations)
          .set({ hiddenBy: newHiddenBy })
          .where(eq(conversations.id, conversationId));
        
        const success = (result.rowCount || 0) > 0;
        console.log('STORAGE - Unhide conversation success:', success);
        return success;
      }
      
      console.log('STORAGE - Conversation was not hidden for user');
      return true;
    } catch (error) {
      console.error('STORAGE - Error unhiding conversation:', error);
      return false;
    }
  }

  async deleteConversation(id: number): Promise<boolean> {
    try {
      console.log('STORAGE - Deleting conversation:', id);
      
      // First delete all messages in the conversation
      const messagesResult = await db.delete(messages).where(eq(messages.conversationId, id));
      console.log('STORAGE - Deleted messages count:', messagesResult.rowCount);
      
      // Then delete the conversation
      const result = await db.delete(conversations).where(eq(conversations.id, id));
      console.log('STORAGE - Deleted conversation count:', result.rowCount);
      
      const success = (result.rowCount || 0) > 0;
      console.log('STORAGE - Delete conversation success:', success);
      
      return success;
    } catch (error) {
      console.error('STORAGE - Error deleting conversation:', error);
      return false;
    }
  }

  // Message operations
  async getMessages(conversationId: number): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(messages.createdAt);
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    
    // Update conversation's lastMessageAt
    await db
      .update(conversations)
      .set({ lastMessageAt: new Date() })
      .where(eq(conversations.id, message.conversationId));

    return newMessage;
  }

  async markMessagesAsRead(conversationId: number, userId: string): Promise<void> {
    // Mark all messages in conversation as read that are not sent by the current user
    await db
      .update(messages)
      .set({ isRead: true })
      .where(
        and(
          eq(messages.conversationId, conversationId),
          sql`${messages.senderId} != ${userId}`,
          eq(messages.isRead, false)
        )
      );
  }

  async getUnreadMessageCount(userId: string): Promise<number> {
    // Get all conversations for this user that are not hidden
    const userConversations = await db
      .select({ id: conversations.id })
      .from(conversations)
      .where(
        and(
          or(eq(conversations.buyerId, userId), eq(conversations.sellerId, userId)),
          or(
            sql`${conversations.hiddenBy} IS NULL`,
            sql`NOT (${userId} = ANY(${conversations.hiddenBy}))`
          )
        )
      );
    
    if (userConversations.length === 0) {
      return 0;
    }
    
    const conversationIds = userConversations.map(c => c.id);
    
    // Count unread messages in these conversations that are not sent by the current user
    const [result] = await db
      .select({ count: sql<number>`count(*)` })
      .from(messages)
      .where(
        and(
          inArray(messages.conversationId, conversationIds),
          sql`${messages.senderId} != ${userId}`,
          eq(messages.isRead, false)
        )
      );
    
    return result.count;
  }

  // Community operations
  async getCommunityPosts(userArea?: string): Promise<any[]> {
    const baseQuery = db
      .select({
        id: communityPosts.id,
        authorId: communityPosts.authorId,
        title: communityPosts.title,
        content: communityPosts.content,
        location: communityPosts.location,
        area: communityPosts.area,
        type: communityPosts.type,
        likesCount: communityPosts.likesCount,
        commentsCount: communityPosts.commentsCount,
        createdAt: communityPosts.createdAt,
        author: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(communityPosts)
      .innerJoin(users, eq(communityPosts.authorId, users.id));
    
    // Filter by user's area if provided (much more accurate filtering)
    const query = userArea
      ? baseQuery.where(eq(communityPosts.area, userArea))
      : baseQuery;
    
    return await query.orderBy(desc(communityPosts.createdAt));
  }

  async createCommunityPost(post: InsertCommunityPost): Promise<CommunityPost> {
    const [newPost] = await db.insert(communityPosts).values(post).returning();
    return newPost;
  }

  async deleteCommunityPost(postId: number, userId: string): Promise<boolean> {
    const result = await db
      .delete(communityPosts)
      .where(
        and(
          eq(communityPosts.id, postId),
          eq(communityPosts.authorId, userId) // Only allow deletion by the author
        )
      )
      .returning();
    
    return result.length > 0;
  }

  async toggleCommunityPostLike(postId: number, userId: string): Promise<void> {
    // Simply increment the like count since we don't track individual likes
    // This is a simple implementation that just increments the counter
    await db
      .update(communityPosts)
      .set({
        likesCount: sql`${communityPosts.likesCount} + 1`
      })
      .where(eq(communityPosts.id, postId));
  }

  // Location operations - deprecated but kept for backward compatibility
  getNearbyLocations(userLocation: string): string[] {
    // This method is now deprecated in favor of area-based filtering
    // but kept for backward compatibility with other parts that might use it
    const userMainArea = getMainAreaForLocation(userLocation);
    const allCitiesInArea: string[] = [];
    
    for (const city of SWISS_CITIES) {
      const cityMainArea = getMainAreaForLocation(city.id);
      if (cityMainArea === userMainArea) {
        allCitiesInArea.push(getCityDisplayName(city, 'de'));
      }
    }
    
    return allCitiesInArea;
  }

  // Saved items operations
  async getSavedItems(userId: string): Promise<Item[]> {
    const result = await db
      .select()
      .from(savedItems)
      .innerJoin(items, eq(savedItems.itemId, items.id))
      .where(eq(savedItems.userId, userId))
      .orderBy(desc(savedItems.createdAt));
    
    return result.map(row => row.items);
  }

  async saveItem(userId: string, itemId: number): Promise<void> {
    await db.insert(savedItems).values({ userId, itemId }).onConflictDoNothing();
  }

  async unsaveItem(userId: string, itemId: number): Promise<void> {
    await db
      .delete(savedItems)
      .where(and(eq(savedItems.userId, userId), eq(savedItems.itemId, itemId)));
  }

  // Purchase history operations
  async getPurchaseHistory(userId: string): Promise<PurchaseHistory[]> {
    const result = await db
      .select({
        id: purchaseHistory.id,
        buyerId: purchaseHistory.buyerId,
        itemId: purchaseHistory.itemId,
        sellerId: purchaseHistory.sellerId,
        price: purchaseHistory.price,
        isFree: purchaseHistory.isFree,
        createdAt: purchaseHistory.createdAt,
        item: {
          id: items.id,
          title: items.title,
          description: items.description,
          images: items.images,
          category: items.category,
          price: items.price,
          isFree: items.isFree,
        },
      })
      .from(purchaseHistory)
      .innerJoin(items, eq(purchaseHistory.itemId, items.id))
      .where(eq(purchaseHistory.buyerId, userId))
      .orderBy(desc(purchaseHistory.createdAt));
    
    return result;
  }

  async createPurchaseRecord(purchase: {
    buyerId: string;
    itemId: number;
    sellerId: string;
    price?: string;
    isFree?: boolean;
  }): Promise<PurchaseHistory> {
    const [newPurchase] = await db
      .insert(purchaseHistory)
      .values(purchase)
      .returning();
    return newPurchase;
  }

  async getAvailableSizes(category: string): Promise<string[]> {
    const result = await db
      .selectDistinct({ size: items.size })
      .from(items)
      .where(
        and(
          eq(items.category, category),
          eq(items.status, "available"),
          sql`${items.size} IS NOT NULL AND ${items.size} != ''`
        )
      );
    
    return result.map(r => r.size).filter(Boolean) as string[];
  }

  // Review operations
  async getUserReviews(userId: string): Promise<Review[]> {
    return await db
      .select()
      .from(reviews)
      .where(eq(reviews.reviewedUserId, userId))
      .orderBy(desc(reviews.createdAt));
  }

  async getUserAverageRating(userId: string): Promise<{ averageRating: number; totalReviews: number }> {
    const result = await db
      .select({
        avgRating: sql<number>`AVG(${reviews.rating})`,
        count: sql<number>`COUNT(*)`,
      })
      .from(reviews)
      .where(eq(reviews.reviewedUserId, userId));

    const row = result[0];
    return {
      averageRating: row.avgRating ? Math.round(row.avgRating * 10) / 10 : 0,
      totalReviews: row.count || 0,
    };
  }

  async canUserReviewPurchase(userId: string, purchaseId: number): Promise<boolean> {
    // Check if user has already reviewed this purchase
    const existingReview = await db
      .select()
      .from(reviews)
      .where(eq(reviews.purchaseId, purchaseId))
      .limit(1);

    // Check if the purchase belongs to the user
    const purchase = await db
      .select()
      .from(purchaseHistory)
      .where(and(
        eq(purchaseHistory.id, purchaseId),
        eq(purchaseHistory.buyerId, userId)
      ))
      .limit(1);

    return existingReview.length === 0 && purchase.length === 1;
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db
      .insert(reviews)
      .values(review)
      .returning();
    return newReview;
  }

  async getUserPurchasesForReview(userId: string): Promise<any[]> {
    try {
      const result = await db
        .select({
          purchase: purchaseHistory,
          item: {
            id: items.id,
            title: items.title,
            images: items.images,
          },
          seller: {
            id: users.id,
            firstName: users.firstName,
            lastName: users.lastName,
            profileImageUrl: users.profileImageUrl,
          },
        })
        .from(purchaseHistory)
        .innerJoin(items, eq(purchaseHistory.itemId, items.id))
        .innerJoin(users, eq(purchaseHistory.sellerId, users.id))
        .leftJoin(reviews, eq(reviews.purchaseId, purchaseHistory.id))
        .where(and(
          eq(purchaseHistory.buyerId, userId),
          sql`${reviews.id} IS NULL` // Only purchases without reviews
        ))
        .orderBy(desc(purchaseHistory.createdAt));

      console.log('getUserPurchasesForReview result:', result.length, 'items for user:', userId);
      return result;
    } catch (error) {
      console.error('Error in getUserPurchasesForReview:', error);
      return [];
    }
  }

  // Message reaction operations
  async getMessageReactions(messageId: number): Promise<MessageReaction[]> {
    return await db
      .select()
      .from(messageReactions)
      .where(eq(messageReactions.messageId, messageId));
  }

  async toggleMessageReaction(messageId: number, userId: string, reaction: string = "❤️"): Promise<void> {
    // Check if reaction already exists
    const existingReaction = await db
      .select()
      .from(messageReactions)
      .where(
        and(
          eq(messageReactions.messageId, messageId),
          eq(messageReactions.userId, userId)
        )
      );

    if (existingReaction.length > 0) {
      // Remove existing reaction
      await db
        .delete(messageReactions)
        .where(
          and(
            eq(messageReactions.messageId, messageId),
            eq(messageReactions.userId, userId)
          )
        );
    } else {
      // Add new reaction
      await db
        .insert(messageReactions)
        .values({
          messageId,
          userId,
          reaction,
        });
    }
  }

  async getMessagesWithReactions(conversationId: number): Promise<any[]> {
    const messagesWithReactions = await db
      .select({
        id: messages.id,
        conversationId: messages.conversationId,
        senderId: messages.senderId,
        content: messages.content,
        isRead: messages.isRead,
        createdAt: messages.createdAt,
        reactions: sql<any[]>`COALESCE(
          json_agg(
            json_build_object(
              'id', ${messageReactions.id},
              'userId', ${messageReactions.userId},
              'reaction', ${messageReactions.reaction}
            )
          ) FILTER (WHERE ${messageReactions.id} IS NOT NULL),
          '[]'
        )`,
      })
      .from(messages)
      .leftJoin(messageReactions, eq(messages.id, messageReactions.messageId))
      .where(eq(messages.conversationId, conversationId))
      .groupBy(messages.id, messages.conversationId, messages.senderId, messages.content, messages.isRead, messages.createdAt)
      .orderBy(messages.createdAt);

    return messagesWithReactions;
  }

  // Admin methods - Show ALL data across environments for comprehensive analytics
  async getAdminStats() {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const [totalUsersResult, totalItemsResult, totalMessagesResult, totalConversationsResult] = await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(users),
      db.select({ count: sql<number>`count(*)` }).from(items),
      db.select({ count: sql<number>`count(*)` }).from(messages),
      db.select({ count: sql<number>`count(*)` }).from(conversations)
    ]);

    const [newUsersResult, itemsThisWeekResult, messagesThisWeekResult] = await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(users).where(sql`${users.createdAt} >= ${oneWeekAgo.toISOString()}`),
      db.select({ count: sql<number>`count(*)` }).from(items)
        .where(sql`${items.createdAt} >= ${oneWeekAgo.toISOString()}`),
      db.select({ count: sql<number>`count(*)` }).from(messages)
        .where(sql`${messages.createdAt} >= ${oneWeekAgo.toISOString()}`)
    ]);

    // Count active users (users who posted items or sent messages this week)
    const activeUsersResult = await db
      .selectDistinct({ userId: items.sellerId })
      .from(items)
      .where(sql`${items.createdAt} >= ${oneWeekAgo.toISOString()}`);

    const activeMessagingUsersResult = await db
      .selectDistinct({ userId: messages.senderId })
      .from(messages)
      .where(sql`${messages.createdAt} >= ${oneWeekAgo.toISOString()}`);

    const uniqueActiveUsers = new Set([
      ...activeUsersResult.map(u => u.userId),
      ...activeMessagingUsersResult.map(u => u.userId)
    ]);

    return {
      totalUsers: totalUsersResult[0]?.count || 0,
      totalItems: totalItemsResult[0]?.count || 0,
      totalMessages: totalMessagesResult[0]?.count || 0,
      totalConversations: totalConversationsResult[0]?.count || 0,
      newUsersThisWeek: newUsersResult[0]?.count || 0,
      activeUsersThisWeek: uniqueActiveUsers.size,
      itemsPostedThisWeek: itemsThisWeekResult[0]?.count || 0,
      messagesThisWeek: messagesThisWeekResult[0]?.count || 0,
    };
  }

  async getAllUsersWithStats() {
    const usersWithStats = await db
      .select({
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        email: users.email,
        location: users.location,
        createdAt: users.createdAt,
        emailFeatureUpdates: users.emailFeatureUpdates,
        emailCommunityNews: users.emailCommunityNews,
        emailSellerTips: users.emailSellerTips,
      })
      .from(users);

    // Get item counts and message counts for each user across ALL environments
    const enrichedUsers = await Promise.all(
      usersWithStats.map(async (user) => {
        const [itemCountResult, messageCountResult] = await Promise.all([
          db.select({ count: sql<number>`count(*)` })
            .from(items)
            .where(eq(items.sellerId, user.id)),
          db.select({ count: sql<number>`count(*)` })
            .from(messages)
            .where(eq(messages.senderId, user.id))
        ]);

        return {
          ...user,
          itemCount: itemCountResult[0]?.count || 0,
          messageCount: messageCountResult[0]?.count || 0,
        };
      })
    );

    return enrichedUsers.sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });
  }

  async getAllItemsWithStats() {
    const itemsWithStats = await db
      .select({
        id: items.id,
        title: items.title,
        category: items.category,
        price: items.price,
        location: items.location,
        status: items.status,
        createdAt: items.createdAt,
        sellerId: items.sellerId,
        firstName: users.firstName,
        lastName: users.lastName,
      })
      .from(items)
      .innerJoin(users, eq(items.sellerId, users.id));

    // Get message counts and saved counts for each item
    const enrichedItems = await Promise.all(
      itemsWithStats.map(async (item) => {
        const [messageCountResult, savedCountResult] = await Promise.all([
          db.select({ count: sql<number>`count(*)` })
            .from(messages)
            .leftJoin(conversations, eq(messages.conversationId, conversations.id))
            .where(eq(conversations.itemId, item.id)),
          db.select({ count: sql<number>`count(*)` })
            .from(savedItems)
            .where(eq(savedItems.itemId, item.id))
        ]);

        return {
          id: item.id,
          title: item.title,
          category: item.category,
          price: item.price,
          location: item.location,
          status: item.status,
          createdAt: item.createdAt,
          authorName: `${item.firstName} ${item.lastName}`,
          messageCount: messageCountResult[0]?.count || 0,
          savedCount: savedCountResult[0]?.count || 0,
        };
      })
    );

    return enrichedItems.sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });
  }
}

export const storage = new DatabaseStorage();
