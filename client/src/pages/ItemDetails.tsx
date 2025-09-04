import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft, Share2, MapPin, Heart, MessageCircle, Star } from "lucide-react";
import type { Item } from "@shared/schema";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import RatingDisplay from "@/components/RatingDisplay";

// Extended type for item details with seller information
type ItemWithSeller = Item & {
  seller: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    profileImageUrl: string | null;
  };
};

export default function ItemDetails() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // All queries and mutations must be defined at the top level
  const { data: item, isLoading } = useQuery<ItemWithSeller>({
    queryKey: [`/api/items/${id}`],
    enabled: !!id,
  });

  const { data: savedItems = [] } = useQuery<Item[]>({
    queryKey: ["/api/saved-items"],
    enabled: !!user, // Only fetch when user is available
  });

  const isItemSaved = savedItems.some(savedItem => savedItem.id === item?.id);
  const isOwner = user?.id === item?.sellerId;
  const displayPrice = item?.isFree ? "FREE" : `CHF ${item?.price}`;
  const priceColor = item?.isFree ? "text-accent-coral" : "text-primary-teal";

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
        description: "Failed to update saved items",
        variant: "destructive",
      });
    },
  });

  const handleMessageSeller = () => {
    if (!item) return;
    // Navigate to message interface without creating conversation yet
    setLocation(`/compose?itemId=${item.id}&sellerId=${item.sellerId}`);
  };

  const handleShare = async () => {
    if (!item) return;
    
    const shareUrl = `${window.location.origin}/share/item/${item.id}`;
    
    // Check if Web Share API is available (mobile devices)
    if (navigator.share) {
      try {
        await navigator.share({
          title: item.title,
          text: `Check out this ${item.title} for ${item.isFree ? 'FREE' : `CHF ${item.price}`} on Kiddies Marketplace`,
          url: shareUrl,
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(shareUrl);
        toast({
          title: "Link copied!",
          description: "Share link has been copied to clipboard",
        });
      } catch (err) {
        // Final fallback: show the URL
        toast({
          title: "Share this item",
          description: shareUrl,
        });
      }
    }
  };

  const updateStatusMutation = useMutation({
    mutationFn: async (status: string) => {
      const response = await fetch(`/api/items/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to update status");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/items/${id}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/items"] });
      toast({
        title: "Status updated",
        description: "Item status has been updated successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update item status. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Handle loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg-cream">
        <div className="animate-pulse">
          <div className="aspect-square w-full bg-gray-200" />
          <div className="p-4 space-y-4">
            <div className="h-8 bg-gray-200 rounded w-3/4" />
            <div className="h-4 bg-gray-200 rounded w-full" />
            <div className="h-4 bg-gray-200 rounded w-2/3" />
          </div>
        </div>
      </div>
    );
  }

  // Handle item not found
  if (!item) {
    return (
      <div className="min-h-screen bg-bg-cream flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-text-dark mb-2">Item not found</h2>
          <Button onClick={() => setLocation("/")} variant="outline">
            Go back home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-bg-cream overflow-hidden">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md flex-shrink-0 px-4 py-3 border-b border-light-gray/50 z-50">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            className="p-2"
            onClick={() => setLocation("/")}
          >
            <ArrowLeft className="w-5 h-5 text-text-dark" />
          </Button>
          <h1 className="text-lg font-semibold text-text-dark">Item Details</h1>
          <Button
            variant="ghost"
            size="sm"
            className="p-2"
            onClick={handleShare}
          >
            <Share2 className="w-5 h-5 text-text-dark" />
          </Button>
        </div>
      </header>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto pb-32 md:pb-4">
        {/* Image Section */}
        <div className="relative">
        {item.images && item.images.length > 0 ? (
          <Carousel className="w-full">
            <CarouselContent>
              {item.images.map((image, index) => (
                <CarouselItem key={index}>
                  <div className="aspect-square w-full">
                    <img
                      src={image}
                      alt={`${item.title} - Image ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            {item.images.length > 1 && (
              <>
                <CarouselPrevious className="left-4" />
                <CarouselNext className="right-4" />
              </>
            )}
          </Carousel>
        ) : (
          <div className="w-full h-80 flex items-center justify-center bg-light-gray">
            <span className="text-text-secondary">No image</span>
          </div>
        )}
        
        {/* Save Button */}
        {!isOwner && (
          <Button
            variant="ghost"
            size="sm"
            className="absolute top-4 right-4 bg-white/80 backdrop-blur-sm hover:bg-white/90 z-10"
            onClick={() => toggleSaveMutation.mutate(item.id)}
          >
            <Heart 
              className={`w-5 h-5 ${isItemSaved ? 'text-accent-coral' : 'text-gray-600'}`}
              fill={isItemSaved ? "currentColor" : "none"}
            />
          </Button>
        )}
      </div>

      {/* Item Details */}
      <div className="px-4 py-6 bg-white">
        <div className="flex items-start justify-between mb-4">
          <h1 className="text-2xl font-semibold text-text-dark flex-1 pr-4">{item.title}</h1>
          <span className={`text-3xl font-bold ${priceColor}`}>
            {displayPrice}
          </span>
        </div>
        
        {/* Description */}
        <div className="mb-6">
          <p className="text-text-secondary leading-relaxed text-base">
            {item.description}
          </p>
        </div>

        {(item.ageRange || item.size) && (
          <div className="grid grid-cols-2 gap-4 mb-6">
            {item.ageRange && (
              <div className="bg-light-gray/50 p-3 rounded-xl">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-sm font-medium text-text-dark">Age Range</span>
                </div>
                <span className="text-text-secondary">{item.ageRange}</span>
              </div>
            )}
            {item.size && (
              <div className="bg-light-gray/50 p-3 rounded-xl">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-sm font-medium text-text-dark">Size</span>
                </div>
                <span className="text-text-secondary">{item.size}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Seller Information */}
      {isOwner && (
        <div className="px-4 py-4 bg-white border-t border-light-gray/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <img
                src={user?.profileImageUrl || "/default-avatar.svg"}
                alt={`${user?.firstName} ${user?.lastName}`}
                className="w-12 h-12 rounded-full object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = "/default-avatar.svg";
                }}
              />
              <div>
                <p className="font-medium text-text-dark">
                  {user?.firstName} {user?.lastName} (You)
                </p>
                <div className="flex items-center space-x-1">
                  <MapPin className="w-3 h-3 text-text-secondary" />
                  <span className="text-sm text-text-secondary">{item.location}</span>
                </div>
              </div>
            </div>
            <RatingDisplay userId={user?.id || ""} size="sm" />
          </div>
        </div>
      )}

      {!isOwner && (
        <div className="px-4 py-4 bg-white border-t border-light-gray/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <img
                src={item.seller.profileImageUrl || "/default-avatar.svg"}
                alt={`${item.seller.firstName} ${item.seller.lastName}`}
                className="w-12 h-12 rounded-full object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = "/default-avatar.svg";
                }}
              />
              <div>
                <p className="font-medium text-text-dark">
                  {item.seller.firstName} {item.seller.lastName}
                </p>
                <div className="flex items-center space-x-1">
                  <MapPin className="w-3 h-3 text-text-secondary" />
                  <span className="text-sm text-text-secondary">{item.location}</span>
                </div>
              </div>
            </div>
            <RatingDisplay userId={item?.seller?.id || item?.sellerId || ""} size="sm" />
          </div>
        </div>
      )}
      </div>

      {/* Action Buttons - Fixed position for mobile */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-light-gray/50 p-4 pb-6 z-50 md:relative md:bottom-auto md:left-auto md:right-auto md:z-auto">
        {/* Show buttons immediately when item is loaded, don't wait for user */}
        {item && (
          <>
            {/* Buyer actions - show immediately if not owner */}
            {user !== null && !isOwner && (
              <div className="flex items-center justify-center space-x-4">
                <Button
                  variant="outline"
                  className={`w-14 h-14 p-0 rounded-full border-2 ${
                    isItemSaved 
                      ? "bg-white/90 hover:bg-white border-accent-coral" 
                      : "bg-white/70 hover:bg-white/90 border-gray-300"
                  }`}
                  onClick={() => toggleSaveMutation.mutate(item.id)}
                  disabled={toggleSaveMutation.isPending}
                >
                  <Heart 
                    className={`w-6 h-6 ${
                      isItemSaved 
                        ? "text-accent-coral" 
                        : "text-text-secondary"
                    }`}
                    fill={isItemSaved ? "currentColor" : "none"}
                  />
                </Button>
                <Button
                  className="bg-primary-teal hover:bg-primary-teal/90 text-white py-4 px-6 rounded-xl text-lg font-medium"
                  onClick={handleMessageSeller}
                >
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Message Seller
                </Button>
              </div>
            )}
            
            {/* Show login prompt if user is not authenticated */}
            {user === null && (
              <div className="text-center">
                <Button
                  variant="outline"
                  onClick={() => window.location.href = "/api/login"}
                  className="px-6 py-3"
                >
                  Login to Message Seller
                </Button>
              </div>
            )}

            {/* Owner actions - show immediately if owner */}
            {user !== null && isOwner && (
              <div className="flex justify-center">
                <Button 
                  className="px-8 py-3 bg-light-gray text-text-dark hover:bg-light-gray/80 rounded-xl"
                  onClick={() => setLocation(`/edit-item/${item.id}`)}
                >
                  Edit Item
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}