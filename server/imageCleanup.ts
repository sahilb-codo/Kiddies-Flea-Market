import fs from 'fs';
import path from 'path';
import { db } from './db';
import { items } from '../shared/schema';
import { sql } from 'drizzle-orm';

/**
 * Utility functions for managing uploaded images and database consistency
 */

export async function findOrphanedImages(): Promise<string[]> {
  // Get all image filenames referenced in database
  const dbImages = await db
    .select({ images: items.images })
    .from(items);
  
  const referencedFiles = new Set<string>();
  dbImages.forEach(item => {
    if (item.images) {
      item.images.forEach(imagePath => {
        const filename = path.basename(imagePath);
        referencedFiles.add(filename);
      });
    }
  });

  // Get all files in uploads directory
  const uploadsDir = 'uploads';
  const uploadedFiles = fs.existsSync(uploadsDir) 
    ? fs.readdirSync(uploadsDir).filter(file => 
        fs.statSync(path.join(uploadsDir, file)).isFile()
      )
    : [];

  // Find orphaned files
  return uploadedFiles.filter(file => !referencedFiles.has(file));
}

export async function findMissingImages(): Promise<Array<{itemId: number, title: string, missingImages: string[]}>> {
  const allItems = await db.select().from(items);
  const missingImageItems: Array<{itemId: number, title: string, missingImages: string[]}> = [];

  for (const item of allItems) {
    if (item.images && item.images.length > 0) {
      const missingImages: string[] = [];
      
      for (const imagePath of item.images) {
        const filename = path.basename(imagePath);
        const fullPath = path.join('uploads', filename);
        
        if (!fs.existsSync(fullPath)) {
          missingImages.push(imagePath);
        }
      }
      
      if (missingImages.length > 0) {
        missingImageItems.push({
          itemId: item.id,
          title: item.title,
          missingImages
        });
      }
    }
  }

  return missingImageItems;
}

export async function removeOrphanedImages(): Promise<string[]> {
  const orphanedFiles = await findOrphanedImages();
  const removedFiles: string[] = [];

  for (const filename of orphanedFiles) {
    try {
      const filePath = path.join('uploads', filename);
      fs.unlinkSync(filePath);
      removedFiles.push(filename);
      console.log(`Removed orphaned image: ${filename}`);
    } catch (error) {
      console.error(`Failed to remove orphaned image ${filename}:`, error);
    }
  }

  return removedFiles;
}

export async function clearMissingImageReferences(): Promise<number> {
  const missingImageItems = await findMissingImages();
  let updatedCount = 0;

  for (const item of missingImageItems) {
    // Clear the images array for items with missing images
    await db
      .update(items)
      .set({ images: [] })
      .where(sql`${items.id} = ${item.itemId}`);
    
    updatedCount++;
    console.log(`Cleared missing image references for item: ${item.title} (ID: ${item.itemId})`);
  }

  return updatedCount;
}