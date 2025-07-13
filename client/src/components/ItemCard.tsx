import { MapPin, Clock, Heart } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import RatingDisplay from "@/components/RatingDisplay";
import type { Item } from "@shared/schema";
import { getCategoryLabel } from "@/utils/categories";

// Extended type for item with seller information
type ItemWithSeller = Item & {
  seller: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    profileImageUrl: string | null;
  };
};

interface ItemCardProps {
  item: ItemWithSeller;
  onClick: () => void;
}

export default function ItemCard({ item, onClick }: ItemCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { t } = useTranslation();

  const { data: savedItems = [] as Item[] } = useQuery<Item[]>({
    queryKey: ["/api/saved-items"],
  });

  const isItemSaved = savedItems.some(savedItem => savedItem.id === item.id);
  const isOwner = user?.id === item.sellerId;

  const toggleSaveMutation = useMutation({
    mutationFn: async (itemId: number) => {
      const method = isItemSaved ? "DELETE" : "POST";
      const response = await fetch(`/api/saved-items/${itemId}`, {
        method,
        credentials: "include",
      });
      if (!response.ok) throw new Error(`Failed to ${isItemSaved ? 'unsave' : 'save'} item`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: isItemSaved ? "Item removed" : "Item saved",
        description: isItemSaved ? "Item removed from your saved items" : "Item added to your saved items",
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

  const formatTime = (date: string | Date) => {
    const now = new Date();
    const itemDate = new Date(date);
    const diffInHours = Math.floor((now.getTime() - itemDate.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  const displayPrice = item.isFree ? "FREE" : `CHF ${item.price}`;
  const priceColor = item.isFree ? "text-accent-coral" : "text-primary-teal";

  return (
    <div
      className="item-card bg-white rounded-2xl shadow-sm mb-4 overflow-hidden cursor-pointer"
      onClick={onClick}
    >
      {/* Item Image */}
      <div className="w-full aspect-square bg-gray-200 relative">
        {item.images && item.images.length > 0 ? (
          <img
            src={item.images[0]}
            alt={item.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              // Hide broken image and show placeholder
              e.currentTarget.style.display = 'none';
              const placeholder = e.currentTarget.nextElementSibling as HTMLElement;
              if (placeholder) placeholder.style.display = 'flex';
            }}
          />
        ) : null}
        <div 
          className="w-full h-full flex items-center justify-center bg-light-gray"
          style={{ display: item.images && item.images.length > 0 ? 'none' : 'flex' }}
        >
          <span className="text-text-secondary">No image</span>
        </div>
        
        {/* Heart button overlay - only show for other users' items */}
        {!isOwner && (
          <Button
            variant="outline"
            size="sm"
            className={`absolute top-3 right-3 w-10 h-10 p-0 rounded-full border-0 shadow-lg ${
              isItemSaved 
                ? "bg-white/90 hover:bg-white" 
                : "bg-white/70 hover:bg-white/90"
            }`}
            onClick={(e) => {
              e.stopPropagation();
              toggleSaveMutation.mutate(item.id);
            }}
            disabled={toggleSaveMutation.isPending}
          >
            <Heart 
              className={`w-5 h-5 ${
                isItemSaved 
                  ? "text-accent-coral" 
                  : "text-gray-600"
              }`}
              fill={isItemSaved ? "currentColor" : "none"}
            />
          </Button>
        )}
      </div>

      {/* Item Details */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-medium text-text-dark text-lg flex-1 line-clamp-1">
            {item.title}
          </h3>
          <span className={`text-lg font-semibold ml-2 ${priceColor}`}>
            {displayPrice}
          </span>
        </div>

        {item.description && (
          <p className="text-text-secondary text-sm mb-3 line-clamp-2">
            {item.description}
          </p>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-xs bg-primary-teal/10 text-primary-teal px-2 py-1 rounded-full">
              {getCategoryLabel(item.category, t)}
            </span>
            {(item.size || item.ageRange) && (
              <span className="text-sm bg-light-gray px-2 py-1 rounded-full text-text-secondary">
                {item.size || item.ageRange}
              </span>
            )}
          </div>

          <div className="flex items-center space-x-1">
            <Clock className="w-3 h-3 text-text-secondary" />
            <span className="text-xs text-text-secondary">
              {formatTime(item.createdAt!)}
            </span>
          </div>
        </div>

        {/* Seller Information */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-light-gray">
          <div className="flex items-center space-x-2">
            <img
              src={item.seller.profileImageUrl || "/default-avatar.svg"}
              alt={`${item.seller.firstName} ${item.seller.lastName}`}
              className="w-6 h-6 rounded-full object-cover"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = "/default-avatar.svg";
              }}
            />
            <div className="flex flex-col">
              <span className="text-sm text-text-dark">
                {item.seller.firstName} {item.seller.lastName}
              </span>
              <div className="flex items-center space-x-1">
                <MapPin className="w-3 h-3 text-text-secondary" />
                <span className="text-xs text-text-secondary">{item.location}</span>
              </div>
            </div>
          </div>
          <RatingDisplay userId={item.seller.id} size="sm" />
        </div>
      </div>
    </div>
  );
}
