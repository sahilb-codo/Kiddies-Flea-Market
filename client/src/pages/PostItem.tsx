import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import ImageUpload from "@/components/ImageUpload";
import { X } from "lucide-react";
import { useFormDraft } from "@/hooks/useFormDraft";

// Size options for clothes and shoes
const clothesSizes = [
  "50", "56", "62", "68", "74", "80", "86", "92", "98", "104", "110", "116", 
  "122", "128", "134", "140", "146", "152", "158", "164", "170", "176"
];

const shoesSizes = [
  "16", "17", "18", "19", "20", "21", "22", "23", "24", "25", "26", "27", 
  "28", "29", "30", "31", "32", "33", "34", "35", "36", "37", "38", "39", "40"
];

const createPostItemSchema = (t: any) => z.object({
  title: z.string().min(1, t('validation.title_required')).max(50, t('validation.title_too_long')),
  description: z.string().max(500, t('validation.description_too_long')).optional(),
  category: z.string().min(1, t('validation.category_required')),
  price: z.string().optional(),
  isFree: z.boolean().default(false),
  size: z.string().optional(),
  ageRange: z.string().optional(),
  location: z.string().min(1, t('validation.location_required')),
}).refine((data) => {
  // Price is required unless it's free
  if (!data.isFree && (!data.price || data.price.trim() === '')) {
    return false;
  }
  return true;
}, {
  message: t('validation.price_required'),
  path: ['price']
}).refine((data) => {
  // Size is required for clothes and shoes
  if ((data.category === 'clothes' || data.category === 'shoes') && (!data.size || data.size.trim() === '')) {
    return false;
  }
  return true;
}, {
  message: t('validation.size_required'),
  path: ['size']
});

type PostItemForm = z.infer<ReturnType<typeof createPostItemSchema>>;

const getCategories = (t: any) => [
  { value: "clothes", label: t('categories.clothes') },
  { value: "shoes", label: t('categories.shoes') },
  { value: "toys-games", label: t('categories.toys-games') },
  { value: "baby-gear", label: t('categories.baby-gear') },
  { value: "furniture", label: t('categories.furniture') },
  { value: "books-learning", label: t('categories.books-learning') },
  { value: "outdoor-sports", label: t('categories.outdoor-sports') },
  { value: "party-seasonal", label: t('categories.party-seasonal') },
  { value: "feeding-nursing", label: t('categories.feeding-nursing') },
];

export default function PostItem() {
  const [, setLocation] = useLocation();
  const [images, setImages] = useState<File[]>([]);
  const [isFree, setIsFree] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const { toast } = useToast();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [imageError, setImageError] = useState<string>("");
  const categories = getCategories(t);
  
  const form = useForm<PostItemForm>({
    resolver: zodResolver(createPostItemSchema(t)),
    defaultValues: {
      title: "",
      description: "",
      category: "",
      price: "",
      isFree: false,
      size: "",
      ageRange: "",
      location: "Thalwil",
    },
  });

  // Initialize draft persistence
  const { clearDraft, onSuccess } = useFormDraft(form, images, setImages, {
    key: 'post_item',
    ttlMinutes: 10,
    excludeFields: [] // Include all fields in draft
  });

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Track images state changes
  useEffect(() => {
    console.log('PostItem: images state changed, count:', images.length);
  }, [images]);

  // Sync local state with form values (important for draft restoration)
  useEffect(() => {
    const subscription = form.watch((value) => {
      setIsFree(value.isFree || false);
      setSelectedCategory(value.category || "");
    });

    return () => subscription.unsubscribe();
  }, [form]);

  const postItemMutation = useMutation({
    mutationFn: async (data: PostItemForm & { images: File[] }) => {
      const formData = new FormData();
      
      Object.entries(data).forEach(([key, value]) => {
        if (key !== "images" && value !== undefined) {
          formData.append(key, value.toString());
        }
      });

      data.images.forEach((image) => {
        formData.append("images", image);
      });

      const response = await fetch("/api/items", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to create item");
      }
      return response.json();
    },
    onSuccess: () => {
      // Clear the draft when form is successfully submitted
      onSuccess();
      
      toast({
        title: 'Item Posted!',
        description: 'Your item has been posted successfully.',
      });
      queryClient.invalidateQueries({ queryKey: ["/api/items"] });
      setLocation("/");
    },
    onError: (error) => {
      toast({
        title: 'Failed to post item',
        description: 'Please try again.',
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: PostItemForm) => {
    // Don't clear image error here - it's set in the onClick handlers
    
    // Manual validation for better error display
    let hasErrors = false;
    
    // Check if image error is already set
    if (images.length === 0) {
      hasErrors = true;
    }
    
    // Validate price when not free
    if (!data.isFree && (!data.price || data.price.trim() === '')) {
      form.setError("price", { 
        type: "manual", 
        message: t('validation.price_required') 
      });
      hasErrors = true;
    }
    
    // Validate size for clothes and shoes
    if ((data.category === 'clothes' || data.category === 'shoes') && (!data.size || data.size.trim() === '')) {
      form.setError("size", { 
        type: "manual", 
        message: t('validation.size_required') 
      });
      hasErrors = true;
    }
    
    if (hasErrors) {
      return;
    }
    
    // Clean up price for database
    const cleanedData = {
      ...data,
      price: data.isFree ? undefined : (data.price && data.price.trim() !== '' ? data.price : undefined),
      isFree
    };
    
    postItemMutation.mutate({ ...cleanedData, images });
  };

  return (
    <div className="min-h-screen bg-bg-cream pb-24">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-[60] px-4 py-3 border-b border-light-gray/50">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            className="text-primary-teal font-medium"
            onClick={() => {
              clearDraft();
              setLocation("/");
            }}
          >
            {t('actions.cancel')}
          </Button>
          <h1 className="text-lg font-semibold text-text-dark">{t('post_item.title')}</h1>
          <Button
            variant="ghost"
            className="text-primary-teal font-medium"
            onClick={() => {
              // Check images and set error if needed
              if (images.length === 0) {
                setImageError(t('post_item.image_required'));
              }
              // Always run form validation to show other errors
              form.handleSubmit(onSubmit)();
            }}
            disabled={postItemMutation.isPending}
          >
            {postItemMutation.isPending ? t('post_item.posting') : t('post_item.post_item')}
          </Button>
        </div>
      </header>

      <form onSubmit={form.handleSubmit(onSubmit)} className="px-4 py-6 space-y-6">
        {/* Photo Upload */}
        <div>
          <Label className="text-sm font-medium text-text-dark mb-3 block">
            {t('post_item.upload_images')} <span className="text-red-500">*</span>
          </Label>
          <ImageUpload
            images={images}
            onImagesChange={async (newImages) => {
              console.log('PostItem: onImagesChange called. Current:', images.length, 'New:', newImages.length);
              setImages(newImages);
              console.log('PostItem: setImages called');
              
              // CRITICAL: Save BOTH metadata and files IMMEDIATELY
              if (newImages.length > 0) {
                setImageError("");
                try {
                  const formData = form.getValues();
                  const draftData = {
                    formData,
                    timestamp: Date.now(),
                    imageCount: newImages.length
                  };
                  
                  // Save metadata to localStorage
                  localStorage.setItem('form_draft_post_item', JSON.stringify(draftData));
                  
                  // Save actual files to IndexedDB IMMEDIATELY (don't wait for useEffect)
                  const { draftStorage } = await import('@/lib/draftStorage');
                  await draftStorage.saveImages('form_draft_post_item', newImages);
                  
                  console.log('PostItem: ✅ Emergency draft saved - metadata + files!');
                } catch (error) {
                  console.error('Failed to save emergency draft:', error);
                }
              }
            }}
            maxImages={3}
          />
          {imageError && (
            <p className="text-sm text-red-500 mt-1">{imageError}</p>
          )}
        </div>

        {/* Title */}
        <div>
          <Label htmlFor="title" className="text-sm font-medium text-text-dark mb-2 block">
            {t('post_item.item_title')} <span className="text-red-500">*</span>
          </Label>
          <Input
            id="title"
            placeholder={t('post_item.title_placeholder')}
            className="w-full p-4 bg-white border border-light-gray rounded-xl focus:ring-2 focus:ring-primary-teal/50"
            {...form.register("title")}
          />
          {form.formState.errors.title && (
            <p className="text-sm text-red-500 mt-1">{form.formState.errors.title.message}</p>
          )}
        </div>

        {/* Description */}
        <div>
          <Label htmlFor="description" className="text-sm font-medium text-text-dark mb-2 block">
            {t('post_item.description')}
          </Label>
          <Textarea
            id="description"
            placeholder={t('post_item.description_placeholder')}
            className="w-full p-4 bg-white border border-light-gray rounded-xl focus:ring-2 focus:ring-primary-teal/50 h-24"
            {...form.register("description")}
          />
          {form.formState.errors.description && (
            <p className="text-sm text-red-500 mt-1">{form.formState.errors.description.message}</p>
          )}
        </div>

        {/* Category and Size */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-medium text-text-dark mb-2 block">
              {t('post_item.category')} <span className="text-red-500">*</span>
            </Label>
            <Select 
              value={form.watch("category")} 
              onValueChange={(value) => {
                setSelectedCategory(value);
                form.setValue("category", value);
                // Clear size when category changes
                form.setValue("size", "");
              }}>
              <SelectTrigger className="w-full p-4 bg-white border border-light-gray rounded-xl">
                <SelectValue placeholder={t('post_item.select_category')} />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.value} value={category.value}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.category && (
              <p className="text-sm text-red-500 mt-1">{form.formState.errors.category.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="size" className="text-sm font-medium text-text-dark mb-2 block">
              {t('post_item.size')} {(selectedCategory === "clothes" || selectedCategory === "shoes") && <span className="text-red-500">*</span>}
            </Label>
            {selectedCategory === "clothes" || selectedCategory === "shoes" ? (
              <Select 
                value={form.watch("size")} 
                onValueChange={(value) => {
                  form.setValue("size", value);
                  form.clearErrors("size");
                }}>
                <SelectTrigger className="w-full p-4 bg-white border border-light-gray rounded-xl">
                  <SelectValue placeholder={t('post_item.size_select_placeholder')} />
                </SelectTrigger>
                <SelectContent>
                  {(selectedCategory === "clothes" ? clothesSizes : shoesSizes).map((size) => (
                    <SelectItem key={size} value={size}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                id="size"
                placeholder={t('post_item.size_placeholder')}
                className="w-full p-4 bg-white border border-light-gray rounded-xl"
                {...form.register("size", {
                  onChange: () => form.clearErrors("size")
                })}
              />
            )}
            {form.formState.errors.size && (
              <p className="text-sm text-red-500 mt-1">{form.formState.errors.size.message}</p>
            )}
          </div>
        </div>

        {/* Price */}
        <div>
          <Label className="text-sm font-medium text-text-dark mb-2 block">
            {t('post_item.price')} {!isFree && <span className="text-red-500">*</span>}
          </Label>
          <div className="flex space-x-3">
            <Input
              placeholder={t('post_item.price_placeholder')}
              type="number"
              step="0.01"
              disabled={isFree}
              className="flex-1 p-4 bg-white border border-light-gray rounded-xl disabled:bg-gray-100"
              {...form.register("price", {
                onChange: () => form.clearErrors("price")
              })}
            />
            <Button
              type="button"
              className={`px-6 py-4 rounded-xl font-medium ${
                isFree
                  ? "bg-accent-coral text-white"
                  : "bg-white text-text-dark border border-light-gray hover:bg-light-gray/50"
              }`}
              onClick={() => {
                setIsFree(!isFree);
                form.setValue("isFree", !isFree);
                if (!isFree) {
                  form.setValue("price", "");
                }
                form.clearErrors("price");
              }}
            >
              {t('post_item.free_item')}
            </Button>
          </div>
          {form.formState.errors.price && (
            <p className="text-sm text-red-500 mt-1">{form.formState.errors.price.message}</p>
          )}
        </div>

        {/* Location */}
        <div>
          <Label htmlFor="location" className="text-sm font-medium text-text-dark mb-2 block">
            {t('post_item.location')} <span className="text-red-500">*</span>
          </Label>
          <Input
            id="location"
            defaultValue="Thalwil"
            className="w-full p-4 bg-white border border-light-gray rounded-xl"
            {...form.register("location")}
          />
          {form.formState.errors.location && (
            <p className="text-sm text-red-500 mt-1">{form.formState.errors.location.message}</p>
          )}
        </div>

        {/* Age Range */}
        <div>
          <Label htmlFor="ageRange" className="text-sm font-medium text-text-dark mb-2 block">
            {t('post_item.age_range')}
          </Label>
          <Input
            id="ageRange"
            placeholder={t('post_item.age_range_placeholder')}
            className="w-full p-4 bg-white border border-light-gray rounded-xl"
            {...form.register("ageRange")}
          />
        </div>

        {/* Submit Button */}
        <Button
          type="button"
          className="w-full bg-primary-teal hover:bg-primary-teal/90 text-white py-4 rounded-xl text-lg mt-8"
          disabled={postItemMutation.isPending}
          onClick={() => {
            // Check images and set error if needed
            if (images.length === 0) {
              setImageError(t('post_item.image_required'));
            }
            // Always run form validation to show other errors
            form.handleSubmit(onSubmit)();
          }}
        >
          {postItemMutation.isPending ? t('post_item.posting') : t('post_item.post_item')}
        </Button>
      </form>
    </div>
  );
}
