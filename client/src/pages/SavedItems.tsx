import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Heart } from "lucide-react";
import ItemCard from "@/components/ItemCard";
import type { Item } from "@shared/schema";

export default function SavedItems() {
  const [, setLocation] = useLocation();

  const { data: savedItems = [], isLoading } = useQuery<Item[]>({
    queryKey: ["/api/saved-items"],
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
            <h1 className="text-lg font-semibold text-text-dark">Saved Items</h1>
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
          <h1 className="text-lg font-semibold text-text-dark">Saved Items</h1>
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
                {savedItems.length} saved item{savedItems.length !== 1 ? 's' : ''}
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {savedItems.map((item) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  onClick={() => setLocation(`/item/${item.id}`)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}