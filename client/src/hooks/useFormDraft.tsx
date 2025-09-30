import { useEffect, useRef, useCallback } from 'react';
import { UseFormReturn } from 'react-hook-form';

interface FormDraftConfig {
  key: string; // Unique key for this form type
  ttlMinutes?: number; // Time to live in minutes, default 10
  excludeFields?: string[]; // Fields to exclude from persistence
}

interface DraftData {
  formData: Record<string, any>;
  images: string[]; // Store as data URLs or blob URLs
  timestamp: number;
  imageFiles?: File[]; // Store image file metadata
}

export function useFormDraft<T extends Record<string, any>>(
  form: UseFormReturn<T>,
  images: File[],
  setImages: (images: File[]) => void,
  config: FormDraftConfig
) {
  const { key, ttlMinutes = 10, excludeFields = [] } = config;
  const saveTimeoutRef = useRef<NodeJS.Timeout>();
  const isRestoringRef = useRef(false);

  const draftKey = `form_draft_${key}`;

  // Save draft to localStorage
  const saveDraft = useCallback(async (formData: T, imageFiles: File[]) => {
    try {
      // Filter out excluded fields
      const filteredData = Object.keys(formData).reduce((acc, key) => {
        if (!excludeFields.includes(key)) {
          acc[key] = formData[key];
        }
        return acc;
      }, {} as Record<string, any>);

      // Convert images to data URLs for persistence
      const imageDataUrls: string[] = [];
      for (const file of imageFiles) {
        const dataUrl = await fileToDataUrl(file);
        imageDataUrls.push(dataUrl);
      }

      const draftData: DraftData = {
        formData: filteredData,
        images: imageDataUrls,
        timestamp: Date.now(),
        imageFiles: imageFiles.map(file => ({
          name: file.name,
          size: file.size,
          type: file.type,
          lastModified: file.lastModified
        })) as any
      };

      localStorage.setItem(draftKey, JSON.stringify(draftData));
      console.log('✅ SAVED DRAFT:', { key: draftKey, title: filteredData.title, images: imageDataUrls.length });
    } catch (error) {
      console.error('Failed to save draft:', error);
    }
  }, [draftKey, excludeFields]);

  // Load draft from localStorage
  const loadDraft = useCallback(async () => {
    try {
      const draftStr = localStorage.getItem(draftKey);
      if (!draftStr) {
        return null;
      }

      const draftData: DraftData = JSON.parse(draftStr);
      const now = Date.now();
      const ttlMs = ttlMinutes * 60 * 1000;

      // Check if draft has expired
      if (now - draftData.timestamp > ttlMs) {
        localStorage.removeItem(draftKey);
        return null;
      }

      return draftData;
    } catch (error) {
      console.error('Failed to load draft:', error);
      localStorage.removeItem(draftKey);
      return null;
    }
  }, [draftKey, ttlMinutes]);

  // Clear draft
  const clearDraft = useCallback(() => {
    localStorage.removeItem(draftKey);
  }, [draftKey]);

  // Convert data URL back to File
  const dataUrlToFile = useCallback(async (dataUrl: string, fileName: string, fileType: string): Promise<File> => {
    const response = await fetch(dataUrl);
    const blob = await response.blob();
    return new File([blob], fileName, { type: fileType });
  }, []);

  // Helper function to convert File to data URL
  const fileToDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Immediate save function (no debounce for critical use case)
  const immediateSave = useCallback(() => {
    if (!isRestoringRef.current) {
      const formData = form.getValues();
      saveDraft(formData, images);
    }
  }, [form, images, saveDraft]);

  // Also keep a debounced save as fallback
  const debouncedSave = useCallback(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    saveTimeoutRef.current = setTimeout(() => {
      if (!isRestoringRef.current) {
        const formData = form.getValues();
        saveDraft(formData, images);
      }
    }, 300); // Reduced to 300ms for faster save
  }, [form, images, saveDraft]);

  // Watch form changes and save draft
  useEffect(() => {
    const subscription = form.watch(() => {
      debouncedSave();
    });

    return () => subscription.unsubscribe();
  }, [form, debouncedSave]);

  // Watch image changes and save draft IMMEDIATELY (images are critical!)
  useEffect(() => {
    if (!isRestoringRef.current && images.length > 0) {
      // Save images immediately, not debounced - they're the slowest to save
      const formData = form.getValues();
      saveDraft(formData, images);
    }
  }, [images, form, saveDraft]);

  // Critical: Save immediately when user switches away from app/page
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // SYNCHRONOUS save - can't be interrupted by page termination
        try {
          const formData = form.getValues();
          const filteredData = Object.keys(formData).reduce((acc, key) => {
            if (!excludeFields.includes(key)) {
              acc[key] = formData[key];
            }
            return acc;
          }, {} as Record<string, any>);

          // Try to preserve images from previous auto-save
          let existingImages: string[] = [];
          try {
            const existingDraft = localStorage.getItem(draftKey);
            if (existingDraft) {
              const parsed = JSON.parse(existingDraft);
              existingImages = parsed.images || [];
            }
          } catch {}

          const draftData = {
            formData: filteredData,
            images: existingImages, // Preserve previously saved images
            timestamp: Date.now(),
            imageFiles: images.map(file => ({
              name: file.name,
              size: file.size,
              type: file.type,
              lastModified: file.lastModified
            }))
          };

          localStorage.setItem(draftKey, JSON.stringify(draftData));
          console.log('🚨 EMERGENCY SAVE:', { title: filteredData.title, preservedImages: existingImages.length, currentImages: images.length });
        } catch (error) {
          console.error('Emergency save failed:', error);
        }
      }
    };

    const handleBeforeUnload = () => {
      // Same emergency save with image preservation
      try {
        const formData = form.getValues();
        const filteredData = Object.keys(formData).reduce((acc, key) => {
          if (!excludeFields.includes(key)) {
            acc[key] = formData[key];
          }
          return acc;
        }, {} as Record<string, any>);

        // Preserve images from previous auto-save
        let existingImages: string[] = [];
        try {
          const existingDraft = localStorage.getItem(draftKey);
          if (existingDraft) {
            const parsed = JSON.parse(existingDraft);
            existingImages = parsed.images || [];
          }
        } catch {}

        const draftData = {
          formData: filteredData,
          images: existingImages, // Preserve previously saved images
          timestamp: Date.now(),
          imageFiles: images.map(file => ({
            name: file.name,
            size: file.size,
            type: file.type,
            lastModified: file.lastModified
          }))
        };

        localStorage.setItem(draftKey, JSON.stringify(draftData));
      } catch (error) {
        console.error('Emergency save failed:', error);
      }
    };

    const handlePageHide = () => {
      // Same emergency save with image preservation
      try {
        const formData = form.getValues();
        const filteredData = Object.keys(formData).reduce((acc, key) => {
          if (!excludeFields.includes(key)) {
            acc[key] = formData[key];
          }
          return acc;
        }, {} as Record<string, any>);

        // Preserve images from previous auto-save
        let existingImages: string[] = [];
        try {
          const existingDraft = localStorage.getItem(draftKey);
          if (existingDraft) {
            const parsed = JSON.parse(existingDraft);
            existingImages = parsed.images || [];
          }
        } catch {}

        const draftData = {
          formData: filteredData,
          images: existingImages, // Preserve previously saved images
          timestamp: Date.now(),
          imageFiles: images.map(file => ({
            name: file.name,
            size: file.size,
            type: file.type,
            lastModified: file.lastModified
          }))
        };

        localStorage.setItem(draftKey, JSON.stringify(draftData));
      } catch (error) {
        console.error('Emergency save failed:', error);
      }
    };

    // Add listeners for all scenarios where app might lose focus
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, [form, images, draftKey, excludeFields]);

  // Load draft ONLY on component mount (not when images change!)
  useEffect(() => {
    const restoreDraft = async () => {
      console.log('🔄 ATTEMPTING RESTORATION...');
      const draft = await loadDraft();
      if (draft) {
        console.log('📦 DRAFT FOUND:', { title: draft.formData.title, images: draft.images.length });
        isRestoringRef.current = true;
        
        // Restore form fields
        Object.keys(draft.formData).forEach((key) => {
          try {
            const savedValue = draft.formData[key];
            
            if (savedValue !== "" && savedValue !== false && savedValue !== undefined && savedValue !== null) {
              form.setValue(key as any, savedValue);
            }
          } catch (error) {
            console.warn(`Failed to restore field ${key}:`, error);
          }
        });

        // Restore images
        if (draft.images.length > 0 && draft.imageFiles) {
          try {
            const restoredFiles: File[] = [];
            for (let i = 0; i < draft.images.length; i++) {
              const dataUrl = draft.images[i];
              const fileMetadata = draft.imageFiles[i];
              if (fileMetadata) {
                const file = await dataUrlToFile(dataUrl, fileMetadata.name, fileMetadata.type);
                restoredFiles.push(file);
              }
            }
            setImages(restoredFiles);
            console.log('🎉 RESTORED:', { fields: Object.keys(draft.formData).length, images: restoredFiles.length });
          } catch (error) {
            console.error('Failed to restore images:', error);
          }
        } else {
          console.log('🎉 RESTORED:', { fields: Object.keys(draft.formData).length, images: 0 });
        }

        isRestoringRef.current = false;
      } else {
        console.log('❌ NO DRAFT FOUND');
      }
    };

    restoreDraft();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run ONLY on mount, not when images/form changes!

  // Clear draft on successful submission
  const onSuccess = useCallback(() => {
    clearDraft();
  }, [clearDraft]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  return {
    clearDraft,
    onSuccess
  };
}