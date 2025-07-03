import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useRoute } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ArrowLeft, Upload, X } from "lucide-react";
import { insertItemSchema } from "@shared/schema";
import { z } from "zod";
import { useState, useEffect } from "react";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import ImageUpload from "@/components/ImageUpload";
import type { Item } from "@shared/schema";

const editItemSchema = insertItemSchema.extend({
  images: z.array(z.string()).optional(),
});

type EditItemForm = z.infer<typeof editItemSchema>;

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

const conditions = [
  { value: "new", label: "New" },
  { value: "like-new", label: "Like New" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
  { value: "poor", label: "Poor" },
];

const ageRanges = [
  { value: "0-6m", label: "0-6 months" },
  { value: "6-12m", label: "6-12 months" },
  { value: "1-2y", label: "1-2 years" },
  { value: "2-3y", label: "2-3 years" },
  { value: "3-4y", label: "3-4 years" },
  { value: "4-5y", label: "4-5 years" },
  { value: "5-6y", label: "5-6 years" },
  { value: "6-8y", label: "6-8 years" },
  { value: "8-10y", label: "8-10 years" },
  { value: "10+y", label: "10+ years" },
];

export default function EditItem() {
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/edit/:id");
  const itemId = parseInt(params?.id || "0");
  const { toast } = useToast();
  const [images, setImages] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [isFree, setIsFree] = useState(false);

  const { data: item, isLoading } = useQuery<Item>({
    queryKey: [`/api/items/${itemId}`],
    enabled: !!itemId,
  });

  const form = useForm<EditItemForm>({
    resolver: zodResolver(editItemSchema),
    defaultValues: {
      title: "",
      description: "",
      price: "",
      category: "",
      size: "",
      ageRange: "",
      condition: "",
      location: "Thalwil",
    },
  });

  // Update form values when item data is loaded
  useEffect(() => {
    if (item) {
      form.reset({
        title: item.title,
        description: item.description ?? "",
        price: item.price ?? "",
        category: item.category,
        size: item.size ?? "",
        ageRange: item.ageRange ?? "",
        condition: item.condition ?? "",
        location: item.location ?? "Thalwil",
      });
      setIsFree(item.isFree ?? false);
      setExistingImages(item.images ?? []);
    }
  }, [item, form]);

  const updateItemMutation = useMutation({
    mutationFn: async (data: EditItemForm & { images?: File[]; isFree: boolean }) => {
      const formData = new FormData();
      
      // Add text fields
      Object.entries(data).forEach(([key, value]) => {
        if (key !== "images" && value !== undefined && value !== null) {
          formData.append(key, value.toString());
        }
      });
      
      formData.append("isFree", data.isFree.toString());
      
      // Add existing images
      if (existingImages.length > 0) {
        formData.append("existingImages", JSON.stringify(existingImages));
      }
      
      // Add new images
      if (data.images) {
        data.images.forEach((image) => {
          formData.append("images", image);
        });
      }

      const response = await fetch(`/api/items/${itemId}`, {
        method: "PATCH",
        body: formData,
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
      queryClient.invalidateQueries({ queryKey: ["/api/items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/my-items"] });
      queryClient.invalidateQueries({ queryKey: [`/api/items/${itemId}`] });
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

  const onSubmit = (data: EditItemForm) => {
    updateItemMutation.mutate({ ...data, images, isFree });
  };

  const removeExistingImage = (imageUrl: string) => {
    setExistingImages(prev => prev.filter(img => img !== imageUrl));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg-cream flex items-center justify-center">
        <div className="text-text-secondary">Loading item...</div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-bg-cream flex items-center justify-center">
        <div className="text-text-secondary">Item not found</div>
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
            className="text-text-dark font-medium"
            onClick={() => setLocation("/listings")}
          >
            Cancel
          </Button>
          <h1 className="text-lg font-semibold text-text-dark">Edit Item</h1>
          <Button
            variant="ghost"
            className="text-primary-teal font-medium"
            onClick={form.handleSubmit(onSubmit)}
            disabled={updateItemMutation.isPending}
          >
            {updateItemMutation.isPending ? "Saving..." : "Save"}
          </Button>
        </div>
      </header>

      <div className="px-4 py-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Images Section */}
            <div className="space-y-4">
              <Label className="text-base font-medium text-text-dark">Photos</Label>
              
              {/* Existing Images */}
              {existingImages.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-sm text-text-secondary">Current Photos</Label>
                  <div className="flex gap-2 flex-wrap">
                    {existingImages.map((imageUrl, index) => (
                      <div key={index} className="relative">
                        <img
                          src={imageUrl}
                          alt={`Current ${index + 1}`}
                          className="w-20 h-20 object-cover rounded-lg border border-light-gray"
                        />
                        <button
                          type="button"
                          onClick={() => removeExistingImage(imageUrl)}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-sm hover:bg-red-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* New Images Upload */}
              <ImageUpload
                images={images}
                onImagesChange={setImages}
                maxImages={5 - existingImages.length}
              />
            </div>

            {/* Title */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-medium text-text-dark">Title</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="What are you selling?"
                      className="border-light-gray focus:border-primary-teal"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Description */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-medium text-text-dark">Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe your item..."
                      className="border-light-gray focus:border-primary-teal min-h-[100px]"
                      {...field}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Price */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base font-medium text-text-dark">Price</Label>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="isFree"
                    checked={isFree}
                    onCheckedChange={setIsFree}
                  />
                  <Label htmlFor="isFree" className="text-sm text-text-secondary">
                    Free to give away
                  </Label>
                </div>
              </div>
              
              {!isFree && (
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary">
                            CHF
                          </span>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            className="pl-12 border-light-gray focus:border-primary-teal"
                            {...field}
                            value={field.value ?? ""}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>

            {/* Category */}
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-medium text-text-dark">Category</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="border-light-gray focus:border-primary-teal">
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Additional Details */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="size"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-text-dark">Size</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., 92, 3T"
                        className="border-light-gray focus:border-primary-teal"
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="ageRange"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-text-dark">Age Range</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="border-light-gray focus:border-primary-teal">
                          <SelectValue placeholder="Select age" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ageRanges.map((range) => (
                          <SelectItem key={range.value} value={range.value}>
                            {range.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Condition */}
            <FormField
              control={form.control}
              name="condition"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-medium text-text-dark">Condition</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="border-light-gray focus:border-primary-teal">
                        <SelectValue placeholder="Select condition" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {conditions.map((condition) => (
                        <SelectItem key={condition.value} value={condition.value}>
                          {condition.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Location */}
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-medium text-text-dark">Location</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Where is this item located?"
                      className="border-light-gray focus:border-primary-teal"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </div>
    </div>
  );
}