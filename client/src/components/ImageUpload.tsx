import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Camera, Plus, X } from "lucide-react";

interface ImageUploadProps {
  images: File[];
  onImagesChange: (images: File[]) => void;
  maxImages?: number;
}

export default function ImageUpload({ images, onImagesChange, maxImages = 5 }: ImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const newImages = [...images, ...files].slice(0, maxImages);
    onImagesChange(newImages);
  };

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    onImagesChange(newImages);
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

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

      {/* Add Photo Button */}
      {images.length < maxImages && (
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

      {/* Image Previews */}
      {images.map((image, index) => (
        <div key={index} className="relative aspect-square">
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

      {/* Empty slots - automatically reduce plus signs as images are added */}
      {Array.from({ length: Math.max(0, Math.min(2, maxImages - images.length)) }).map((_, index) => (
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
