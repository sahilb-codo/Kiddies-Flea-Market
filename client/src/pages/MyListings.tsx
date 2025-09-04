import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Edit, Trash2, Eye, MoreVertical, MapPin, Star } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Item } from "@shared/schema";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import BuyerSelectionDialog from "@/components/BuyerSelectionDialog";

export default function MyListings() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation();
  const [buyerDialogOpen, setBuyerDialogOpen] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);

  const { data: myItems = [], isLoading } = useQuery<Item[]>({
    queryKey: ["/api/my-items"],
  });

  const deleteItemMutation = useMutation({
    mutationFn: async (itemId: number) => {
      const response = await fetch(`/api/items/${itemId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to delete item");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: t('listings.item_archived'),
        description: t('listings.item_archived_description'),
      });
      queryClient.invalidateQueries({ queryKey: ["/api/my-items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/items"] });
    },
    onError: (error) => {
      toast({
        title: t('listings.archive_failed'),
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateItemStatusMutation = useMutation({
    mutationFn: async ({ itemId, status, buyerId }: { itemId: number; status: string; buyerId?: string }) => {
      const response = await fetch(`/api/items/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status, buyerId }),
      });
      if (!response.ok) throw new Error("Failed to update item status");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Status updated",
        description: "Your item status has been updated.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/my-items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/items"] });
    },
    onError: (error) => {
      toast({
        title: "Failed to update status",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleMarkAsSold = (itemId: number) => {
    setSelectedItemId(itemId);
    setBuyerDialogOpen(true);
  };

  const handleBuyerSelection = (buyerId: string) => {
    if (selectedItemId) {
      updateItemStatusMutation.mutate({ 
        itemId: selectedItemId, 
        status: 'sold', 
        buyerId 
      });
      setSelectedItemId(null);
    }
  };

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case "available":
        return "bg-green-100 text-green-800";
      case "reserved":
        return "bg-yellow-100 text-yellow-800";
      case "sold":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-blue-100 text-blue-800";
    }
  };

  const getStatusText = (status: string | null) => {
    switch (status) {
      case "available":
        return t('listings.available');
      case "reserved":
        return t('listings.reserved');
      case "sold":
        return t('listings.sold');
      default:
        return "Active";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg-cream flex items-center justify-center">
        <div className="text-text-secondary">Loading your listings...</div>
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
            onClick={() => setLocation("/profile")}
          >
            <ArrowLeft className="w-5 h-5 text-text-dark" />
          </Button>
          <h1 className="text-lg font-semibold text-text-dark">{t('listings.title')}</h1>
          <Button
            variant="ghost"
            size="sm"
            className="p-2 rounded-full bg-light-gray/50"
            onClick={() => setLocation("/post")}
          >
            <span className="text-primary-teal text-2xl">+</span>
          </Button>
        </div>
      </header>

      <div className="px-4 py-6">
        {/* Stats */}
        <div className="bg-white rounded-xl p-4 mb-6">
          <div className="flex justify-between items-center">
            <div className="text-center">
              <div className="text-2xl font-bold text-text-dark">
                {myItems.filter(item => item.status === "available").length}
              </div>
              <div className="text-sm text-text-secondary">{t('listings.available')}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-text-dark">
                {myItems.filter(item => item.status === "reserved").length}
              </div>
              <div className="text-sm text-text-secondary">{t('listings.reserved')}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-text-dark">
                {myItems.filter(item => item.status === "sold").length}
              </div>
              <div className="text-sm text-text-secondary">{t('listings.sold')}</div>
            </div>
          </div>
        </div>

        {/* Items List */}
        {myItems.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-text-secondary mb-4">No items listed yet</div>
            <Button
              onClick={() => setLocation("/post")}
              className="bg-primary-teal text-white hover:bg-primary-teal/90"
            >
              Post Your First Item
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {myItems.map((item) => (
              <div 
                key={item.id} 
                className="bg-white rounded-xl p-4 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setLocation(`/edit-item/${item.id}`)}
              >
                <div className="flex space-x-4">
                  {/* Item Image */}
                  <div className="w-20 h-20 bg-gray-200 rounded-lg flex-shrink-0">
                    {item.images && item.images.length > 0 ? (
                      <img
                        src={item.images[0]}
                        alt={item.title}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-light-gray rounded-lg">
                        <span className="text-text-secondary text-xs">No image</span>
                      </div>
                    )}
                  </div>

                  {/* Item Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-text-dark truncate pr-2">
                          {item.title}
                        </h3>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge className={getStatusColor(item.status)}>
                            {getStatusText(item.status)}
                          </Badge>
                          <span className="text-primary-teal font-medium">
                            {item.isFree ? "FREE" : `CHF ${item.price}`}
                          </span>
                        </div>
                        <p className="text-sm text-text-secondary mt-1 capitalize truncate">
                          {item.category?.replace('-', ' ')} • {item.location}
                        </p>
                      </div>

                      {/* Actions Menu */}
                      <div className="flex-shrink-0 ml-auto">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="p-2 hover:bg-light-gray/50"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation();
                              setLocation(`/items/${item.id}`);
                            }}
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            {t('listings.view')}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation();
                              setLocation(`/edit-item/${item.id}`);
                            }}
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            {t('listings.edit')}
                          </DropdownMenuItem>
                          {item.status === "available" && (
                            <>
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateItemStatusMutation.mutate({
                                    itemId: item.id,
                                    status: "reserved",
                                  });
                                }}
                              >
                                {t('listings.mark_as_reserved')}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleMarkAsSold(item.id);
                                }}
                              >
                                {t('listings.mark_as_sold')}
                              </DropdownMenuItem>
                            </>
                          )}
                          {item.status === "reserved" && (
                            <>
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleMarkAsSold(item.id);
                                }}
                              >
                                {t('listings.mark_as_sold')}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateItemStatusMutation.mutate({
                                    itemId: item.id,
                                    status: "available",
                                  });
                                }}
                              >
                                {t('listings.mark_as_available')}
                              </DropdownMenuItem>
                            </>
                          )}
                          {item.status === "sold" && (
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                updateItemStatusMutation.mutate({
                                  itemId: item.id,
                                  status: "available",
                                });
                              }}
                            >
                              {t('listings.mark_as_available')}
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteItemMutation.mutate(item.id);
                            }}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            {t('listings.archive')}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Buyer Selection Dialog */}
      <BuyerSelectionDialog
        open={buyerDialogOpen}
        onOpenChange={setBuyerDialogOpen}
        itemId={selectedItemId || 0}
        onSelectBuyer={handleBuyerSelection}
      />
    </div>
  );
}