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

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const totalImages = existingImages.length + images.length;
    const availableSlots = maxImages - totalImages;
    const newImages = [...images, ...files.slice(0, availableSlots)];
    onImagesChange(newImages);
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

      {/* Show "Add Photo" button only when no images exist */}
      {totalImages === 0 && (
        <button
          type="button"
          onClick={triggerFileSelect}
          className="aspect-square bg-light-gray/50 rounded-xl flex items-center justify-center border-2 border-dashed border-primary-teal/30 hover:border-primary-teal/50 transition-colors"
        >
          <div className="text-center">
            <Camera className="w-8 h-8 text-primary-teal mx-auto mb-2" />
            <p className="text-xs text-text-secondary">Add Photo</p>
          </div>
        </button>
      )}

      {/* Existing Images (always show first) */}
      {existingImages.map((imageUrl, index) => (
        <div key={`existing-${index}`} className="relative aspect-square">
          <img
            src={imageUrl}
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
      ))}

      {/* New Image Previews */}
      {images.map((image, index) => (
        <div key={`new-${index}`} className="relative aspect-square">
          <img
            src={URL.createObjectURL(image)}
            alt={`Preview ${index + 1}`}
            className="w-full h-full object-cover rounded-xl"
          />
          <Button
            type="button"
            variant="destructive"
            size="sm"
            className="absolute -top-2 -right-2 w-6 h-6 rounded-full p-0"
            onClick={() => removeImage(index)}
          >
            <X className="w-3 h-3" />
          </Button>
        </div>
      ))}

      {/* Plus signs for remaining slots (when images exist) */}
      {totalImages > 0 && totalImages < maxImages && (
        <button
          type="button"
          onClick={triggerFileSelect}
          className="aspect-square bg-light-gray/30 rounded-xl flex items-center justify-center hover:bg-light-gray/50 transition-colors"
        >
          <Plus className="w-6 h-6 text-text-secondary" />
        </button>
      )}

      {/* Additional empty slots - show up to 2 total plus signs */}
      {Array.from({ length: Math.max(0, Math.min(1, maxImages - totalImages - 1)) }).map((_, index) => (
        <div
          key={`empty-${index}`}
          className="aspect-square bg-light-gray/30 rounded-xl flex items-center justify-center"
        >
          <Plus className="w-6 h-6 text-text-secondary" />
        </div>
      ))}
    </div>
  );
}
