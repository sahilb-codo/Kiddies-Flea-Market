/**
 * Migration script to move existing local images to Cloudinary
 */
import { uploadToCloudinary, isCloudinaryConfigured } from './dist/cloudinary.js';
import { db } from './dist/db.js';
import { items } from './dist/schema.js';
import fs from 'fs';
import path from 'path';

async function migrateImagesToCloudinary() {
  if (!isCloudinaryConfigured()) {
    console.log('Cloudinary is not configured. Skipping migration.');
    return;
  }

  console.log('Starting migration of images to Cloudinary...');

  try {
    // Get all items with local images
    const allItems = await db.select().from(items);
    
    let migratedCount = 0;
    let errorCount = 0;

    for (const item of allItems) {
      if (!item.images || item.images.length === 0) {
        continue;
      }

      const newImageUrls = [];
      let itemUpdated = false;

      for (const imagePath of item.images) {
        // Check if image is already on Cloudinary
        if (imagePath.startsWith('https://res.cloudinary.com/')) {
          newImageUrls.push(imagePath);
          continue;
        }

        // Handle local image paths
        if (imagePath.startsWith('/uploads/')) {
          const filename = imagePath.replace('/uploads/', '');
          const localPath = path.join('client/public/uploads/', filename);
          
          if (fs.existsSync(localPath)) {
            try {
              const buffer = fs.readFileSync(localPath);
              const result = await uploadToCloudinary(
                buffer,
                `migrated-${Date.now()}-${filename}`,
                'kiddies-flea-market'
              );
              newImageUrls.push(result.secure_url);
              itemUpdated = true;
              migratedCount++;
              console.log(`✓ Migrated ${filename} to Cloudinary`);
            } catch (error) {
              console.error(`✗ Failed to migrate ${filename}:`, error.message);
              errorCount++;
              // Keep original path as fallback
              newImageUrls.push(imagePath);
            }
          } else {
            console.log(`⚠ Local file not found: ${localPath}`);
            // Remove non-existent image reference
          }
        } else {
          // Keep other image paths as-is
          newImageUrls.push(imagePath);
        }
      }

      // Update item with new image URLs if any were migrated
      if (itemUpdated) {
        await db.update(items)
          .set({ images: newImageUrls })
          .where(items.id.eq(item.id));
        console.log(`✓ Updated item ${item.id} with new image URLs`);
      }
    }

    console.log(`Migration completed: ${migratedCount} images migrated, ${errorCount} errors`);
  } catch (error) {
    console.error('Migration failed:', error);
  }
}

// Run migration if called directly
migrateImagesToCloudinary()
  .then(() => process.exit(0))
  .catch(error => {
    console.error('Migration failed:', error);
    process.exit(1);
  });

export { migrateImagesToCloudinary };