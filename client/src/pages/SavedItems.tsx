import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Heart, X } from "lucide-react";
import type { Item } from "@shared/schema";

export default function SavedItems() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const { data: savedItems = [], isLoading } = useQuery<Item[]>({
    queryKey: ["/api/saved-items"],
  });

  const removeSavedItemMutation = useMutation({
    mutationFn: async (itemId: number) => {
      const response = await fetch(`/api/saved-items/${itemId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to remove item");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Item removed",
        description: "Item removed from your saved items",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/saved-items"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg-cream">
        <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 px-4 py-3 border-b border-light-gray/50">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              className="p-2 rounded-full bg-light-gray/50"
              onClick={() => setLocation("/profile")}
            >
              <ArrowLeft className="w-5 h-5 text-text-dark" />
            </Button>
            <h1 className="text-lg font-semibold text-text-dark">{t('saved_items.title')}</h1>
            <div className="w-10" />
          </div>
        </header>
        <div className="px-4 py-6">
          <div className="grid grid-cols-2 gap-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-sm p-3 animate-pulse">
                <div className="aspect-square bg-gray-200 rounded-xl mb-3"></div>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-cream">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 px-4 py-3 border-b border-light-gray/50">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            className="p-2 rounded-full bg-light-gray/50"
            onClick={() => setLocation("/profile")}
          >
            <ArrowLeft className="w-5 h-5 text-text-dark" />
          </Button>
          <h1 className="text-lg font-semibold text-text-dark">{t('saved_items.title')}</h1>
          <div className="w-10" />
        </div>
      </header>

      <div className="px-4 py-6">
        {savedItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Heart className="w-12 h-12 text-text-secondary mb-4" />
            <h2 className="text-lg font-semibold text-text-dark mb-2">No saved items</h2>
            <p className="text-text-secondary text-center mb-6">
              When you find items you like, tap the heart icon to save them here.
            </p>
            <Button
              onClick={() => setLocation("/")}
              className="bg-primary-teal text-white hover:bg-primary-teal/90"
            >
              Browse Items
            </Button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-text-dark">
                {savedItems.length} {savedItems.length === 1 ? t('saved_items.saved_item') : t('saved_items.saved_items')}
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {savedItems.map((item) => (
                <div key={item.id} className="bg-white rounded-2xl shadow-sm overflow-hidden relative">
                  {/* Remove button */}
                  <Button
                    variant="outline"
                    size="sm"
                    className="absolute top-2 right-2 z-10 w-8 h-8 p-0 bg-white/80 backdrop-blur-sm rounded-full border-0 shadow-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeSavedItemMutation.mutate(item.id);
                    }}
                    disabled={removeSavedItemMutation.isPending}
                  >
                    <X className="w-4 h-4 text-gray-600" />
                  </Button>
                  
                  {/* Card content */}
                  <div 
                    className="cursor-pointer"
                    onClick={() => setLocation(`/items/${item.id}`)}
                  >
                    {/* Image */}
                    <div className="aspect-square bg-gray-100 overflow-hidden">
                      {item.images && item.images.length > 0 ? (
                        <img
                          src={item.images[0]}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-100">
                          <Heart className="w-8 h-8 text-gray-400" />
                        </div>
                      )}
                    </div>
                    
                    {/* Details */}
                    <div className="p-3">
                      <h3 className="font-semibold text-text-dark text-sm leading-tight mb-1 line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="text-primary-teal font-bold text-lg mb-2">
                        {item.isFree ? "FREE" : `CHF ${item.price}`}
                      </p>
                      
                      {/* Description - limited to 2 lines */}
                      {item.description && (
                        <p className="text-text-secondary text-xs leading-tight line-clamp-2 mb-2">
                          {item.description}
                        </p>
                      )}
                      
                      {/* Location and time */}
                      <div className="flex items-center justify-between text-xs text-text-secondary">
                        <span className="truncate pr-2">{item.location}</span>
                        <span className="text-xs bg-light-gray/50 px-2 py-1 rounded-full whitespace-nowrap">
                          {item.category}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}