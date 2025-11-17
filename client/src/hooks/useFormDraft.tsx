import { useEffect, useRef, useCallback } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { draftStorage } from '@/lib/draftStorage';

interface FormDraftConfig {
  key: string;
  ttlMinutes?: number;
  excludeFields?: string[];
}

interface DraftData {
  formData: Record<string, any>;
  timestamp: number;
  imageCount: number;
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

  const saveDraft = useCallback(async (formData: T, imageFiles: File[]) => {
    try {
      const filteredData = Object.keys(formData).reduce((acc, key) => {
        if (!excludeFields.includes(key)) {
          acc[key] = formData[key];
        }
        return acc;
      }, {} as Record<string, any>);

      const draftData: DraftData = {
        formData: filteredData,
        timestamp: Date.now(),
        imageCount: imageFiles.length
      };

      localStorage.setItem(draftKey, JSON.stringify(draftData));
      
      if (imageFiles.length > 0) {
        await draftStorage.saveImages(draftKey, imageFiles);
      } else {
        await draftStorage.clearImages(draftKey);
      }
    } catch (error) {
      console.error('Failed to save draft:', error);
    }
  }, [draftKey, excludeFields]);

  const loadDraft = useCallback(async () => {
    try {
      const draftStr = localStorage.getItem(draftKey);
      if (!draftStr) {
        return null;
      }

      const draftData: DraftData = JSON.parse(draftStr);
      const now = Date.now();
      const ttlMs = ttlMinutes * 60 * 1000;

      if (now - draftData.timestamp > ttlMs) {
        localStorage.removeItem(draftKey);
        await draftStorage.clearImages(draftKey);
        return null;
      }

      const images = await draftStorage.loadImages(draftKey);

      return {
        formData: draftData.formData,
        images
      };
    } catch (error) {
      console.error('Failed to load draft:', error);
      localStorage.removeItem(draftKey);
      await draftStorage.clearImages(draftKey);
      return null;
    }
  }, [draftKey, ttlMinutes]);

  const clearDraft = useCallback(async () => {
    localStorage.removeItem(draftKey);
    await draftStorage.clearImages(draftKey);
  }, [draftKey]);

  const debouncedSave = useCallback(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    saveTimeoutRef.current = setTimeout(() => {
      if (!isRestoringRef.current) {
        const formData = form.getValues();
        saveDraft(formData, images);
      }
    }, 300);
  }, [form, images, saveDraft]);

  useEffect(() => {
    const subscription = form.watch(() => {
      debouncedSave();
    });

    return () => subscription.unsubscribe();
  }, [form, debouncedSave]);

  useEffect(() => {
    if (!isRestoringRef.current && images.length > 0) {
      const formData = form.getValues();
      saveDraft(formData, images);
    }
  }, [images, form, saveDraft]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && !isRestoringRef.current) {
        const formData = form.getValues();
        saveDraft(formData, images);
      }
    };

    const handleBeforeUnload = () => {
      if (!isRestoringRef.current) {
        const formData = form.getValues();
        const filteredData = Object.keys(formData).reduce((acc, key) => {
          if (!excludeFields.includes(key)) {
            acc[key] = formData[key];
          }
          return acc;
        }, {} as Record<string, any>);

        const draftData: DraftData = {
          formData: filteredData,
          timestamp: Date.now(),
          imageCount: images.length
        };

        localStorage.setItem(draftKey, JSON.stringify(draftData));
      }
    };

    const handlePageHide = () => {
      if (!isRestoringRef.current) {
        const formData = form.getValues();
        saveDraft(formData, images);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, [form, images, draftKey, excludeFields, saveDraft]);

  useEffect(() => {
    const restoreDraft = async () => {
      const draft = await loadDraft();
      if (draft) {
        console.log('useFormDraft: Restoring draft with', draft.images.length, 'images');
        isRestoringRef.current = true;
        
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

        if (draft.images.length > 0) {
          console.log('useFormDraft: Setting images from draft', {
            count: draft.images.length,
            types: draft.images.map((img: File) => ({
              name: img.name,
              size: img.size,
              type: img.type,
              isFile: img instanceof File,
              isBlob: img instanceof Blob
            }))
          });
          setImages(draft.images);
        } else {
          console.log('useFormDraft: No images in draft to restore');
        }

        isRestoringRef.current = false;
      } else {
        console.log('useFormDraft: No draft found');
      }
    };

    restoreDraft();
  }, []);

  const onSuccess = useCallback(() => {
    clearDraft();
  }, [clearDraft]);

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
