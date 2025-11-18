import { useState, useRef, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Camera, Plus, X, Image as ImageIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Camera as CapacitorCamera } from '@capacitor/camera';
import { CameraResultType, CameraSource } from '@capacitor/camera';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Capacitor } from '@capacitor/core';
import imageCompression from 'browser-image-compression';

// MODULE-LEVEL SINGLETON: Create ONE file input that lives forever
let globalFileInput: HTMLInputElement | null = null;
let activeChangeHandler: ((e: Event) => void) | null = null;

function getOrCreateGlobalInput(): HTMLInputElement {
  if (!globalFileInput) {
    console.log('🔧 Creating SINGLETON file input (will never be destroyed)');
    const input = document.createElement('input');
    input.id = 'kiddies-persistent-file-input';
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    input.style.position = 'absolute';
    input.style.opacity = '0';
    input.style.width = '1px';
    input.style.height = '1px';
    input.style.pointerEvents = 'none';
    input.style.top = '-9999px';
    input.setAttribute('aria-hidden', 'true');
    document.body.appendChild(input);
    globalFileInput = input;
  }
  return globalFileInput;
}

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
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { toast } = useToast();
  const processingRef = useRef(false);
  const fallbackTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const filesReceivedRef = useRef(false);
  const [showActionSheet, setShowActionSheet] = useState(false);
  const currentImagesRef = useRef<File[]>(images);
  const isPickerOpenRef = useRef(false); // Track if file picker is open
  
  // Keep ref in sync with images prop
  useEffect(() => {
    currentImagesRef.current = images;
  }, [images]);
  
  // Create and cache blob URLs for images
  const imagePreviews = useMemo(() => {
    console.log('ImageUpload: Creating blob URLs for', images.length, 'images');
    return images.map((image, index) => {
      try {
        console.log('ImageUpload: Processing image', index, 'size:', image?.size, 'type:', image?.type);
        if (image && image.size > 0) {
          const blobUrl = URL.createObjectURL(image);
          console.log('ImageUpload: Created blob URL for image', index, ':', blobUrl);
          return blobUrl;
        } else {
          console.warn('ImageUpload: Image', index, 'has size 0 or is null');
        }
      } catch (error) {
        console.error('ImageUpload: Error creating blob URL for image', index, error);
      }
      return null;
    });
  }, [images]);
  
  // Cleanup blob URLs when component unmounts or images change
  useEffect(() => {
    return () => {
      imagePreviews.forEach(url => {
        if (url) {
          try {
            URL.revokeObjectURL(url);
          } catch (error) {
            console.error('ImageUpload: Error revoking blob URL', error);
          }
        }
      });
    };
  }, [imagePreviews]);

  // Detect if running in native app
  const isNativeApp = () => {
    return Capacitor.isNativePlatform();
  };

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

  const compressImage = async (file: File): Promise<File> => {
    try {
      console.log('ImageUpload: Starting compression for', file.name, 'size:', (file.size / 1024 / 1024).toFixed(2) + 'MB');
      
      // Only compress if file is larger than 1MB
      if (file.size <= 1024 * 1024) {
        console.log('ImageUpload: File under 1MB, skipping compression');
        return file;
      }

      const options = {
        maxSizeMB: 2,
        maxWidthOrHeight: 1920,
        useWebWorker: true,
        fileType: 'image/jpeg'
      };

      const compressedFile = await imageCompression(file, options);
      console.log('ImageUpload: Compression complete:', {
        original: (file.size / 1024 / 1024).toFixed(2) + 'MB',
        compressed: (compressedFile.size / 1024 / 1024).toFixed(2) + 'MB',
        isFile: compressedFile instanceof File,
        isBlob: compressedFile instanceof Blob,
        type: compressedFile.type
      });
      
      // Ensure we return a proper File object
      if (!(compressedFile instanceof File)) {
        console.warn('ImageUpload: Compression returned non-File, converting...');
        return new File([compressedFile], file.name, { type: 'image/jpeg' });
      }
      
      return compressedFile;
    } catch (error) {
      console.error('Image compression failed:', error);
      return file;
    }
  };

  const handleCameraCapture = async () => {
    setShowActionSheet(false);
    
    try {
      const totalImages = existingImages.length + images.length;
      const availableSlots = maxImages - totalImages;
      
      if (availableSlots <= 0) {
        toast({
          title: "Maximum images reached",
          description: `You can only upload up to ${maxImages} images.`,
          variant: "destructive",
        });
        return;
      }

      const photo = await CapacitorCamera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: CameraSource.Camera,
      });

      if (photo.webPath) {
        const response = await fetch(photo.webPath);
        const blob = await response.blob();
        const file = new File([blob], `camera-${Date.now()}.jpg`, { type: 'image/jpeg' });
        
        // STEP 1: Show instant preview
        console.log('ImageUpload: Showing instant preview for camera photo');
        onImagesChange([...images, file]);
        
        // STEP 2: Validate and compress in background
        setTimeout(async () => {
          try {
            const isValid = await validateFile(file);
            if (!isValid) {
              // Remove invalid file
              const filtered = currentImagesRef.current.filter(img => img !== file);
              onImagesChange(filtered);
              toast({
                title: "Image couldn't be loaded",
                description: "Please try taking the photo again.",
                variant: "destructive",
              });
              return;
            }
            
            // Compress the image
            const compressedFile = await compressImage(file);
            
            // Replace original with compressed
            const updated = currentImagesRef.current.map(img => img === file ? compressedFile : img);
            onImagesChange(updated);
            console.log('ImageUpload: Camera photo compressed');
          } catch (error) {
            console.error('ImageUpload: Background processing error for camera photo:', error);
          }
        }, 0);
      }
    } catch (error: any) {
      console.error('Camera capture failed:', error);
      if (error.message !== 'User cancelled photos app') {
        toast({
          title: "Camera access failed",
          description: "Please allow camera access in your device settings.",
          variant: "destructive",
        });
      }
    }
  };

  const handleGallerySelect = async () => {
    console.log('ImageUpload: handleGallerySelect called');
    setShowActionSheet(false);
    
    try {
      const totalImages = existingImages.length + images.length;
      const availableSlots = maxImages - totalImages;
      
      console.log('ImageUpload: Gallery - total images:', totalImages, 'available slots:', availableSlots);
      
      if (availableSlots <= 0) {
        console.log('ImageUpload: No available slots for gallery');
        toast({
          title: "Maximum images reached",
          description: `You can only upload up to ${maxImages} images.`,
          variant: "destructive",
        });
        return;
      }

      console.log('ImageUpload: Calling CapacitorCamera.pickImages with limit:', availableSlots);
      const result = await CapacitorCamera.pickImages({
        quality: 90,
        limit: availableSlots,
      });

      console.log('ImageUpload: CapacitorCamera.pickImages result:', {
        hasPhotos: !!result.photos,
        photoCount: result.photos?.length || 0
      });

      if (result.photos && result.photos.length > 0) {
        console.log('ImageUpload: Creating files from', result.photos.length, 'photos');
        
        // Create files from photos
        const filePromises = result.photos.map(async (photo, index) => {
          console.log('ImageUpload: Processing photo', index, 'webPath:', photo.webPath);
          const response = await fetch(photo.webPath!);
          const blob = await response.blob();
          console.log('ImageUpload: Created blob for photo', index, 'size:', blob.size, 'type:', blob.type);
          const file = new File([blob], `gallery-${Date.now()}-${index}.jpg`, { type: 'image/jpeg' });
          console.log('ImageUpload: Created File object for photo', index, 'size:', file.size, 'type:', file.type);
          return file;
        });

        const newFiles = await Promise.all(filePromises);
        console.log('ImageUpload: All files created, count:', newFiles.length);
        const filesToAdd = newFiles.slice(0, availableSlots);
        
        // STEP 1: Show instant preview
        console.log('ImageUpload: Showing instant preview for', filesToAdd.length, 'gallery photos');
        console.log('ImageUpload: Current images array:', images);
        console.log('ImageUpload: New combined array will have', images.length + filesToAdd.length, 'images');
        onImagesChange([...images, ...filesToAdd]);
        console.log('ImageUpload: onImagesChange called with', images.length + filesToAdd.length, 'total images');
        
        // STEP 2: Validate and compress in background
        setTimeout(async () => {
          try {
            // Validate all files
            const validationResults = await Promise.all(
              filesToAdd.map(file => validateFile(file))
            );
            
            const validFiles = filesToAdd.filter((_, index) => validationResults[index]);
            const invalidCount = filesToAdd.length - validFiles.length;
            
            if (invalidCount > 0) {
              // Remove invalid files
              const filtered = currentImagesRef.current.filter(img => {
                const fileIndex = filesToAdd.findIndex(f => f === img);
                if (fileIndex === -1) return true; // Keep existing images
                return validationResults[fileIndex]; // Keep only valid new files
              });
              onImagesChange(filtered);
              
              toast({
                title: "Some images couldn't be loaded",
                description: "Please try selecting from 'Recents' or 'Camera Roll'.",
                variant: "destructive",
              });
            }
            
            if (validFiles.length > 0) {
              // Compress all valid files
              console.log('ImageUpload: Starting background compression for gallery photos');
              const compressedFiles = await Promise.all(
                validFiles.map(file => compressImage(file))
              );
              
              // Create a map for quick lookup
              const compressionMap = new Map<File, File>();
              validFiles.forEach((originalFile, idx) => {
                compressionMap.set(originalFile, compressedFiles[idx]);
              });
              
              // Replace original files with compressed versions
              const updated = currentImagesRef.current.map(img => {
                const compressed = compressionMap.get(img);
                return compressed || img;
              });
              onImagesChange(updated);
              
              console.log('ImageUpload: Gallery photos compressed:', compressedFiles.length);
            }
          } catch (error) {
            console.error('ImageUpload: Background processing error for gallery photos:', error);
          }
        }, 0);
      }
    } catch (error: any) {
      console.error('Gallery selection failed:', error);
      if (error.message !== 'User cancelled photos app') {
        toast({
          title: "Photo selection failed",
          description: "Please allow photo access in your device settings.",
          variant: "destructive",
        });
      }
    }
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
    
    // Use refs to get current values instead of stale closure values
    const currentImages = currentImagesRef.current;
    const totalImages = existingImages.length + currentImages.length;
    const availableSlots = maxImages - totalImages;
    
    console.log('ImageUpload: Current state - existing:', existingImages.length, 'new:', currentImages.length, 'total:', totalImages, 'available slots:', availableSlots);
    
    if (availableSlots <= 0) {
      toast({
        title: "Maximum images reached",
        description: `You can only upload up to ${maxImages} images.`,
        variant: "destructive",
      });
      processingRef.current = false;
      return;
    }
    
    const filesToAdd = files.slice(0, availableSlots);
    
    // STEP 1: Show instant preview by adding files immediately
    console.log('ImageUpload: Showing instant preview for', filesToAdd.length, 'files');
    console.log('ImageUpload: Current images before adding:', currentImages.length);
    const newImagesArray = [...currentImages, ...filesToAdd];
    console.log('ImageUpload: New images array length:', newImagesArray.length);
    onImagesChange(newImagesArray);
    
    // CRITICAL: Capture the images array at this moment for background processing
    // Don't rely on currentImagesRef which can be reset during re-renders
    const imagesSnapshot = newImagesArray;
    
    // Clear the input so the same file can be selected again
    input.value = '';
    
    // STEP 2: Validate and compress in background
    setTimeout(async () => {
      try {
        // Validate all files
        const validationResults = await Promise.all(
          filesToAdd.map(file => validateFile(file))
        );
        
        const validFiles = filesToAdd.filter((_, index) => validationResults[index]);
        const invalidCount = filesToAdd.length - validFiles.length;
        
        console.log('ImageUpload: Background validation complete. Valid:', validFiles.length, 'Invalid:', invalidCount);
        
        if (invalidCount > 0) {
          // Remove invalid files from preview using snapshot
          const filteredImages = imagesSnapshot.filter(img => {
            const fileIndex = filesToAdd.findIndex(f => f === img);
            if (fileIndex === -1) return true; // Keep existing images
            return validationResults[fileIndex]; // Keep only valid new files
          });
          
          onImagesChange(filteredImages);
          
          toast({
            title: "Some images couldn't be loaded",
            description: "Please try selecting from 'Recents' or 'Camera Roll' instead of albums.",
            variant: "destructive",
          });
        }
        
        if (validFiles.length > 0) {
          // Compress all valid files in background
          console.log('ImageUpload: Starting background compression for', validFiles.length, 'files');
          const compressedFiles = await Promise.all(
            validFiles.map(file => compressImage(file))
          );
          
          // Replace original files with compressed versions
          // Create a map for quick lookup
          const compressionMap = new Map<File, File>();
          validFiles.forEach((originalFile, idx) => {
            compressionMap.set(originalFile, compressedFiles[idx]);
          });
          
          // Update images by replacing originals with compressed versions
          // Use snapshot instead of currentImagesRef to avoid stale data
          const updated = imagesSnapshot.map(img => {
            const compressed = compressionMap.get(img);
            return compressed || img;
          });
          
          console.log('ImageUpload: Compression snapshot has', imagesSnapshot.length, 'images, updating to', updated.length);
          onImagesChange(updated);
          
          console.log('ImageUpload: Background compression complete, replaced', compressedFiles.length, 'files');
        }
      } catch (error) {
        console.error('ImageUpload: Background processing error:', error);
      } finally {
        processingRef.current = false;
      }
    }, 0);
  };

  // Event handlers for file input
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log('ImageUpload: onChange event triggered');
    if (e.target) {
      processFiles(e.target, 'change');
    }
  };

  const handleInputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    console.log('ImageUpload: onBlur event triggered');
    if (e.target) {
      processFiles(e.target, 'blur');
    }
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
          title: "Please use Photos or Recents",
          description: "Select images from 'Photos' or 'Recents' tab instead of Albums for best results.",
          variant: "default",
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
          let file = new File([blob], `photo-${Date.now()}-${index}.jpg`, { type: 'image/jpeg' });
          
          // Compress the image
          file = await compressImage(file);
          
          return file;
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
          console.log('ImageUpload: Added', validFiles.length, 'images via Capacitor fallback');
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
    console.log('ImageUpload: triggerFileSelect called');
    console.log('ImageUpload: isNativeApp():', isNativeApp());
    console.log('ImageUpload: isIOS():', isIOS());
    console.log('ImageUpload: Capacitor.isNativePlatform():', Capacitor.isNativePlatform());
    console.log('ImageUpload: navigator.userAgent:', navigator.userAgent);
    
    // On native apps, show action sheet to choose camera or gallery
    if (isNativeApp()) {
      console.log('ImageUpload: Native app detected, showing action sheet');
      setShowActionSheet(true);
      return;
    }
    
    console.log('ImageUpload: Web/PWA detected, using file input');
    
    // On web/PWA, use file input with iOS fallback
    filesReceivedRef.current = false;
    
    // CRITICAL: Mark picker as open BEFORE clicking
    isPickerOpenRef.current = true;
    console.log('🚀 Opening file picker, isPickerOpenRef set to TRUE');
    
    fileInputRef.current?.click();
    
    // iOS Safari workaround: If no files received within 750ms, use Capacitor
    if (isIOS()) {
      console.log('ImageUpload: iOS detected, setting up fallback timeout');
      fallbackTimeoutRef.current = setTimeout(() => {
        if (!filesReceivedRef.current) {
          console.log('ImageUpload: No files received after 750ms, triggering Capacitor fallback');
          useCapacitorFallback();
        }
      }, 750);
    }
  };

  const totalImages = existingImages.length + images.length;

  // ARCHITECT SOLUTION: Singleton input with picker-state guard
  // This prevents cleanup from running while the picker is still open
  useEffect(() => {
    const input = getOrCreateGlobalInput();
    fileInputRef.current = input;
    
    // Remove old handler if exists
    if (activeChangeHandler) {
      input.removeEventListener('change', activeChangeHandler);
      input.removeEventListener('blur', activeChangeHandler);
      input.removeEventListener('cancel', activeChangeHandler);
    }
    
    // Create handler for THIS component
    const handleFileSelection = (e: Event) => {
      console.log('🎯 File picker event:', e.type);
      isPickerOpenRef.current = false; // Picker is closed now
      
      const target = e.target as HTMLInputElement;
      
      if (e.type === 'change' && target.files && target.files.length > 0) {
        console.log('✅ onChange fired! Files:', target.files.length);
        processFiles(target, 'singleton-input');
        // Reset so same file can be selected again
        target.value = '';
      } else {
        console.log('Picker closed without selection (blur/cancel)');
      }
    };
    
    // Store globally so we can remove it later
    activeChangeHandler = handleFileSelection;
    
    // Listen for picker close events
    input.addEventListener('change', handleFileSelection);
    input.addEventListener('blur', handleFileSelection); // Fired when picker closes
    input.addEventListener('cancel', handleFileSelection); // Explicit cancel
    
    console.log('✅ Singleton input ready. Connected:', input.isConnected);
    
    // Cleanup: ONLY remove handlers, NEVER remove the input itself
    return () => {
      console.log('⚠️ Component cleanup called');
      // Only cleanup if picker is NOT open
      if (!isPickerOpenRef.current) {
        console.log('✓ Picker is closed, safe to remove handlers');
        input.removeEventListener('change', handleFileSelection);
        input.removeEventListener('blur', handleFileSelection);
        input.removeEventListener('cancel', handleFileSelection);
        activeChangeHandler = null;
      } else {
        console.log('⏸️ Picker is OPEN, skipping cleanup to preserve handlers');
      }
    };
  }, [processFiles]); // Only reattach if processFiles changes

  // Debug logging
  useEffect(() => {
    console.log('ImageUpload: Rendering with', {
      existingImagesCount: existingImages.length,
      newImagesCount: images.length,
      totalImages,
      imageTypes: images.map(img => img?.type || 'unknown')
    });
  }, [images, existingImages, totalImages]);

  return (
    <div>
      {/* File input is created programmatically and attached to document.body */}
      {/* This prevents React from remounting it during state changes */}
      
      <div className="grid grid-cols-3 gap-3">

      {/* Always show exactly 3 slots */}
      {Array.from({ length: maxImages }, (_, index) => {
        // Check if this slot has an existing image
        const existingImage = existingImages[index];
        // Check if this slot has a new uploaded image (after existing images)
        const newImageIndex = index - existingImages.length;
        const newImage = newImageIndex >= 0 ? images[newImageIndex] : null;
        
        console.log(`ImageUpload: Slot ${index}:`, {
          hasExisting: !!existingImage,
          newImageIndex,
          hasNewImage: !!newImage,
          newImageType: newImage?.type
        });
        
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
          const blobUrl = imagePreviews[newImageIndex];
          
          if (!blobUrl) {
            console.error('ImageUpload: No blob URL for image at index', newImageIndex);
            return null;
          }
          
          return (
            <div key={`new-${newImageIndex}`} className="relative aspect-square">
              <img
                src={blobUrl}
                alt={`Preview ${index + 1}`}
                className="w-full h-full object-cover rounded-xl"
                onError={(e) => {
                  console.error('ImageUpload: Failed to load image preview', {
                    index: newImageIndex,
                    blobUrl,
                    fileSize: newImage?.size,
                    fileType: newImage?.type
                  });
                }}
                onLoad={() => {
                  console.log('ImageUpload: Image preview loaded successfully', newImageIndex);
                }}
              />
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="absolute -top-2 -right-2 w-6 h-6 rounded-full p-0"
                onClick={() => removeImage(newImageIndex)}
                data-testid={`btn-remove-image-${newImageIndex}`}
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

      {/* Action Sheet for Native Apps */}
      <AlertDialog open={showActionSheet} onOpenChange={setShowActionSheet}>
        <AlertDialogContent className="max-w-sm">
          <AlertDialogHeader>
            <AlertDialogTitle>Add Photo</AlertDialogTitle>
            <AlertDialogDescription>
              Choose how you want to add a photo
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col">
            <Button
              onClick={handleCameraCapture}
              className="w-full"
              data-testid="btn-camera-capture"
            >
              <Camera className="w-4 h-4 mr-2" />
              Take Photo
            </Button>
            <Button
              onClick={handleGallerySelect}
              variant="outline"
              className="w-full"
              data-testid="btn-gallery-select"
            >
              <ImageIcon className="w-4 h-4 mr-2" />
              Choose from Gallery
            </Button>
            <AlertDialogCancel className="w-full mt-0" data-testid="btn-cancel-action">
              Cancel
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      </div>
    </div>
  );
}
