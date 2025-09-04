import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
import { ArrowLeft, Trash2 } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import type { Item } from "@shared/schema";

const categories = [
  { value: "clothes", label: "Clothes" },
  { value: "shoes", label: "Shoes" },
  { value: "toys-games", label: "Toys & Games" },
  { value: "baby-gear", label: "Baby Gear" },
  { value: "furniture", label: "Furniture" },
  { value: "books-learning", label: "Books & Learning" },
  { value: "outdoor-sports", label: "Outdoor & Sports" },
  { value: "party-seasonal", label: "Party & Seasonal" },
  { value: "feeding-nursing", label: "Feeding & Nursing" },
];

// Size options for clothes and shoes
const clothesSizes = [
  "50", "56", "62", "68", "74", "80", "86", "92", "98", "104", "110", "116", 
  "122", "128", "134", "140", "146", "152", "158", "164", "170", "176"
];

const shoesSizes = [
  "16", "17", "18", "19", "20", "21", "22", "23", "24", "25", "26", "27", 
  "28", "29", "30", "31", "32", "33", "34", "35", "36", "37", "38", "39", "40"
];

const createEditItemSchema = (t: any) => z.object({
  title: z.string().min(1, t('validation.title_required')).max(50, t('validation.title_too_long')),
  description: z.string().max(500, t('validation.description_too_long')).optional(),
  category: z.string().min(1, t('validation.category_required')),
  price: z.string().optional(),
  isFree: z.boolean().default(false),
  size: z.string().optional(),
  ageRange: z.string().optional(),
  location: z.string().default("Thalwil"),
});

type EditItemForm = z.infer<ReturnType<typeof createEditItemSchema>>;

export default function EditItem() {
  const [, setLocation] = useLocation();
  const params = useParams();
  const [images, setImages] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [isFree, setIsFree] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const { data: item, isLoading, error } = useQuery({
    queryKey: [`/api/items/${params?.id}`],
    enabled: !!params?.id,
  });

  console.log("EditItem debug:", { params, item, isLoading, error });

  const editItemSchema = createEditItemSchema(t);
  
  const form = useForm<EditItemForm>({
    resolver: zodResolver(editItemSchema),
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

  useEffect(() => {
    if (item) {
      console.log("Loading item data:", item); // Debug log
      const itemData = item as Item; // Type assertion to handle the API response
      
      form.reset({
        title: itemData.title || "",
        description: itemData.description || "",
        category: itemData.category || "",
        price: itemData.price !== null ? itemData.price : "",
        isFree: itemData.isFree || false,
        size: itemData.size || "",
        ageRange: itemData.ageRange || "",
        location: itemData.location || "Thalwil",
      });
      setIsFree(itemData.isFree || false);
      setSelectedCategory(itemData.category || "");
      
      // Set existing images from the item data
      setExistingImages(itemData.images || []);
      setImages([]); // Reset new images
    }
  }, [item, form]);

  const editItemMutation = useMutation({
    mutationFn: async (data: EditItemForm & { images: File[]; existingImages: string[] }) => {
      console.log('🔄 EditItem submission data:', {
        existingImages: data.existingImages,
        newImages: data.images.map(f => f.name),
        totalExisting: data.existingImages.length,
        totalNew: data.images.length
      });
      
      const formData = new FormData();
      
      Object.entries(data).forEach(([key, value]) => {
        if (key !== "images" && key !== "existingImages" && value !== undefined) {
          formData.append(key, value.toString());
        }
      });

      // Add existing images to preserve them
      console.log('📤 Sending existing images:', data.existingImages);
      formData.append("existingImages", JSON.stringify(data.existingImages));

      // Add new images
      data.images.forEach((image, index) => {
        console.log(`📎 Adding new image ${index + 1}: ${image.name}`);
        formData.append("images", image);
      });

      const response = await fetch(`/api/items/${params?.id}`, {
        method: "PATCH",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update item");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Item updated successfully!",
        description: "Your changes have been saved.",
      });
      // Invalidate all relevant caches
      queryClient.invalidateQueries({ queryKey: ["/api/items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/my-items"] });
      queryClient.invalidateQueries({ queryKey: [`/api/items/${params?.id}`] });
      setLocation("/listings");
    },
    onError: (error) => {
      toast({
        title: "Failed to update item",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/items/${params?.id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to delete item");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Item deleted successfully!",
        description: "Your item has been removed.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/my-items"] });
      setLocation("/listings");
    },
    onError: (error) => {
      toast({
        title: "Failed to delete item",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: EditItemForm) => {
    editItemMutation.mutate({ 
      ...data, 
      images, 
      existingImages, 
      isFree 
    } as EditItemForm & { images: File[]; existingImages: string[] });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg-cream flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-teal mx-auto mb-4"></div>
          <p className="text-text-secondary">Loading item...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-cream pb-24">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 px-4 py-3 border-b border-light-gray/50">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            className="text-primary-teal font-medium"
            onClick={() => setLocation("/listings")}
          >
            <ArrowLeft className="w-5 h-5 mr-1" />
            Back
          </Button>
          <h1 className="text-lg font-semibold text-text-dark">Edit Item</h1>
          <div className="flex items-center gap-2">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" className="text-red-500">
                  <Trash2 className="w-5 h-5" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Item</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete this item? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={() => deleteItemMutation.mutate()}
                    className="bg-red-500 hover:bg-red-600"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <Button
              variant="ghost"
              className="text-primary-teal font-medium"
              onClick={form.handleSubmit(onSubmit)}
              disabled={editItemMutation.isPending}
            >
              {editItemMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>
      </header>

      <form onSubmit={form.handleSubmit(onSubmit)} className="px-4 py-6 space-y-6">
        {/* Photo Upload */}
        <div>
          <Label className="text-sm font-medium text-text-dark mb-3 block">Photos</Label>
          <ImageUpload
            images={images}
            onImagesChange={setImages}
            existingImages={existingImages}
            onExistingImagesChange={setExistingImages}
            maxImages={3}
          />
        </div>

        {/* Title */}
        <div>
          <Label htmlFor="title" className="text-sm font-medium text-text-dark mb-2 block">
            Title
          </Label>
          <Input
            id="title"
            placeholder="What are you selling?"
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
            Description
          </Label>
          <Textarea
            id="description"
            placeholder="Describe the item's condition, age, etc."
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
            <Label className="text-sm font-medium text-text-dark mb-2 block">Category</Label>
            <Select 
              value={form.watch("category")} 
              onValueChange={(value) => {
                setSelectedCategory(value);
                form.setValue("category", value);
                // Clear size when category changes
                form.setValue("size", "");
              }}
            >
              <SelectTrigger className="w-full p-4 bg-white border border-light-gray rounded-xl">
                <SelectValue placeholder="Select category" />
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
              Size
            </Label>
            {selectedCategory === "clothes" || selectedCategory === "shoes" ? (
              <Select 
                value={form.watch("size") || ""} 
                onValueChange={(value) => form.setValue("size", value)}
              >
                <SelectTrigger className="w-full p-4 bg-white border border-light-gray rounded-xl">
                  <SelectValue placeholder="Select" />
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
                placeholder="e.g., Large, 3T"
                className="w-full p-4 bg-white border border-light-gray rounded-xl"
                {...form.register("size")}
              />
            )}
          </div>
        </div>

        {/* Price */}
        <div>
          <Label className="text-sm font-medium text-text-dark mb-2 block">Price</Label>
          <div className="flex space-x-3">
            <Input
              placeholder="CHF"
              type="number"
              step="0.01"
              disabled={isFree}
              className="flex-1 p-4 bg-white border border-light-gray rounded-xl disabled:bg-gray-100"
              {...form.register("price")}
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
              }}
            >
              Free
            </Button>
          </div>
        </div>

        {/* Location */}
        <div>
          <Label htmlFor="location" className="text-sm font-medium text-text-dark mb-2 block">
            Location
          </Label>
          <Input
            id="location"
            defaultValue="Thalwil"
            className="w-full p-4 bg-white border border-light-gray rounded-xl"
            {...form.register("location")}
          />
        </div>

        {/* Age Range */}
        <div>
          <Label htmlFor="ageRange" className="text-sm font-medium text-text-dark mb-2 block">
            Age Range (optional)
          </Label>
          <Input
            id="ageRange"
            placeholder="e.g., 2-5 years"
            className="w-full p-4 bg-white border border-light-gray rounded-xl"
            {...form.register("ageRange")}
          />
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          className="w-full bg-primary-teal hover:bg-primary-teal/90 text-white py-4 rounded-xl text-lg mt-8"
          disabled={editItemMutation.isPending}
        >
          {editItemMutation.isPending ? "Saving Changes..." : "Save Changes"}
        </Button>
      </form>
    </div>
  );
}