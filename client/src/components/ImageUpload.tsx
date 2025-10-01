import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Camera, Plus, X } from "lucide-react";

interface ImageUploadProps {
  images: File[];
  onImagesChange: (images: File[]) => void;
  existingImages?: string[];
  onExistingImagesChange?: (images: string[]) => void;
  maxImages?: number;
}

export default function ImageUpload({ 
  images, 
  onImagesChange, 
  existingImages = [], 
  onExistingImagesChange,
  maxImages = 3 
}: ImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    
    // iOS Safari fix: Files from albums may not be immediately available
    // Wait a brief moment for the files to be ready
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const files = Array.from(input.files || []);
    
    if (files.length === 0) {
      return;
    }
    
    const totalImages = existingImages.length + images.length;
    const availableSlots = maxImages - totalImages;
    const newImages = [...images, ...files.slice(0, availableSlots)];
    onImagesChange(newImages);
    
    // Clear the input so the same file can be selected again
    input.value = '';
  };

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    onImagesChange(newImages);
  };

  const removeExistingImage = (index: number) => {
    if (onExistingImagesChange) {
      const newExistingImages = existingImages.filter((_, i) => i !== index);
      onExistingImagesChange(newExistingImages);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const totalImages = existingImages.length + images.length;

  return (
    <div className="grid grid-cols-3 gap-3">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Always show exactly 3 slots */}
      {Array.from({ length: maxImages }, (_, index) => {
        // Check if this slot has an existing image
        const existingImage = existingImages[index];
        // Check if this slot has a new uploaded image (after existing images)
        const newImageIndex = index - existingImages.length;
        const newImage = newImageIndex >= 0 ? images[newImageIndex] : null;
        
        if (existingImage) {
          // Show existing image
          return (
            <div key={`existing-${index}`} className="relative aspect-square">
              <img
                src={existingImage}
                alt={`Existing ${index + 1}`}
                className="w-full h-full object-cover rounded-xl"
              />
              {onExistingImagesChange && (
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="absolute -top-2 -right-2 w-6 h-6 rounded-full p-0"
                  onClick={() => removeExistingImage(index)}
                >
                  <X className="w-3 h-3" />
                </Button>
              )}
            </div>
          );
        } else if (newImage) {
          // Show new uploaded image
          return (
            <div key={`new-${newImageIndex}`} className="relative aspect-square">
              <img
                src={URL.createObjectURL(newImage)}
                alt={`Preview ${index + 1}`}
                className="w-full h-full object-cover rounded-xl"
              />
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="absolute -top-2 -right-2 w-6 h-6 rounded-full p-0"
                onClick={() => removeImage(newImageIndex)}
              >
                <X className="w-3 h-3" />
              </Button>
            </div>
          );
        } else {
          // Show empty slot - camera icon for first slot, plus for others
          const isFirstSlot = index === 0;
          return (
            <button
              key={`empty-${index}`}
              type="button"
              onClick={triggerFileSelect}
              className="aspect-square bg-light-gray/30 rounded-xl flex items-center justify-center hover:bg-light-gray/50 transition-colors group"
            >
              {isFirstSlot ? (
                <div className="text-center">
                  <Camera className="w-8 h-8 text-text-secondary group-hover:text-text-primary transition-colors mx-auto mb-1" />
                  <p className="text-xs text-text-secondary">Add Photo</p>
                </div>
              ) : (
                <Plus className="w-6 h-6 text-text-secondary group-hover:text-text-primary transition-colors" />
              )}
            </button>
          );
        }
      })}
    </div>
  );
}
