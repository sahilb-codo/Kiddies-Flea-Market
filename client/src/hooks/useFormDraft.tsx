import React, { useEffect, useRef, useCallback } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';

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
  const { toast } = useToast();
  const { t } = useTranslation();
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
    } catch (error) {
      console.error('Failed to save draft:', error);
    }
  }, [draftKey, excludeFields]);

  // Load draft from localStorage
  const loadDraft = useCallback(async () => {
    try {
      const draftStr = localStorage.getItem(draftKey);
      if (!draftStr) return null;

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

  // Debounced save function
  const debouncedSave = useCallback(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    saveTimeoutRef.current = setTimeout(() => {
      if (!isRestoringRef.current) {
        const formData = form.getValues();
        saveDraft(formData, images);
      }
    }, 1000); // Save 1 second after user stops typing
  }, [form, images, saveDraft]);

  // Watch form changes and save draft
  useEffect(() => {
    const subscription = form.watch(() => {
      debouncedSave();
    });

    return () => subscription.unsubscribe();
  }, [form, debouncedSave]);

  // Watch image changes and save draft
  useEffect(() => {
    if (!isRestoringRef.current) {
      debouncedSave();
    }
  }, [images, debouncedSave]);

  // Load draft on component mount
  useEffect(() => {
    const restoreDraft = async () => {
      const draft = await loadDraft();
      if (draft) {
        isRestoringRef.current = true;
        
        // Restore form data
        Object.keys(draft.formData).forEach((key) => {
          try {
            form.setValue(key as any, draft.formData[key]);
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
          } catch (error) {
            console.error('Failed to restore images:', error);
          }
        }

        // Show restoration notice
        toast({
          title: t('draft.restored'),
          description: t('draft.restored_description'),
          action: (
            <button
              onClick={() => {
                clearDraft();
                form.reset();
                setImages([]);
                toast({
                  title: t('draft.cleared'),
                  description: t('draft.cleared_description'),
                });
              }}
              className="bg-transparent border border-gray-300 text-gray-700 px-2 py-1 text-sm rounded hover:bg-gray-100"
            >
              {t('draft.clear')}
            </button>
          ),
        });

        isRestoringRef.current = false;
      }
    };

    restoreDraft();
  }, [form, setImages, loadDraft, clearDraft, toast, t, dataUrlToFile]);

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