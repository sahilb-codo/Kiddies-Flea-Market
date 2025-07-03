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

  // All queries and mutations must be defined at the top level
  const { data: item, isLoading } = useQuery<Item>({
    queryKey: [`/api/items/${id}`],
    enabled: !!id,
  });

  const { data: savedItems = [] } = useQuery<Item[]>({
    queryKey: ["/api/saved-items"],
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

  const startConversationMutation = useMutation({
    mutationFn: async (itemId: number) => {
      const response = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId }),
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to start conversation");
      return response.json();
    },
    onSuccess: (data) => {
      setLocation(`/messages?conversation=${data.id}`);
      toast({
        title: "Message started",
        description: "You can now chat with the seller",
      });
    },
  });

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
            <Share2 className="w-5 h-5 text-text-dark" />
          </Button>
        </div>
      </header>

      {/* Image Section */}
      <div className="relative bg-white">
        {item.images && item.images.length > 0 ? (
          <img
            src={item.images[0]}
            alt={item.title}
            className="w-full h-80 object-cover"
          />
        ) : (
          <div className="w-full h-80 flex items-center justify-center bg-light-gray">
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

        {/* Category and Status */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-text-secondary">Category:</span>
            <span className="text-sm font-medium text-text-dark">{item.category}</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-text-secondary">Status:</span>
            <span className={`text-sm font-medium px-2 py-1 rounded-full ${
              item.status === "available" ? "bg-green-100 text-green-800" :
              item.status === "reserved" ? "bg-yellow-100 text-yellow-800" :
              "bg-red-100 text-red-800"
            }`}>
              {item.status}
            </span>
          </div>
        </div>

        {/* Seller info */}
        <div className="bg-light-gray/30 p-4 rounded-xl mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary-teal rounded-full flex items-center justify-center">
              <span className="text-white font-semibold text-sm">
                S
              </span>
            </div>
            <div>
              <p className="font-medium text-text-dark">
                Seller
              </p>
              <div className="flex items-center space-x-1">
                <Star className="w-4 h-4 text-yellow-500 fill-current" />
                <span className="text-sm text-text-secondary">Trusted member</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-light-gray/50 p-4 pb-6">
        {/* Buyer actions */}
        {!isOwner && (
          <div className="flex space-x-3">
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
                className={`w-12 h-12 ${
                  isItemSaved 
                    ? "text-accent-coral" 
                    : "text-text-secondary"
                }`}
                fill={isItemSaved ? "currentColor" : "none"}
              />
            </Button>
            <Button
              className="flex-1 bg-primary-teal hover:bg-primary-teal/90 text-white py-4 rounded-xl text-lg font-medium"
              onClick={() => startConversationMutation.mutate(item.id)}
              disabled={startConversationMutation.isPending}
            >
              <MessageCircle className="w-5 h-5 mr-2" />
              Message Seller
            </Button>
          </div>
        )}

        {/* Owner actions */}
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