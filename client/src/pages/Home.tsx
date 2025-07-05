import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import Header from "@/components/Header";
import BottomNavigation from "@/components/BottomNavigation";
import ItemCard from "@/components/ItemCard";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import { MapPin, Plus, ChevronDown, Check } from "lucide-react";
import type { Item } from "@shared/schema";

// Extended type for item with seller information
type ItemWithSeller = Item & {
  seller: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    profileImageUrl: string | null;
  };
};

const categories = [
  { id: "all", label: "All Items" },
  { id: "clothes", label: "Clothes" },
  { id: "shoes", label: "Shoes" },
  { id: "toys-games", label: "Toys & Games" },
  { id: "baby-gear", label: "Baby Gear" },
  { id: "furniture", label: "Furniture" },
  { id: "books-learning", label: "Books & Learning" },
  { id: "outdoor-sports", label: "Outdoor & Sports" },
  { id: "party-seasonal", label: "Party & Seasonal" },
  { id: "feeding-nursing", label: "Feeding & Nursing" },
];

// Cities near Thalwil (within ~20km radius)
const nearbyLocations = [
  "Thalwil",
  "Adliswil",
  "Langnau am Albis",
  "Oberrieden",
  "Horgen",
  "Wädenswil",
  "Richterswil",
  "Kilchberg",
  "Rüschlikon",
  "Stallikon",
  "Uitikon",
];

export default function Home() {
  const [, setLocation] = useLocation();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedLocations, setSelectedLocations] = useState<string[]>(["Thalwil"]);

  const toggleLocation = (location: string) => {
    setSelectedLocations(prev => {
      if (prev.includes(location)) {
        // Don't allow removing all locations
        if (prev.length === 1) return prev;
        return prev.filter(loc => loc !== location);
      } else {
        return [...prev, location];
      }
    });
  };

  const { data: items = [], isLoading } = useQuery<ItemWithSeller[]>({
    queryKey: ["/api/items", selectedCategory, selectedLocations],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCategory !== "all") {
        params.set("category", selectedCategory);
      }
      
      // Send multiple locations as comma-separated string
      if (selectedLocations.length > 0) {
        params.set("location", selectedLocations.join(","));
      }
      
      const response = await fetch(`/api/items?${params}`);
      if (!response.ok) throw new Error("Failed to fetch items");
      return response.json();
    },
  });

  return (
    <div className="min-h-screen bg-bg-cream pb-24">
      <Header />
      
      {/* Location Bar */}
      <div className="px-4 py-3 bg-white/60 border-b border-light-gray/30">
        <div className="flex items-center space-x-2">
          <MapPin className="w-4 h-4 text-primary-teal" />
          <span className="text-sm text-text-secondary">Showing items in</span>
          <span className="text-sm font-medium text-text-dark">
            {selectedLocations.length === 1 
              ? selectedLocations[0]
              : `${selectedLocations.length} locations`
            }
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="text-primary-teal p-0 h-auto flex items-center space-x-1">
                <span>Change</span>
                <ChevronDown className="w-3 h-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              <div className="px-2 py-1.5 text-xs font-medium text-text-secondary">
                Select multiple locations:
              </div>
              <DropdownMenuSeparator />
              {nearbyLocations.map((location) => (
                <DropdownMenuItem
                  key={location}
                  onClick={() => toggleLocation(location)}
                  className="flex items-center space-x-2 px-2 py-1.5"
                >
                  <Checkbox
                    checked={selectedLocations.includes(location)}
                    className="pointer-events-none"
                  />
                  <span className={`${
                    selectedLocations.includes(location)
                      ? "font-medium text-primary-teal"
                      : ""
                  }`}>
                    {location}
                  </span>
                  {selectedLocations.includes(location) && (
                    <Check className="w-3 h-3 text-primary-teal ml-auto" />
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="px-4 py-3 bg-white/30">
        <div className="flex space-x-3 overflow-x-auto scrollbar-hide">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? "default" : "secondary"}
              size="sm"
              className={`whitespace-nowrap rounded-full ${
                selectedCategory === category.id
                  ? "bg-primary-teal text-white hover:bg-primary-teal/90"
                  : "bg-white/80 text-text-dark hover:bg-white"
              }`}
              onClick={() => setSelectedCategory(category.id)}
            >
              {category.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Items Feed */}
      <div className="px-4 py-4">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-sm animate-pulse">
                <div className="w-full h-48 bg-gray-200 rounded-t-2xl" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                  <div className="h-3 bg-gray-200 rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-light-gray rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="w-8 h-8 text-text-secondary" />
            </div>
            <h3 className="text-lg font-semibold text-text-dark mb-2">No items found</h3>
            <p className="text-text-secondary mb-6">
              Be the first to post an item in this category!
            </p>
            <Button
              className="bg-primary-teal hover:bg-primary-teal/90 text-white"
              onClick={() => setLocation("/post")}
            >
              Post First Item
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                onClick={() => setLocation(`/items/${item.id}`)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Floating Action Button */}
      <Button
        className="fixed bottom-24 right-6 w-14 h-14 bg-accent-coral hover:bg-accent-coral/90 rounded-full floating-button"
        onClick={() => setLocation("/post")}
      >
        <Plus className="w-6 h-6 text-white" />
      </Button>

      <BottomNavigation currentPage="home" />
    </div>
  );
}
