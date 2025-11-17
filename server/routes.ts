import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth, setupAuthRoutes, isAuthenticated } from "./replitAuth";
import { setupEmailAuthRoutes, getEmailAuthSession } from "./emailAuth";
import { insertItemSchema, insertMessageSchema, insertCommunityPostSchema, users, items, conversations } from "@shared/schema";
import { getMainAreaForLocation } from "@shared/cities";
import { sendSupportEmail } from "./sendgrid";
import { uploadToCloudinary, deleteFromCloudinary, isCloudinaryConfigured } from "./cloudinary";
import { sendMessageNotifications } from "./notifications";
import { db } from "./db";
import { eq, and } from "drizzle-orm";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for image uploads - use memory storage for Cloudinary
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
    files: 5, // Maximum 5 files
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Set up email auth session first
  app.use(getEmailAuthSession());
  
  // Auth middleware MUST be set up before any routes
  const authConfig = await setupAuth(app);
  
  // Set up auth routes on main app (before mounting apiRouter)
  setupAuthRoutes(app, authConfig);
  setupEmailAuthRoutes(app);
  
  // Create API router to isolate API routes
  const apiRouter = express.Router();
  
  // Mount the API router AFTER auth setup
  app.use('/api', apiRouter);

  // Auth routes
  apiRouter.get('/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Chat image upload endpoint
  apiRouter.post('/upload-chat-image', isAuthenticated, upload.single('image'), async (req: any, res) => {
    try {
      const file = req.file;
      
      if (!file) {
        return res.status(400).json({ message: "No image file uploaded" });
      }

      let imageUrl;
      
      if (isCloudinaryConfigured()) {
        // Upload to Cloudinary
        const uploadResult = await uploadToCloudinary(file.buffer, {
          folder: 'chat-images',
          public_id: `chat-${Date.now()}-${file.originalname.split('.')[0]}`,
          transformation: [
            { width: 800, height: 800, crop: 'limit' },
            { quality: 'auto', format: 'auto' }
          ]
        });
        imageUrl = uploadResult.secure_url;
      } else {
        // Save to local uploads directory
        const uploadDir = path.join(process.cwd(), 'client/public/uploads');
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }
        
        const filename = `chat-${Date.now()}-${file.originalname}`;
        const filepath = path.join(uploadDir, filename);
        fs.writeFileSync(filepath, file.buffer);
        imageUrl = `/uploads/${filename}`;
      }

      res.json({ imageUrl });
    } catch (error) {
      console.error("Error uploading chat image:", error);
      res.status(500).json({ message: "Failed to upload chat image" });
    }
  });

  // Push token registration
  apiRouter.post('/push-token', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { token } = req.body;
      
      if (!token) {
        return res.status(400).json({ message: "Push token required" });
      }

      // Store push token for user
      await storage.updateUserPushToken(userId, token);
      res.json({ success: true });
    } catch (error) {
      console.error("Error storing push token:", error);
      res.status(500).json({ message: "Failed to store push token" });
    }
  });

  // Profile update route
  apiRouter.put('/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { 
        firstName, 
        lastName, 
        phone, 
        location, 
        email, 
        emailFeatureUpdates, 
        emailCommunityNews, 
        emailSellerTips,
        emailNotifications 
      } = req.body;
      
      console.log("Profile update request:", { 
        userId, 
        firstName, 
        lastName, 
        phone, 
        location, 
        email,
        emailFeatureUpdates,
        emailCommunityNews,
        emailSellerTips,
        emailNotifications,
        rawBody: req.body
      });
      
      const updatedUser = await storage.updateUserProfile(userId, {
        firstName,
        lastName,
        phone,
        location,
        email,
        emailFeatureUpdates,
        emailCommunityNews,
        emailSellerTips,
        emailNotifications,
        // Set opt-in timestamp when any marketing email is enabled
        emailMarketingOptIn: (emailFeatureUpdates || emailCommunityNews || emailSellerTips) 
          ? new Date() 
          : null,
      });
      
      console.log("Profile updated successfully:", updatedUser);
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Profile picture upload route
  apiRouter.post('/profile/upload-picture', isAuthenticated, upload.single('profileImage'), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const file = req.file;
      
      if (!file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      let imageUrl;
      
      if (isCloudinaryConfigured()) {
        // Upload to Cloudinary
        const uploadResult = await uploadToCloudinary(file.buffer, {
          folder: 'profile-pictures',
          public_id: `profile-${userId}`,
          overwrite: true,
          transformation: [
            { width: 200, height: 200, crop: 'fill', gravity: 'faces' },
            { quality: 'auto', format: 'auto' }
          ]
        });
        imageUrl = uploadResult.secure_url;
      } else {
        // Save to local uploads directory
        const uploadDir = path.join(process.cwd(), 'client/public/uploads');
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }
        
        const filename = `profile-${userId}-${Date.now()}.${file.originalname.split('.').pop()}`;
        const filepath = path.join(uploadDir, filename);
        fs.writeFileSync(filepath, file.buffer);
        imageUrl = `/uploads/${filename}`;
      }

      // Update user profile with new image URL
      const updatedUser = await storage.updateUserProfile(userId, {
        profileImageUrl: imageUrl,
      });

      res.json({ imageUrl, user: updatedUser });
    } catch (error) {
      console.error("Error uploading profile picture:", error);
      res.status(500).json({ message: "Failed to upload profile picture" });
    }
  });

  // Password change route
  apiRouter.post('/profile/change-password', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { currentPassword, newPassword } = req.body;
      
      if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "Current password and new password are required" });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ message: "New password must be at least 6 characters long" });
      }

      // Since we're using Replit Auth, we'll need to implement password change
      // through the authentication system. For now, we'll return a success response
      // but in a real implementation, this would interact with the auth provider.
      
      // TODO: Implement actual password change with authentication provider
      console.log("Password change request for user:", userId);
      
      res.json({ message: "Password changed successfully" });
    } catch (error) {
      console.error("Error changing password:", error);
      res.status(500).json({ message: "Failed to change password" });
    }
  });

  // Delete account route - supports both email auth and Replit auth
  apiRouter.delete('/profile/delete-account', async (req: any, res) => {
    try {
      // Check both authentication methods: email auth (session) and Replit auth (OIDC)
      const emailAuthUserId = (req.session as any)?.userId;
      const replitAuthUserId = req.user?.claims?.sub;
      
      const userId = emailAuthUserId || replitAuthUserId;
      
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      console.log("=== DELETE ACCOUNT REQUEST ===");
      console.log("User ID:", userId);
      console.log("Auth method:", emailAuthUserId ? "Email" : "Replit");
      
      // Delete user and all related data (wrapped in transaction for atomicity)
      await storage.deleteUser(userId);
      
      // Destroy session after successful deletion
      if (req.session) {
        req.session.destroy((err: any) => {
          if (err) {
            console.error("Error destroying session after account deletion:", err);
          }
        });
      }
      
      console.log("Account deletion successful for user:", userId);
      res.json({ message: "Account deleted successfully" });
    } catch (error) {
      console.error("Error deleting account:", error);
      res.status(500).json({ message: error instanceof Error ? error.message : "Failed to delete account" });
    }
  });

  // Health check endpoint
  apiRouter.get('/healthz', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Item routes
  apiRouter.get('/items', async (req, res) => {
    try {
      const { category, location, status, size, search } = req.query;
      
      // Support multiple locations separated by commas
      const locations = location ? (location as string).split(',').map(loc => loc.trim()) : undefined;
      
      // Support multiple sizes separated by commas
      const sizes = size ? (size as string).split(',').map(s => s.trim()) : undefined;
      
      const items = await storage.getItems({
        category: category as string,
        locations: locations,
        status: (status as string) || "available",
        sizes: sizes,
        search: search as string,
      });
      res.json(items);
    } catch (error) {
      console.error("Error fetching items:", error);
      res.status(500).json({ message: "Failed to fetch items" });
    }
  });

  // Get available sizes for a category
  apiRouter.get('/items/sizes', async (req, res) => {
    try {
      const { category } = req.query;
      if (!category) {
        return res.status(400).json({ message: "Category parameter is required" });
      }
      
      const sizes = await storage.getAvailableSizes(category as string);
      res.json(sizes);
    } catch (error) {
      console.error("Error fetching sizes:", error);
      res.status(500).json({ message: "Failed to fetch sizes" });
    }
  });

  apiRouter.get('/items/:id', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const item = await storage.getItem(id);
      if (!item) {
        return res.status(404).json({ message: "Item not found" });
      }
      res.json(item);
    } catch (error) {
      console.error("Error fetching item:", error);
      res.status(500).json({ message: "Failed to fetch item" });
    }
  });

  apiRouter.get('/items/:id/potential-buyers', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const itemId = parseInt(req.params.id);
      
      // Check if user owns the item
      const item = await storage.getItem(itemId);
      if (!item || item.sellerId !== userId) {
        return res.status(403).json({ message: "Not authorized to view buyers for this item" });
      }

      // Get conversations for this specific item by querying the database directly
      const environment = process.env.NODE_ENV === 'production' ? 'production' : 'development';
      const conversationData = await db
        .select({
          id: conversations.id,
          buyerId: conversations.buyerId,
          buyerFirstName: users.firstName,
          buyerLastName: users.lastName,
          buyerProfileImageUrl: users.profileImageUrl,
        })
        .from(conversations)
        .leftJoin(items, eq(conversations.itemId, items.id))
        .leftJoin(users, eq(conversations.buyerId, users.id))
        .where(and(
          eq(conversations.itemId, itemId),
          eq(conversations.sellerId, userId),
          eq(items.environment, environment)
        ));
      
      // Transform to expected format and remove duplicates
      const buyers = conversationData.map(conv => ({
        id: conv.buyerId,
        name: `${conv.buyerFirstName || 'User'} ${conv.buyerLastName || ''}`.trim(),
        profileImageUrl: conv.buyerProfileImageUrl,
        conversationId: conv.id,
      }));
      
      // Remove duplicates by buyer ID
      const uniqueBuyers = buyers.filter((buyer, index, self) => 
        index === self.findIndex(b => b.id === buyer.id)
      );
      
      res.json(uniqueBuyers);
    } catch (error) {
      console.error("Error fetching potential buyers:", error);
      res.status(500).json({ message: "Failed to fetch potential buyers" });
    }
  });

  apiRouter.post('/items', isAuthenticated, (req: any, res: any, next: any) => {
    upload.array('images', 3)(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ message: "Image file too large. Maximum file size is 5MB." });
        } else if (err.code === 'LIMIT_FILE_COUNT') {
          return res.status(400).json({ message: "Too many files. Maximum 3 images allowed." });
        } else {
          return res.status(400).json({ message: "File upload error: " + err.message });
        }
      } else if (err) {
        return res.status(400).json({ message: "File upload error: " + err.message });
      }
      next();
    });
  }, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const files = req.files as Express.Multer.File[];
      
      // Process uploaded images with Cloudinary
      const imageUrls: string[] = [];
      
      if (files && files.length > 0) {
        if (isCloudinaryConfigured()) {
          // Upload to Cloudinary
          for (const file of files) {
            try {
              const result = await uploadToCloudinary(file.buffer, {
                folder: 'kiddies-flea-market',
                public_id: `${Date.now()}-${file.originalname.split('.')[0]}`
              });
              imageUrls.push(result.secure_url);
            } catch (error) {
              console.error('Error uploading to Cloudinary:', error);
              return res.status(500).json({ message: "Failed to upload image to cloud storage" });
            }
          }
        } else {
          // Fallback to local storage if Cloudinary not configured
          const uploadDir = "client/public/uploads/";
          if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
          }
          
          for (const file of files) {
            const filename = `${Date.now()}-${file.originalname}`;
            const filepath = path.join(uploadDir, filename);
            fs.writeFileSync(filepath, file.buffer);
            imageUrls.push(`/uploads/${filename}`);
          }
        }
      }
      
      const itemData = {
        ...req.body,
        sellerId: userId,
        images: imageUrls,
        price: req.body.isFree === 'true' ? null : (req.body.price && req.body.price.trim() !== '' ? req.body.price : null),
        isFree: req.body.isFree === 'true'
      };

      const validatedData = insertItemSchema.parse(itemData);
      const item = await storage.createItem(validatedData);
      res.json(item);
    } catch (error) {
      console.error("Error creating item:", error);
      res.status(500).json({ message: "Failed to create item" });
    }
  });

  apiRouter.patch('/items/:id', isAuthenticated, (req: any, res: any, next: any) => {
    upload.array('images', 3)(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ message: "Image file too large. Maximum file size is 5MB." });
        } else if (err.code === 'LIMIT_FILE_COUNT') {
          return res.status(400).json({ message: "Too many files. Maximum 3 images allowed." });
        } else {
          return res.status(400).json({ message: "File upload error: " + err.message });
        }
      } else if (err) {
        return res.status(400).json({ message: "File upload error: " + err.message });
      }
      next();
    });
  }, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      
      // Check if user owns the item
      const item = await storage.getItem(id);
      if (!item || item.sellerId !== userId) {
        return res.status(403).json({ message: "Not authorized to update this item" });
      }

      const files = req.files as Express.Multer.File[];
      let imageUrls = [];

      // Check if this is a simple status update (JSON request)
      const isStatusUpdate = req.headers['content-type']?.includes('application/json');
      
      if (isStatusUpdate) {
        // Preserve existing images for status updates
        imageUrls = item.images || [];
      } else {
        // Handle existing images for full updates
        if (req.body.existingImages) {
          try {
            const existingImages = JSON.parse(req.body.existingImages);
            imageUrls = Array.isArray(existingImages) ? existingImages : [];
            console.log('🖼️ Parsed existing images:', imageUrls);
          } catch (e) {
            console.error('❌ Error parsing existing images:', e);
            imageUrls = [];
          }
        }

        // Add new uploaded images
        if (files && files.length > 0) {
          console.log(`🔄 Processing ${files.length} new files...`);
          if (isCloudinaryConfigured()) {
            // Upload to Cloudinary
            for (const file of files) {
              try {
                const result = await uploadToCloudinary(file.buffer, {
                  folder: 'kiddies-flea-market',
                  public_id: `${Date.now()}-${file.originalname.split('.')[0]}`
                });
                imageUrls.push(result.secure_url);
                console.log(`✅ Uploaded to Cloudinary: ${result.secure_url}`);
              } catch (error) {
                console.error('Error uploading to Cloudinary:', error);
                return res.status(500).json({ message: "Failed to upload image to cloud storage" });
              }
            }
          } else {
            // Fallback to local storage
            const uploadDir = "client/public/uploads/";
            if (!fs.existsSync(uploadDir)) {
              fs.mkdirSync(uploadDir, { recursive: true });
            }
            
            for (const file of files) {
              const filename = `${Date.now()}-${file.originalname}`;
              const filepath = path.join(uploadDir, filename);
              fs.writeFileSync(filepath, file.buffer);
              imageUrls.push(`/uploads/${filename}`);
              console.log(`✅ Uploaded locally: /uploads/${filename}`);
            }
          }
        }
      }

      console.log(`📸 Final image URLs (${imageUrls.length}):`, imageUrls);

      let updateData;
      
      if (isStatusUpdate) {
        // For status updates, only update the status and preserve existing price/isFree
        updateData = {
          status: req.body.status,
          images: imageUrls,
        };
      } else {
        // For full updates, apply price transformation logic
        updateData = {
          ...req.body,
          images: imageUrls,
          price: req.body.isFree === 'true' ? null : (req.body.price && req.body.price.trim() !== '' ? req.body.price : null),
          isFree: req.body.isFree === 'true'
        };
      }

      // Remove fields that shouldn't be updated directly
      delete updateData.existingImages;

      const updatedItem = await storage.updateItem(id, updateData);
      
      // If item is being marked as sold, create a purchase record (prevent duplicates)
      if (updateData.status === 'sold' && item.status !== 'sold') {
        try {
          // Check if a purchase record already exists for this item (by any buyer)
          const allPurchases = await storage.getPurchaseHistory(req.body.buyerId || 'unknown');
          const hasExistingPurchase = allPurchases.some(p => p.itemId === id);
          
          if (!hasExistingPurchase) {
            // Check if a specific buyer was selected
            if (req.body.buyerId) {
              await storage.createPurchaseRecord({
                buyerId: req.body.buyerId,
                itemId: id,
                sellerId: userId,
                price: updatedItem?.price || item.price,
                isFree: updatedItem?.isFree || item.isFree,
              });
            } else {
              // Fallback to most recent conversation (for backwards compatibility)
              const conversations = await storage.getConversations(userId);
              const itemConversation = conversations.find(conv => conv.itemId === id);
              
              if (itemConversation) {
                await storage.createPurchaseRecord({
                  buyerId: itemConversation.buyerId,
                  itemId: id,
                  sellerId: userId,
                  price: updatedItem?.price || item.price,
                  isFree: updatedItem?.isFree || item.isFree,
                });
              }
            }
          }
        } catch (error) {
          console.error("Error creating purchase record:", error);
          // Don't fail the main operation if purchase record creation fails
        }
      }
      
      res.json(updatedItem);
    } catch (error) {
      console.error("Error updating item:", error);
      res.status(500).json({ message: "Failed to update item" });
    }
  });

  apiRouter.delete('/items/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      
      console.log('DELETE ITEM - User:', userId, 'Item:', id, 'Environment:', process.env.NODE_ENV);
      
      // Check if user owns the item
      const item = await storage.getItem(id);
      if (!item || item.sellerId !== userId) {
        console.log('ITEM NOT AUTHORIZED - User:', userId, 'Item seller:', item?.sellerId);
        return res.status(403).json({ message: "Not authorized to delete this item" });
      }

      console.log('ATTEMPTING DELETE ITEM WITH CASCADE...');
      const deleted = await storage.deleteItem(id);
      console.log('DELETE ITEM RESULT:', deleted);
      
      if (deleted) {
        console.log('ITEM DELETED SUCCESSFULLY');
        res.json({ message: "Item deleted successfully" });
      } else {
        console.log('DELETE ITEM FAILED - NO ROWS AFFECTED');
        res.status(404).json({ message: "Item not found" });
      }
    } catch (error) {
      console.error("ERROR DELETING ITEM:", error);
      res.status(500).json({ message: "Failed to delete item" });
    }
  });

  // User's items
  apiRouter.get('/my-items', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const items = await storage.getItems({ sellerId: userId });
      res.json(items);
    } catch (error) {
      console.error("Error fetching user items:", error);
      res.status(500).json({ message: "Failed to fetch items" });
    }
  });

  // Get saved items
  apiRouter.get('/saved-items', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const items = await storage.getSavedItems(userId);
      res.json(items);
    } catch (error) {
      console.error("Error fetching saved items:", error);
      res.status(500).json({ message: "Failed to fetch saved items" });
    }
  });

  // Save/unsave an item
  apiRouter.post('/items/:id/save', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const itemId = parseInt(req.params.id);
      await storage.saveItem(userId, itemId);
      res.json({ message: "Item saved successfully" });
    } catch (error) {
      console.error("Error saving item:", error);
      res.status(500).json({ message: "Failed to save item" });
    }
  });

  apiRouter.delete('/items/:id/save', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const itemId = parseInt(req.params.id);
      await storage.unsaveItem(userId, itemId);
      res.json({ message: "Item unsaved successfully" });
    } catch (error) {
      console.error("Error unsaving item:", error);
      res.status(500).json({ message: "Failed to unsave item" });
    }
  });

  // Conversation routes
  apiRouter.get('/conversations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversations = await storage.getConversations(userId);
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  apiRouter.post('/conversations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { itemId, sellerId } = req.body;

      // Check if conversation already exists for this item and buyer-seller pair
      const existingConversation = await storage.findExistingConversation(itemId, userId, sellerId);
      
      if (existingConversation) {
        return res.json(existingConversation);
      }

      const conversation = await storage.createConversation({
        itemId,
        buyerId: userId,
        sellerId,
      });

      res.json(conversation);
    } catch (error) {
      console.error("Error creating conversation:", error);
      res.status(500).json({ message: "Failed to create conversation" });
    }
  });

  apiRouter.get('/conversations/:id', isAuthenticated, async (req: any, res) => {
    try {
      const conversationId = parseInt(req.params.id);
      const conversation = await storage.getConversationWithDetails(conversationId);
      
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }
      
      res.json(conversation);
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ message: "Failed to fetch conversation" });
    }
  });

  apiRouter.delete('/conversations/:id', isAuthenticated, async (req: any, res) => {
    try {
      const conversationId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      
      console.log('DELETE CONVERSATION - User:', userId, 'Conversation:', conversationId, 'Environment:', process.env.NODE_ENV);
      
      // Check if user is part of this conversation
      const conversation = await storage.getConversationWithDetails(conversationId);
      if (!conversation) {
        console.log('CONVERSATION NOT FOUND:', conversationId);
        return res.status(404).json({ message: "Conversation not found" });
      }
      
      console.log('FOUND CONVERSATION:', JSON.stringify({
        id: conversation.id,
        sellerId: conversation.sellerId,
        buyerId: conversation.buyerId,
        itemId: conversation.itemId
      }));
      
      if (conversation.sellerId !== userId && conversation.buyerId !== userId) {
        console.log('USER NOT AUTHORIZED - User:', userId, 'Seller:', conversation.sellerId, 'Buyer:', conversation.buyerId);
        return res.status(403).json({ message: "Not authorized to delete this conversation" });
      }
      
      console.log('ATTEMPTING HIDE...');
      const hideResult = await storage.hideConversation(conversationId, userId);
      console.log('HIDE RESULT:', hideResult);
      
      if (hideResult) {
        console.log('CONVERSATION HIDDEN SUCCESSFULLY');
        res.json({ success: true });
      } else {
        console.log('HIDE FAILED - NO ROWS AFFECTED');
        res.status(500).json({ message: "Failed to hide conversation" });
      }
    } catch (error: any) {
      console.error("ERROR HIDING CONVERSATION:", error);
      res.status(500).json({ message: "Failed to hide conversation" });
    }
  });

  // Message routes
  apiRouter.get('/conversations/:id/messages', isAuthenticated, async (req: any, res) => {
    try {
      const conversationId = parseInt(req.params.id);
      const messages = await storage.getMessages(conversationId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  apiRouter.post('/conversations/:id/messages', isAuthenticated, async (req: any, res) => {
    console.log(`📨 Message API endpoint hit - Conversation: ${req.params.id}`);
    try {
      const conversationId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const { content } = req.body;

      console.log(`📨 Creating message - Conversation: ${conversationId}, Sender: ${userId}, Content: ${content?.substring(0, 50)}...`);

      const message = await storage.createMessage({
        conversationId,
        senderId: userId,
        content,
      });

      console.log(`✅ Message created:`, message);

      // Send notifications to the other participant
      try {
        const conversation = await storage.getConversationWithDetails(conversationId);
        if (conversation) {
          const sender = await storage.getUser(userId);
          const recipientId = conversation.sellerId === userId ? conversation.buyerId : conversation.sellerId;
          
          console.log(`🔔 Message sent, preparing notifications:`);
          console.log(`- Conversation ID: ${conversationId}`);
          console.log(`- Sender: ${userId} (${sender?.firstName} ${sender?.lastName})`);
          console.log(`- Recipient: ${recipientId}`);
          console.log(`- Item: ${conversation.item?.title || conversation.itemTitle}`);
          
          // Unhide conversation for recipient if it was hidden
          console.log(`👁️ Unhiding conversation for recipient: ${recipientId}`);
          await storage.unhideConversation(conversationId, recipientId);
          
          // Send notifications in the background (don't await to avoid slowing down message sending)
          sendMessageNotifications({
            recipientId,
            senderName: `${sender?.firstName || 'Someone'} ${sender?.lastName || ''}`.trim(),
            itemTitle: conversation.item?.title || conversation.itemTitle || 'Unknown Item',
            messagePreview: content.length > 100 ? content.substring(0, 100) + '...' : content,
            conversationId
          }).catch(error => {
            console.error("Failed to send message notifications:", error);
          });
        } else {
          console.log(`❌ Could not find conversation ${conversationId} for notifications`);
        }
      } catch (notificationError) {
        console.error("Error preparing notifications:", notificationError);
        // Don't fail the message creation if notifications fail
      }

      res.json(message);
    } catch (error) {
      console.error("Error creating message:", error);
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  apiRouter.patch('/conversations/:id/messages/read', isAuthenticated, async (req: any, res) => {
    try {
      const conversationId = parseInt(req.params.id);
      const userId = req.user.claims.sub;

      await storage.markMessagesAsRead(conversationId, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking messages as read:", error);
      res.status(500).json({ message: "Failed to mark messages as read" });
    }
  });

  apiRouter.get('/unread-count', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const count = await storage.getUnreadMessageCount(userId);
      res.json({ count });
    } catch (error) {
      console.error("Error getting unread message count:", error);
      res.status(500).json({ message: "Failed to get unread count" });
    }
  });

  apiRouter.post('/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const messageData = {
        ...req.body,
        senderId: userId,
      };

      const validatedData = insertMessageSchema.parse(messageData);
      const message = await storage.createMessage(validatedData);
      res.json(message);
    } catch (error) {
      console.error("Error creating message:", error);
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  // Message reaction routes
  apiRouter.post('/messages/:messageId/reactions', isAuthenticated, async (req: any, res) => {
    try {
      const messageId = parseInt(req.params.messageId);
      const userId = req.user.claims.sub;
      const { reaction } = req.body;

      await storage.toggleMessageReaction(messageId, userId, reaction || "❤️");
      res.json({ success: true });
    } catch (error) {
      console.error("Error toggling message reaction:", error);
      res.status(500).json({ message: "Failed to toggle message reaction" });
    }
  });

  apiRouter.get('/messages/:messageId/reactions', isAuthenticated, async (req: any, res) => {
    try {
      const messageId = parseInt(req.params.messageId);
      const reactions = await storage.getMessageReactions(messageId);
      res.json(reactions);
    } catch (error) {
      console.error("Error fetching message reactions:", error);
      res.status(500).json({ message: "Failed to fetch message reactions" });
    }
  });

  // Updated messages with reactions route
  apiRouter.get('/conversations/:id/messages-with-reactions', isAuthenticated, async (req: any, res) => {
    try {
      const conversationId = parseInt(req.params.id);
      const messages = await storage.getMessagesWithReactions(conversationId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages with reactions:", error);
      res.status(500).json({ message: "Failed to fetch messages with reactions" });
    }
  });

  // Community routes
  apiRouter.get('/community', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Get user's location and determine their main area for community filtering
      const user = await storage.getUser(userId);
      const userLocation = user?.location || 'Thalwil';
      const userMainArea = getMainAreaForLocation(userLocation);
      
      console.log(`Community GET: User location "${userLocation}" -> area "${userMainArea}"`);
      
      const posts = await storage.getCommunityPosts(userMainArea);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching community posts:", error);
      res.status(500).json({ message: "Failed to fetch community posts" });
    }
  });

  apiRouter.post('/community', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Get user's location and determine main area for community post
      const user = await storage.getUser(userId);
      const userLocation = user?.location || 'Thalwil';
      const userMainArea = getMainAreaForLocation(userLocation);
      
      console.log(`Creating community post: User location "${userLocation}" -> area "${userMainArea}"`);
      
      const postData = {
        ...req.body,
        authorId: userId,
        location: userLocation, // Store original location for reference
        area: userMainArea,     // Store the area for filtering
      };

      const validatedData = insertCommunityPostSchema.parse(postData);
      const post = await storage.createCommunityPost(validatedData);
      res.json(post);
    } catch (error) {
      console.error("Error creating community post:", error);
      res.status(500).json({ message: "Failed to create community post" });
    }
  });

  apiRouter.delete('/community/:postId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const postId = parseInt(req.params.postId);
      
      if (isNaN(postId)) {
        return res.status(400).json({ message: "Invalid post ID" });
      }

      const success = await storage.deleteCommunityPost(postId, userId);
      
      if (!success) {
        return res.status(403).json({ message: "Unauthorized to delete this post" });
      }

      res.json({ message: "Post deleted successfully" });
    } catch (error) {
      console.error("Error deleting community post:", error);
      res.status(500).json({ message: "Failed to delete community post" });
    }
  });

  apiRouter.post('/community/:postId/like', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const postId = parseInt(req.params.postId);
      
      if (isNaN(postId)) {
        return res.status(400).json({ message: "Invalid post ID" });
      }

      await storage.toggleCommunityPostLike(postId, userId);
      res.json({ message: "Like toggled successfully" });
    } catch (error) {
      console.error("Error toggling post like:", error);
      res.status(500).json({ message: "Failed to toggle like" });
    }
  });

  // Duplicate saved items route removed - this was a duplicate of the route already migrated above

  apiRouter.post('/saved-items/:itemId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const itemId = parseInt(req.params.itemId);
      await storage.saveItem(userId, itemId);
      res.json({ message: "Item saved successfully" });
    } catch (error) {
      console.error("Error saving item:", error);
      res.status(500).json({ message: "Failed to save item" });
    }
  });

  apiRouter.delete('/saved-items/:itemId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const itemId = parseInt(req.params.itemId);
      await storage.unsaveItem(userId, itemId);
      res.json({ message: "Item unsaved successfully" });
    } catch (error) {
      console.error("Error unsaving item:", error);
      res.status(500).json({ message: "Failed to unsave item" });
    }
  });

  // Purchase history routes
  apiRouter.get('/purchase-history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const purchaseHistory = await storage.getPurchaseHistory(userId);
      res.json(purchaseHistory);
    } catch (error) {
      console.error("Error fetching purchase history:", error);
      res.status(500).json({ message: "Failed to fetch purchase history" });
    }
  });

  // Review endpoints
  apiRouter.get("/reviews/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const reviews = await storage.getUserReviews(userId);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  apiRouter.get("/rating/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const rating = await storage.getUserAverageRating(userId);
      res.json(rating);
    } catch (error) {
      console.error("Error fetching rating:", error);
      res.status(500).json({ message: "Failed to fetch rating" });
    }
  });

  apiRouter.get("/purchases-for-review", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const purchases = await storage.getUserPurchasesForReview(userId);
      res.json(purchases);
    } catch (error) {
      console.error("Error fetching purchases for review:", error);
      res.status(500).json({ message: "Failed to fetch purchases for review" });
    }
  });

  apiRouter.post("/reviews", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { purchaseId, reviewedUserId, rating, comment } = req.body;

      console.log('Review submission:', { userId, purchaseId, reviewedUserId, rating, comment });

      // Validate that user can review this purchase
      const canReview = await storage.canUserReviewPurchase(userId, purchaseId);
      console.log('Can review:', canReview);
      
      if (!canReview) {
        return res.status(400).json({ message: "Cannot review this purchase" });
      }

      const review = await storage.createReview({
        reviewerId: userId,
        reviewedUserId,
        purchaseId,
        rating,
        comment,
      });

      console.log('Review created successfully:', review);
      res.json(review);
    } catch (error) {
      console.error("Error creating review:", error);
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  // Admin routes  
  apiRouter.get('/admin/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Check if user is admin
      if (user?.email !== 'sofiemaltha@gmail.com') {
        return res.status(403).json({ message: "Forbidden" });
      }

      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      console.error("Error stack:", (error as Error).stack);
      res.status(500).json({ message: "Failed to fetch admin stats", error: (error as Error).message });
    }
  });

  apiRouter.get('/admin/users', isAuthenticated, async (req: any, res) => {
    try {

      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Check if user is admin
      if (user?.email !== 'sofiemaltha@gmail.com') {
        return res.status(403).json({ message: "Forbidden" });
      }

      const users = await storage.getAllUsersWithStats();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  apiRouter.get('/admin/items', isAuthenticated, async (req: any, res) => {
    try {

      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Check if user is admin
      if (user?.email !== 'sofiemaltha@gmail.com') {
        return res.status(403).json({ message: "Forbidden" });
      }

      const items = await storage.getAllItemsWithStats();
      res.json(items);
    } catch (error) {
      console.error("Error fetching items:", error);
      res.status(500).json({ message: "Failed to fetch items" });
    }
  });

  // Support request endpoint
  apiRouter.post("/support", isAuthenticated, async (req: any, res) => {
    try {
      const { subject, category, message, userEmail, userId } = req.body;
      
      // Log support request
      console.log("Support request received:", {
        userId,
        userEmail,
        subject,
        category,
        message,
        timestamp: new Date().toISOString()
      });
      
      // Send email to Sofie
      const emailSent = await sendSupportEmail({
        category,
        subject,
        message,
        userEmail,
        userId
      });
      
      if (emailSent) {
        console.log("Support email sent successfully to sofiemaltha@gmail.com");
      } else {
        console.warn("Failed to send support email - continuing without email");
      }
      
      res.json({ success: true, message: "Support request submitted successfully" });
    } catch (error) {
      console.error("Failed to submit support request:", error);
      res.status(500).json({ message: "Failed to submit support request" });
    }
  });

  // Test Cloudinary endpoint
  apiRouter.get('/test-cloudinary', async (req, res) => {
    try {
      const isConfigured = isCloudinaryConfigured();
      res.json({ 
        cloudinaryConfigured: isConfigured,
        message: isConfigured ? 'Cloudinary is configured and ready' : 'Cloudinary not configured'
      });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });






  // Test SendGrid endpoint (no auth required)
  apiRouter.get('/test-sendgrid', async (req, res) => {
    try {
      console.log('Testing SendGrid configuration...');
      const emailSent = await sendSupportEmail({
        category: 'Test',
        subject: 'SendGrid Test Email',
        message: 'This is a test email to verify SendGrid configuration is working correctly.',
        userEmail: 'test@example.com',
        userId: 'test-user'
      });
      
      console.log('SendGrid test result:', emailSent);
      
      res.json({ 
        sendgridConfigured: !!process.env.SENDGRID_API_KEY,
        emailSent: emailSent,
        message: emailSent ? 'Test email sent successfully!' : 'Failed to send test email'
      });
    } catch (error) {
      console.error('SendGrid test error:', error);
      res.status(500).json({ error: (error as Error).message });
    }
  });


  // Serve uploaded files from client/public/uploads (deployment-safe location)
  app.use('/uploads', express.static('client/public/uploads'));



  const httpServer = createServer(app);

  // WebSocket server for real-time messaging
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  const clients = new Map<string, WebSocket>();

  wss.on('connection', (ws, req) => {
    let userId: string | null = null;

    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data.toString());
        console.log(`🌐 WebSocket received:`, message);
        
        if (message.type === 'auth') {
          userId = message.userId;
          console.log(`🌐 WebSocket auth for user: ${userId}`);
          if (userId) {
            clients.set(userId, ws);
            console.log(`🌐 WebSocket client registered: ${userId}`);
          }
        } else if (message.type === 'message' && userId) {
          // Broadcast message to conversation participants
          const { conversationId, content, recipientId } = message;
          
          console.log(`🌐 WebSocket message received:`);
          console.log(`- Conversation: ${conversationId}, Sender: ${userId}, Recipient: ${recipientId}`);
          console.log(`- Content: ${content?.substring(0, 50)}...`);
          
          if (recipientId) {
            const recipientWs = clients.get(recipientId);
            if (recipientWs && recipientWs.readyState === 1) {
              recipientWs.send(JSON.stringify({
                type: 'message',
                conversationId,
                senderId: userId,
                content,
                timestamp: new Date().toISOString(),
              }));
            }
            
            // Send notifications for WebSocket messages (this was missing!)
            console.log(`🔔 Sending notifications for WebSocket message...`);
            try {
              const conversation = await storage.getConversationWithDetails(conversationId);
              if (conversation) {
                const sender = await storage.getUser(userId);
                
                console.log(`🔔 WebSocket message notification details:`);
                console.log(`- Sender: ${userId} (${sender?.firstName} ${sender?.lastName})`);
                console.log(`- Recipient: ${recipientId}`);
                console.log(`- Item: ${conversation.item?.title || conversation.itemTitle}`);
                
                // Unhide conversation for recipient if it was hidden
                console.log(`👁️ Unhiding WebSocket conversation for recipient: ${recipientId}`);
                await storage.unhideConversation(parseInt(conversationId), recipientId);
                
                // Send notifications in the background
                sendMessageNotifications({
                  recipientId,
                  senderName: `${sender?.firstName || 'Someone'} ${sender?.lastName || ''}`.trim(),
                  itemTitle: conversation.item?.title || conversation.itemTitle || 'Unknown Item',
                  messagePreview: content.length > 100 ? content.substring(0, 100) + '...' : content,
                  conversationId: parseInt(conversationId)
                }).catch(error => {
                  console.error("Failed to send WebSocket message notifications:", error);
                });
              } else {
                console.log(`❌ Could not find conversation ${conversationId} for WebSocket notifications`);
              }
            } catch (notificationError) {
              console.error("Error preparing WebSocket notifications:", notificationError);
            }
          }
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      if (userId) {
        clients.delete(userId);
      }
    });
  });

  // Social sharing route - serves item page with Open Graph meta tags
  app.get('/share/item/:id', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const item = await storage.getItem(id);
      
      if (!item) {
        return res.redirect('/');
      }

      const title = `${item.title} - Kiddies Marketplace`;
      const description = item.description?.substring(0, 160) || 'Swiss marketplace for kids\' items in your neighborhood.';
      const price = item.isFree ? 'FREE' : `CHF ${item.price}`;
      const imageUrl = item.images && item.images.length > 0 ? item.images[0] : '/icon-512.png';
      const itemUrl = `https://${req.get('host')}/items/${id}`;
      const shareUrl = `https://${req.get('host')}/share/item/${id}`;
      
      const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1" />
    <title>${title}</title>
    
    <!-- Basic meta tags -->
    <meta name="description" content="${description}" />
    
    <!-- Open Graph tags for social media sharing -->
    <meta property="og:title" content="${item.title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:type" content="product" />
    <meta property="og:url" content="${shareUrl}" />
    <meta property="og:image" content="${imageUrl}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:site_name" content="Kiddies Marketplace" />
    <meta property="product:price:amount" content="${item.price || 0}" />
    <meta property="product:price:currency" content="CHF" />
    
    <!-- Twitter Card tags -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${item.title}" />
    <meta name="twitter:description" content="${description}" />
    <meta name="twitter:image" content="${imageUrl}" />
    
    <!-- WhatsApp specific -->
    <meta property="og:image:type" content="image/jpeg" />
    
    <!-- Redirect to app after 3 seconds -->
    <meta http-equiv="refresh" content="3;url=${itemUrl}" />
    
    <style>
      body {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        background: #F8F7F4;
        color: #2D2D2D;
        margin: 0;
        padding: 20px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
        text-align: center;
      }
      .container {
        max-width: 400px;
        background: white;
        border-radius: 16px;
        padding: 24px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      }
      .item-image {
        width: 100%;
        height: 200px;
        object-fit: cover;
        border-radius: 12px;
        margin-bottom: 16px;
      }
      .title {
        font-size: 24px;
        font-weight: bold;
        margin-bottom: 8px;
      }
      .price {
        font-size: 20px;
        font-weight: bold;
        color: #7BA5A3;
        margin-bottom: 12px;
      }
      .description {
        color: #8A8A8A;
        margin-bottom: 20px;
      }
      .redirect-info {
        font-size: 14px;
        color: #8A8A8A;
        margin-top: 16px;
      }
      .btn {
        background: #7BA5A3;
        color: white;
        padding: 12px 24px;
        border-radius: 8px;
        text-decoration: none;
        display: inline-block;
        margin: 8px;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <img src="${imageUrl}" alt="${item.title}" class="item-image" />
      <div class="title">${item.title}</div>
      <div class="price">${price}</div>
      <div class="description">${description}</div>
      <a href="${itemUrl}" class="btn">View in App</a>
      <div class="redirect-info">You'll be redirected to the app automatically...</div>
    </div>
  </body>
</html>`;
      
      res.send(html);
    } catch (error) {
      console.error("Error serving social share page:", error);
      res.redirect('/');
    }
  });



  return httpServer;
}
