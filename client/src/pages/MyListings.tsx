import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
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

export default function MyListings() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: myItems = [], isLoading } = useQuery<Item[]>({
    queryKey: ["/api/my-items"],
  });

  const deleteItemMutation = useMutation({
    mutationFn: async (itemId: number) => {
      const response = await fetch(`/api/items/${itemId}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete item");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Item deleted",
        description: "Your item has been removed from the marketplace.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/my-items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/items"] });
    },
    onError: (error) => {
      toast({
        title: "Failed to delete item",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateItemStatusMutation = useMutation({
    mutationFn: async ({ itemId, status }: { itemId: number; status: string }) => {
      const response = await fetch(`/api/items/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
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
        return "Available";
      case "reserved":
        return "Reserved";
      case "sold":
        return "Sold";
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
          <h1 className="text-lg font-semibold text-text-dark">My Listings</h1>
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
              <div className="text-sm text-text-secondary">Available</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-text-dark">
                {myItems.filter(item => item.status === "reserved").length}
              </div>
              <div className="text-sm text-text-secondary">Reserved</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-text-dark">
                {myItems.filter(item => item.status === "sold").length}
              </div>
              <div className="text-sm text-text-secondary">Sold</div>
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
              <div key={item.id} className="bg-white rounded-xl p-4 shadow-sm">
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
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-text-dark truncate">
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
                        <p className="text-sm text-text-secondary mt-1 capitalize">
                          {item.category?.replace('-', ' ')}
                        </p>

                        {/* Seller Profile (User's own profile) */}
                        <div className="flex items-center justify-between mt-3 pt-3 border-t border-light-gray">
                          <div className="flex items-center space-x-2">
                            <img
                              src={user?.profileImageUrl || "/default-avatar.png"}
                              alt={`${user?.firstName} ${user?.lastName}`}
                              className="w-6 h-6 rounded-full object-cover"
                            />
                            <div className="flex flex-col">
                              <span className="text-sm text-text-dark">
                                {user?.firstName} {user?.lastName}
                              </span>
                              <div className="flex items-center space-x-1">
                                <MapPin className="w-3 h-3 text-text-secondary" />
                                <span className="text-xs text-text-secondary">{item.location}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                            <span className="text-xs text-text-secondary">4.8</span>
                          </div>
                        </div>

                      </div>

                      {/* Actions Menu */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="p-2 hover:bg-light-gray/50"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => setLocation(`/items/${item.id}`)}
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            View
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setLocation(`/edit-item/${item.id}`)}
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          {item.status === "available" && (
                            <DropdownMenuItem
                              onClick={() =>
                                updateItemStatusMutation.mutate({
                                  itemId: item.id,
                                  status: "reserved",
                                })
                              }
                            >
                              Mark as Reserved
                            </DropdownMenuItem>
                          )}
                          {item.status === "reserved" && (
                            <>
                              <DropdownMenuItem
                                onClick={() =>
                                  updateItemStatusMutation.mutate({
                                    itemId: item.id,
                                    status: "sold",
                                  })
                                }
                              >
                                Mark as Sold
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() =>
                                  updateItemStatusMutation.mutate({
                                    itemId: item.id,
                                    status: "available",
                                  })
                                }
                              >
                                Mark as Available
                              </DropdownMenuItem>
                            </>
                          )}
                          {item.status === "sold" && (
                            <DropdownMenuItem
                              onClick={() =>
                                updateItemStatusMutation.mutate({
                                  itemId: item.id,
                                  status: "available",
                                })
                              }
                            >
                              Mark as Available
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            onClick={() => deleteItemMutation.mutate(item.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}