import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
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
import { MapPin, Plus, ChevronDown, Check, Search, X } from "lucide-react";
import type { Item } from "@shared/schema";
import { useTranslatedCategories } from "@/utils/categories";
import { SWISS_CITIES, getCitiesWithinRadius, getCityDisplayName, getDistrictsForCity } from "@shared/cities";

// Extended type for item with seller information
type ItemWithSeller = Item & {
  seller: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    profileImageUrl: string | null;
  };
};

export default function Home() {
  const [, setLocation] = useLocation();
  const { t } = useTranslation();
  const translatedCategories = useTranslatedCategories();

  const categories = [
    { id: "all", label: t('home.all_items') },
    ...translatedCategories.map(cat => ({ id: cat.value, label: cat.label }))
  ];

  // Dynamic locations based on selected city (districts for major cities, nearby cities for others)
  const [availableLocations, setAvailableLocations] = useState<string[]>([
    "Thalwil", "Oberrieden", "Rüschlikon", "Horgen", "Kilchberg", "Langnau am Albis"
  ]);

  // Size options for clothes and shoes
  const clothesSizes = [
    "50", "56", "62", "68", "74", "80", "86", "92", "98", "104", "110", "116", 
    "122", "128", "134", "140", "146", "152", "158", "164", "170", "176"
  ];

  const shoesSizes = [
    "16", "17", "18", "19", "20", "21", "22", "23", "24", "25", "26", "27", 
    "28", "29", "30", "31", "32", "33", "34", "35", "36", "37", "38", "39", "40"
  ];

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  // Auto-sync location to profile settings only when entering a new area
  const syncLocationToProfile = async (cityName: string) => {
    try {
      await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ location: cityName }),
      });
    } catch (error) {
      console.error("Failed to sync location to profile:", error);
    }
  };

  // Handle search and location from localStorage
  useEffect(() => {
    const pendingSearch = localStorage.getItem('pendingSearch');
    if (pendingSearch) {
      setSearchQuery(pendingSearch);
      localStorage.removeItem('pendingSearch');
    }
    
    // Set location based on landing page selection
    const userSelectedCity = localStorage.getItem('userSelectedCity');
    const wasNewAreaSelected = localStorage.getItem('newAreaSelected') === 'true';
    let primaryLocationName = '';
    
    if (userSelectedCity) {
      // Check if this is a major city with districts (Zürich, Basel)
      const districts = getDistrictsForCity(userSelectedCity);
      
      if (districts.length > 0) {
        // For major cities, show districts instead of nearby cities
        const districtNames = districts.map(district => getCityDisplayName(district, 'de'));
        setAvailableLocations(districtNames);
        setSelectedLocations([districtNames[0]]); // Select first district by default
        primaryLocationName = districtNames[0];
      } else {
        // For other cities, show nearby cities within 5km radius
        const citiesInRadius = getCitiesWithinRadius(userSelectedCity, 5);
        const cityNames = citiesInRadius.map(city => getCityDisplayName(city, 'de'));
        setAvailableLocations(cityNames);
        setSelectedLocations([cityNames[0]]);
        primaryLocationName = cityNames[0];
      }
      
      // Only auto-sync location to profile if user selected a new area from entry page
      if (wasNewAreaSelected && primaryLocationName) {
        syncLocationToProfile(primaryLocationName);
        localStorage.removeItem('newAreaSelected'); // Clear flag after syncing
      }
    } else {
      // Default to Thalwil region if no city selected
      const defaultCities = getCitiesWithinRadius('thalwil', 5);
      const defaultNames = defaultCities.map(city => getCityDisplayName(city, 'de'));
      setAvailableLocations(defaultNames);
      setSelectedLocations(['Thalwil']);
    }
  }, []);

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

  const toggleSize = (size: string) => {
    setSelectedSizes(prev => {
      if (prev.includes(size)) {
        return prev.filter(s => s !== size);
      } else {
        return [...prev, size];
      }
    });
  };

  // Reset size filter when category changes
  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setSelectedSizes([]);
  };

  // Check if current category supports size filtering
  const showSizeFilter = selectedCategory === "clothes" || selectedCategory === "shoes";
  const predefinedSizes = selectedCategory === "clothes" ? clothesSizes : shoesSizes;

  // Fetch available sizes for the current category
  const { data: availableSizes = [] } = useQuery<string[]>({
    queryKey: ["/api/items/sizes", selectedCategory],
    queryFn: async () => {
      if (!showSizeFilter) return [];
      const response = await fetch(`/api/items/sizes?category=${selectedCategory}`);
      if (!response.ok) return predefinedSizes;
      const sizes = await response.json();
      
      // Combine predefined sizes with actual sizes from database, remove duplicates
      const combinedSizes = predefinedSizes.concat(sizes);
      const allSizes = Array.from(new Set(combinedSizes));
      // Sort numerically where possible, alphabetically otherwise
      return allSizes.sort((a, b) => {
        const numA = parseInt(a);
        const numB = parseInt(b);
        if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
        return a.localeCompare(b);
      });
    },
  });

  const currentSizes = showSizeFilter ? availableSizes : [];

  const { data: items = [], isLoading } = useQuery<ItemWithSeller[]>({
    queryKey: ["/api/items", selectedCategory, selectedLocations, selectedSizes, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCategory !== "all") {
        params.set("category", selectedCategory);
      }
      
      // Send multiple locations as comma-separated string
      if (selectedLocations.length > 0) {
        params.set("location", selectedLocations.join(","));
      }
      
      // Add size filter for clothes and shoes (multiple sizes)
      if (selectedSizes.length > 0 && showSizeFilter) {
        params.set("size", selectedSizes.join(","));
      }
      
      // Add search query
      if (searchQuery.trim()) {
        params.set("search", searchQuery.trim());
      }
      

      
      const response = await fetch(`/api/items?${params}`);
      if (!response.ok) throw new Error("Failed to fetch items");
      return response.json();
    },
  });

  const handleSearchFromHeader = (query: string) => {
    setSearchQuery(query);
  };

  return (
    <div className="min-h-screen bg-bg-cream pb-24">
      <Header onSearch={handleSearchFromHeader} />
      
      {/* Search Indicator */}
      {searchQuery && (
        <div className="px-4 py-3 bg-primary-teal/10 border-b border-primary-teal/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Search className="w-4 h-4 text-primary-teal" />
              <span className="text-sm text-text-secondary">Searching for</span>
              <span className="text-sm font-medium text-text-dark">"{searchQuery}"</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSearchQuery("")}
              className="text-primary-teal p-1 h-auto hover:bg-primary-teal/20"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
      
      {/* Location Bar */}
      <div className="px-4 py-3 bg-white/60 border-b border-light-gray/30">
        <div className="flex items-center space-x-2">
          <MapPin className="w-4 h-4 text-primary-teal" />
          <span className="text-sm text-text-secondary">{t('home.showing_items_in')}</span>
          <span className="text-sm font-medium text-text-dark">
            {selectedLocations.length === 1 
              ? selectedLocations[0]
              : `${selectedLocations.length} locations`
            }
          </span>
          {availableLocations.length > 1 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="text-primary-teal p-0 h-auto flex items-center space-x-1">
                  <span>{t('home.change')}</span>
                  <ChevronDown className="w-3 h-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-80 max-h-96 overflow-y-auto">
                <div className="px-3 py-2 text-xs font-medium text-text-secondary border-b">
                  {t('home.select_multiple_locations')}
                </div>
                <div className="p-2 space-y-1">
                  {availableLocations.map((location: string) => (
                    <div
                      key={location}
                      onClick={() => toggleLocation(location)}
                      className="flex items-center space-x-3 px-2 py-2 rounded-md hover:bg-gray-50 cursor-pointer"
                    >
                      <Checkbox
                        checked={selectedLocations.includes(location)}
                        className="pointer-events-none"
                      />
                      <span className={`text-sm flex-1 ${
                        selectedLocations.includes(location)
                          ? "font-medium text-primary-teal"
                          : "text-text-dark"
                      }`}>
                        {location}
                      </span>
                      {selectedLocations.includes(location) && (
                        <Check className="w-4 h-4 text-primary-teal flex-shrink-0" />
                      )}
                    </div>
                  ))}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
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
              onClick={() => handleCategoryChange(category.id)}
            >
              {category.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Size Filter - Only show for clothes and shoes */}
      {showSizeFilter && (
        <div className="px-4 py-3 bg-white/20">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-text-dark">Size:</span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 bg-white/80 border-white/50 text-text-dark hover:bg-white">
                  <span className="mr-2">
                    {selectedSizes.length === 0 
                      ? t('home.all_sizes') 
                      : selectedSizes.length === 1 
                        ? selectedSizes[0]
                        : t('home.n_sizes', { count: selectedSizes.length })
                    }
                  </span>
                  <ChevronDown className="w-3 h-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56 max-h-72 overflow-y-auto">
                <div className="flex items-center justify-between px-3 py-2 bg-gray-50">
                  <span className="text-xs font-medium text-text-secondary">
                    {t('home.select_multiple_sizes')}
                  </span>
                  {selectedSizes.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedSizes([]);
                      }}
                      className="h-auto p-1 text-xs text-text-secondary hover:text-text-dark"
                    >
                      Clear All
                    </Button>
                  )}
                </div>
                <DropdownMenuSeparator />
                <div className="grid grid-cols-4 gap-1 p-2">
                  {currentSizes.map((size) => (
                    <button
                      key={size}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSize(size);
                      }}
                      className={`
                        p-2 text-sm rounded-md border transition-all duration-200
                        ${selectedSizes.includes(size)
                          ? "bg-primary-teal text-white border-primary-teal shadow-sm"
                          : "bg-white text-text-dark border-gray-200 hover:border-primary-teal hover:bg-primary-teal/5"
                        }
                      `}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                {selectedSizes.length > 0 && (
                  <>
                    <DropdownMenuSeparator />
                    <div className="px-3 py-2 text-xs text-text-secondary">
                      {selectedSizes.length} size{selectedSizes.length !== 1 ? 's' : ''} selected
                    </div>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      )}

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
            <h3 className="text-lg font-semibold text-text-dark mb-2">{t('home.no_items')}</h3>
            <p className="text-text-secondary mb-6">
              {t('home.be_first_to_post')}
            </p>
            <Button
              className="bg-primary-teal hover:bg-primary-teal/90 text-white"
              onClick={() => setLocation("/post")}
            >
              {t('home.post_first_item')}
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
