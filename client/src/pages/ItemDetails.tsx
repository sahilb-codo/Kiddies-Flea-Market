import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft, Share2, MapPin, Heart, MessageCircle, Star } from "lucide-react";
import type { Item } from "@shared/schema";

export default function ItemDetails() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: item, isLoading } = useQuery<Item>({
    queryKey: [`/api/items/${id}`],
    enabled: !!id,
  });

  const { data: savedItems = [] } = useQuery<Item[]>({
    queryKey: ["/api/saved-items"],
  });

  const isItemSaved = savedItems.some(savedItem => savedItem.id === item?.id);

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

  const createConversationMutation = useMutation({
    mutationFn: async () => {
      if (!item) throw new Error("No item");
      const response = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemId: item.id,
          sellerId: item.sellerId,
        }),
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to create conversation");
      return response.json();
    },
    onSuccess: () => {
      setLocation("/messages");
      toast({
        title: "Message started",
        description: "You can now chat with the seller",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg-cream">
        <div className="animate-pulse">
          <div className="w-full h-80 bg-gray-200" />
          <div className="p-4 space-y-4">
            <div className="h-8 bg-gray-200 rounded w-3/4" />
            <div className="h-4 bg-gray-200 rounded w-full" />
            <div className="h-4 bg-gray-200 rounded w-2/3" />
          </div>
        </div>
      </div>
    );
  }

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

  const isOwner = user?.id === item?.sellerId;
  const displayPrice = item.isFree ? "FREE" : `CHF ${item.price}`;
  const priceColor = item.isFree ? "text-accent-coral" : "text-primary-teal";

  const updateStatusMutation = useMutation({
    mutationFn: async (status: string) => {
      await apiRequest(`/api/items/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
        headers: { "Content-Type": "application/json" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/items", id] });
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

  return (
    <div className="min-h-screen bg-bg-cream pb-24">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 px-4 py-3 border-b border-light-gray/50">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            className="p-2 rounded-full bg-light-gray/50"
            onClick={() => setLocation("/")}
          >
            <ArrowLeft className="w-5 h-5 text-text-dark" />
          </Button>
          <h1 className="text-lg font-semibold text-text-dark">Item Details</h1>
          <Button
            variant="ghost"
            size="sm"
            className="p-2 rounded-full bg-light-gray/50"
          >
            <Share2 className="w-5 h-5 text-text-secondary" />
          </Button>
        </div>
      </header>

      {/* Item Image */}
      <div className="w-full h-80 bg-gray-200">
        {item.images && item.images.length > 0 ? (
          <img
            src={item.images[0]}
            alt={item.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-light-gray">
            <span className="text-text-secondary">No image</span>
          </div>
        )}
      </div>

      {/* Item Details */}
      <div className="px-6 py-6 bg-white">
        <div className="flex items-start justify-between mb-4">
          <h1 className="text-2xl font-semibold text-text-dark flex-1 pr-4">{item.title}</h1>
          <span className={`text-3xl font-bold ${priceColor}`}>
            {displayPrice}
          </span>
        </div>
        
        {/* Full-width description */}
        <div className="mb-6">
          <p className="text-text-secondary leading-relaxed text-base max-w-none">
            {item.description}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-light-gray/50 p-3 rounded-xl">
            <div className="flex items-center space-x-2 mb-1">
              <MapPin className="w-4 h-4 text-primary-teal" />
              <span className="text-sm font-medium text-text-dark">Location</span>
            </div>
            <span className="text-text-secondary">{item.location}</span>
          </div>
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

        {/* Seller Info */}
        <div className="bg-light-gray/30 p-4 rounded-xl mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-primary-teal rounded-full flex items-center justify-center overflow-hidden">
              {(item as any).seller?.profileImageUrl ? (
                <img
                  src={(item as any).seller.profileImageUrl}
                  alt={`${(item as any).seller.firstName || 'Seller'}'s profile`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-white font-semibold">
                  {(item as any).seller?.firstName?.charAt(0) || item.sellerId.substring(0, 2).toUpperCase()}
                </span>
              )}
            </div>
            <div className="flex-1">
              <h3 className="font-medium text-text-dark">
                {(item as any).seller?.firstName && (item as any).seller?.lastName 
                  ? `${(item as any).seller.firstName} ${(item as any).seller.lastName}`
                  : 'Seller'
                }
              </h3>
              <p className="text-sm text-text-secondary">Active member</p>
            </div>
            <div className="flex items-center space-x-1">
              <Star className="w-4 h-4 text-yellow-400 fill-current" />
              <span className="text-sm font-medium text-text-dark">4.9</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        {!isOwner && (
          <div className="flex space-x-3 px-2">
            <Button
              className="flex-1 bg-primary-teal hover:bg-primary-teal/90 text-white py-4 rounded-xl text-lg"
              onClick={() => createConversationMutation.mutate()}
              disabled={createConversationMutation.isPending}
            >
              <MessageCircle className="w-5 h-5 mr-2" />
              Contact Seller
            </Button>
            <Button
              variant="outline"
              size="lg"
              className={`rounded-xl border-0 py-4 px-6 ${
                isItemSaved 
                  ? "bg-accent-coral/10 hover:bg-accent-coral/20" 
                  : "bg-light-gray/50 hover:bg-light-gray/80"
              }`}
              onClick={() => toggleSaveMutation.mutate(item.id)}
              disabled={toggleSaveMutation.isPending}
            >
              <Heart 
                className={`w-12 h-12 ${
                  isItemSaved 
                    ? "text-accent-coral" 
                    : "text-text-secondary"
                }`}
                fill={isItemSaved ? "currentColor" : "none"}
              />
            </Button>
          </div>
        )}

        {isOwner && (
          <div className="space-y-3 px-2">
            <Button 
              className="w-full bg-light-gray text-text-dark hover:bg-light-gray/80 py-4 rounded-xl text-lg"
              onClick={() => setLocation(`/edit-item/${item.id}`)}
            >
              Edit Item
            </Button>
            <div className="flex space-x-3">
              <Button
                variant="outline"
                className="flex-1 border-primary-teal text-primary-teal hover:bg-primary-teal/10"
                onClick={() => updateStatusMutation.mutate(item.status === "reserved" ? "available" : "reserved")}
                disabled={updateStatusMutation.isPending}
              >
                {item.status === "reserved" ? "Mark as Available" : "Mark as Reserved"}
              </Button>
              <Button
                variant="outline"
                className="flex-1 border-accent-coral text-accent-coral hover:bg-accent-coral/10"
                onClick={() => updateStatusMutation.mutate("sold")}
                disabled={updateStatusMutation.isPending}
              >
                Mark as Sold
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
