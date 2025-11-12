import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  index,
  serial,
  integer,
  boolean,
  decimal,
  unique,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Session storage table - required for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - supports both Replit Auth (legacy) and email/password
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  phone: varchar("phone"),
  location: varchar("location").default("Thalwil"),
  preferredLanguage: varchar("preferred_language").default("en"),
  // Email preferences for marketing communications
  emailFeatureUpdates: boolean("email_feature_updates").default(false),
  emailCommunityNews: boolean("email_community_news").default(false),
  emailSellerTips: boolean("email_seller_tips").default(false),
  emailMarketingOptIn: timestamp("email_marketing_opt_in"),
  // Notification preferences for messages
  emailNotifications: boolean("email_notifications").default(true),
  smsNotifications: boolean("sms_notifications").default(false),
  pushToken: text("push_token"), // When user consented
  // Password authentication fields (for in-app auth)
  passwordHash: varchar("password_hash"), // bcrypt hashed password (nullable for Replit Auth users)
  passwordResetToken: varchar("password_reset_token"),
  passwordResetExpires: timestamp("password_reset_expires"),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Items table
export const items = pgTable("items", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  price: decimal("price", { precision: 10, scale: 2 }),
  isFree: boolean("is_free").default(false),
  category: varchar("category").notNull(),
  size: varchar("size"),
  ageRange: varchar("age_range"),
  condition: varchar("condition"),
  location: varchar("location").default("Thalwil"),
  images: text("images").array(),
  sellerId: varchar("seller_id").notNull().references(() => users.id),
  status: varchar("status").default("available"), // available, reserved, sold
  isArchived: boolean("is_archived").default(false), // Hide from active listings
  environment: varchar("environment").default("development"), // development, production
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Conversations table
export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
  itemId: integer("item_id").references(() => items.id),
  buyerId: varchar("buyer_id").notNull().references(() => users.id),
  sellerId: varchar("seller_id").notNull().references(() => users.id),
  hiddenBy: text("hidden_by").array().default([]), // Array of user IDs who have hidden this conversation
  itemTitle: text("item_title"), // Preserve item context after deletion
  itemImages: text("item_images").array(), // Preserve item images after deletion
  lastMessageAt: timestamp("last_message_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Messages table
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").notNull().references(() => conversations.id),
  senderId: varchar("sender_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Message reactions table
export const messageReactions = pgTable("message_reactions", {
  id: serial("id").primaryKey(),
  messageId: integer("message_id").notNull().references(() => messages.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  reaction: varchar("reaction").notNull().default("❤️"), // heart emoji like WhatsApp
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  uniqueUserMessageReaction: unique().on(table.messageId, table.userId),
}));

// Community posts table
export const communityPosts = pgTable("community_posts", {
  id: serial("id").primaryKey(),
  authorId: varchar("author_id").notNull().references(() => users.id),
  title: text("title"),
  content: text("content").notNull(),
  location: varchar("location").default("Thalwil"), // Original location for reference
  area: varchar("area").default("thalwil"), // Main area for filtering (thalwil, zurich, basel, etc.)
  type: varchar("type").default("post"), // post, announcement
  likesCount: integer("likes_count").default(0),
  commentsCount: integer("comments_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Saved items table
export const savedItems = pgTable("saved_items", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  itemId: integer("item_id").notNull().references(() => items.id),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  uniqueUserItem: unique().on(table.userId, table.itemId),
}));

// Purchase history table
export const purchaseHistory = pgTable("purchase_history", {
  id: serial("id").primaryKey(),
  buyerId: varchar("buyer_id").notNull().references(() => users.id),
  itemId: integer("item_id").notNull().references(() => items.id),
  sellerId: varchar("seller_id").notNull().references(() => users.id),
  price: decimal("price", { precision: 10, scale: 2 }),
  isFree: boolean("is_free").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Reviews table
export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  reviewerId: varchar("reviewer_id").notNull().references(() => users.id),
  reviewedUserId: varchar("reviewed_user_id").notNull().references(() => users.id),
  purchaseId: integer("purchase_id").notNull().references(() => purchaseHistory.id),
  rating: integer("rating").notNull(), // 1-5 stars
  comment: text("comment").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  items: many(items),
  sentMessages: many(messages),
  savedItems: many(savedItems),
  communityPosts: many(communityPosts),
  purchases: many(purchaseHistory),
  reviewsGiven: many(reviews, { relationName: "reviewsGiven" }),
  reviewsReceived: many(reviews, { relationName: "reviewsReceived" }),
}));

export const itemsRelations = relations(items, ({ one, many }) => ({
  seller: one(users, {
    fields: [items.sellerId],
    references: [users.id],
  }),
  conversations: many(conversations),
  savedByUsers: many(savedItems),
  purchases: many(purchaseHistory),
}));

export const conversationsRelations = relations(conversations, ({ one, many }) => ({
  item: one(items, {
    fields: [conversations.itemId],
    references: [items.id],
  }),
  buyer: one(users, {
    fields: [conversations.buyerId],
    references: [users.id],
  }),
  seller: one(users, {
    fields: [conversations.sellerId],
    references: [users.id],
  }),
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one, many }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
  }),
  reactions: many(messageReactions),
}));

export const messageReactionsRelations = relations(messageReactions, ({ one }) => ({
  message: one(messages, {
    fields: [messageReactions.messageId],
    references: [messages.id],
  }),
  user: one(users, {
    fields: [messageReactions.userId],
    references: [users.id],
  }),
}));

export const purchaseHistoryRelations = relations(purchaseHistory, ({ one, many }) => ({
  buyer: one(users, {
    fields: [purchaseHistory.buyerId],
    references: [users.id],
  }),
  seller: one(users, {
    fields: [purchaseHistory.sellerId],
    references: [users.id],
  }),
  item: one(items, {
    fields: [purchaseHistory.itemId],
    references: [items.id],
  }),
  review: many(reviews),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  reviewer: one(users, {
    fields: [reviews.reviewerId],
    references: [users.id],
    relationName: "reviewsGiven",
  }),
  reviewedUser: one(users, {
    fields: [reviews.reviewedUserId],
    references: [users.id],
    relationName: "reviewsReceived",
  }),
  purchase: one(purchaseHistory, {
    fields: [reviews.purchaseId],
    references: [purchaseHistory.id],
  }),
}));

// Insert schemas
export const insertItemSchema = createInsertSchema(items).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export const insertCommunityPostSchema = createInsertSchema(communityPosts).omit({
  id: true,
  createdAt: true,
  likesCount: true,
  commentsCount: true,
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type Item = typeof items.$inferSelect;
export type InsertItem = z.infer<typeof insertItemSchema>;
export type Conversation = typeof conversations.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type MessageReaction = typeof messageReactions.$inferSelect;
export type InsertMessageReaction = typeof messageReactions.$inferInsert;
export type CommunityPost = typeof communityPosts.$inferSelect;
export type InsertCommunityPost = z.infer<typeof insertCommunityPostSchema>;
export type SavedItem = typeof savedItems.$inferSelect;
export type PurchaseHistory = typeof purchaseHistory.$inferSelect;
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;
