import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Camera, Plus, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Camera as CapacitorCamera } from '@capacitor/camera';
import { CameraResultType, CameraSource } from '@capacitor/camera';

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
  const { toast } = useToast();
  const processingRef = useRef(false);
  const fallbackTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const filesReceivedRef = useRef(false);

  // Detect iOS Safari
  const isIOS = () => {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  };

  const validateFile = (file: File): Promise<boolean> => {
    return new Promise((resolve) => {
      // First check: File must have size
      if (!file || file.size === 0) {
        console.log('File validation failed: 0 bytes');
        resolve(false);
        return;
      }

      // Second check: Try to read the file to ensure it's actually accessible
      const reader = new FileReader();
      
      reader.onload = () => {
        console.log('File validation success:', file.name, file.size);
        resolve(true);
      };
      
      reader.onerror = () => {
        console.log('File validation failed: Cannot read file');
        resolve(false);
      };
      
      // Attempt to read just a small portion to verify accessibility
      reader.readAsDataURL(file.slice(0, 1024));
    });
  };

  const processFiles = async (input: HTMLInputElement, eventType: string) => {
    // Prevent double-processing
    if (processingRef.current) {
      console.log('ImageUpload: Already processing, skipping');
      return;
    }
    
    if (!input.files || input.files.length === 0) {
      console.log('ImageUpload: No files to process (event:', eventType, ')');
      return;
    }
    
    // Cancel fallback timeout since files arrived
    if (fallbackTimeoutRef.current) {
      clearTimeout(fallbackTimeoutRef.current);
      fallbackTimeoutRef.current = null;
    }
    filesReceivedRef.current = true;
    
    processingRef.current = true;
    
    const files = Array.from(input.files);
    console.log('ImageUpload: Processing', files.length, 'files from', eventType, 'event');
    
    // Validate all files
    const validationResults = await Promise.all(
      files.map(file => validateFile(file))
    );
    
    const validFiles = files.filter((_, index) => validationResults[index]);
    const invalidCount = files.length - validFiles.length;
    
    console.log('ImageUpload: Validation complete. Valid:', validFiles.length, 'Invalid:', invalidCount);
    
    if (invalidCount > 0) {
      toast({
        title: "Some images couldn't be loaded",
        description: "Please try selecting from 'Recents' or 'Camera Roll' instead of albums. Some cloud photos may not be ready to upload.",
        variant: "destructive",
      });
    }
    
    if (validFiles.length > 0) {
      const totalImages = existingImages.length + images.length;
      const availableSlots = maxImages - totalImages;
      const newImages = [...images, ...validFiles.slice(0, availableSlots)];
      
      console.log('ImageUpload: Adding', newImages.length - images.length, 'new images');
      onImagesChange(newImages);
    }
    
    // Clear the input so the same file can be selected again
    input.value = '';
    
    // Small delay before allowing next processing
    setTimeout(() => {
      processingRef.current = false;
    }, 500);
  };

  // iOS Safari fix: listen to both change AND blur events
  useEffect(() => {
    const input = fileInputRef.current;
    if (!input) return;

    const handleEvent = (e: Event) => {
      console.log('ImageUpload: Event triggered:', e.type);
      processFiles(input, e.type);
    };

    // Add both event listeners
    input.addEventListener('change', handleEvent);
    input.addEventListener('blur', handleEvent);

    return () => {
      input.removeEventListener('change', handleEvent);
      input.removeEventListener('blur', handleEvent);
    };
  }, [images, existingImages, maxImages, onImagesChange]);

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

  const useCapacitorFallback = async () => {
    console.log('ImageUpload: Using Capacitor fallback for iOS');
    try {
      const totalImages = existingImages.length + images.length;
      const availableSlots = maxImages - totalImages;
      
      if (availableSlots <= 0) {
        return;
      }

      // Check if Capacitor Camera is available (only in native app)
      if (!CapacitorCamera.pickImages) {
        console.log('ImageUpload: Capacitor Camera not available (web environment)');
        toast({
          title: "Album selection not available",
          description: "Please select from 'Photos' or 'Recents'. Album selection works in the native app.",
          variant: "destructive",
        });
        return;
      }

      const result = await CapacitorCamera.pickImages({
        quality: 90,
        limit: availableSlots,
      });

      if (result.photos && result.photos.length > 0) {
        // Convert Capacitor photos to File objects
        const filePromises = result.photos.map(async (photo, index) => {
          const response = await fetch(photo.webPath!);
          const blob = await response.blob();
          return new File([blob], `photo-${Date.now()}-${index}.jpg`, { type: 'image/jpeg' });
        });

        const newFiles = await Promise.all(filePromises);
        const validFiles: File[] = [];
        
        // Validate each file
        for (const file of newFiles) {
          const isValid = await validateFile(file);
          if (isValid) {
            validFiles.push(file);
          }
        }

        if (validFiles.length > 0) {
          const newImages = [...images, ...validFiles.slice(0, availableSlots)];
          console.log('ImageUpload: Added', validFiles.length, 'images via Capacitor');
          onImagesChange(newImages);
        }
      }
    } catch (error) {
      console.error('ImageUpload: Capacitor fallback failed', error);
      toast({
        title: "Could not select images",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  const triggerFileSelect = () => {
    filesReceivedRef.current = false;
    fileInputRef.current?.click();
    
    // iOS Safari workaround: If no files received within 750ms, use Capacitor
    if (isIOS()) {
      fallbackTimeoutRef.current = setTimeout(() => {
        if (!filesReceivedRef.current) {
          console.log('ImageUpload: No files received after 750ms, triggering Capacitor fallback');
          useCapacitorFallback();
        }
      }, 750);
    }
  };

  const totalImages = existingImages.length + images.length;

  return (
    <div className="grid grid-cols-3 gap-3">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="absolute opacity-0 w-0 h-0 -z-10"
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
