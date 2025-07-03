import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import BottomNavigation from "@/components/BottomNavigation";
import { useAuth } from "@/hooks/useAuth";
import { ArrowLeft, Edit, List, Heart, History, Settings, Star } from "lucide-react";
import type { Item } from "@shared/schema";

export default function Profile() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  const { data: myItems = [] } = useQuery<Item[]>({
    queryKey: ["/api/my-items"],
  });

  const { data: savedItems = [] } = useQuery<Item[]>({
    queryKey: ["/api/saved-items"],
  });

  const activeListings = myItems.filter((item) => item.status === "available").length;
  const soldItems = myItems.filter((item) => item.status === "sold").length;

  const profileActions = [
    {
      icon: List,
      label: "My Listings",
      description: `${activeListings} active`,
      onClick: () => console.log("View my listings"),
    },
    {
      icon: Heart,
      label: "Saved Items",
      description: `${savedItems.length} saved`,
      onClick: () => console.log("View saved items"),
    },
    {
      icon: History,
      label: "Purchase History",
      description: "View past purchases",
      onClick: () => console.log("View purchase history"),
    },
    {
      icon: Settings,
      label: "Settings",
      description: "Account & preferences",
      onClick: () => setLocation("/profile/settings"),
    },
  ];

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
          <h1 className="text-lg font-semibold text-text-dark">Profile</h1>
          <Button
            variant="ghost"
            size="sm"
            className="p-2 rounded-full bg-light-gray/50"
          >
            <Edit className="w-5 h-5 text-text-secondary" />
          </Button>
        </div>
      </header>

      <div className="px-4 py-6">
        {/* Profile Info */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <div className="flex items-center space-x-4 mb-4">
            <div className="w-20 h-20 bg-primary-teal rounded-full flex items-center justify-center">
              {(user as any)?.profileImageUrl ? (
                <img
                  src={(user as any).profileImageUrl}
                  alt="Profile"
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <span className="text-white font-bold text-2xl">
                  {(user as any)?.firstName?.charAt(0) || (user as any)?.id?.substring(0, 2).toUpperCase()}
                </span>
              )}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-text-dark">
                {(user as any)?.firstName && (user as any)?.lastName
                  ? `${(user as any).firstName} ${(user as any).lastName}`
                  : (user as any)?.email || "User"}
              </h2>
              <p className="text-text-secondary">Member since March 2024</p>
              <div className="flex items-center space-x-1 mt-1">
                <Star className="w-4 h-4 text-yellow-400 fill-current" />
                <span className="text-sm font-medium text-text-dark">4.8</span>
                <span className="text-sm text-text-secondary">(23 reviews)</span>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="flex space-x-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-text-dark">{soldItems}</div>
              <div className="text-sm text-text-secondary">Items Sold</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-text-dark">{savedItems.length}</div>
              <div className="text-sm text-text-secondary">Items Saved</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-text-dark">{activeListings}</div>
              <div className="text-sm text-text-secondary">Active Listings</div>
            </div>
          </div>
        </div>

        {/* Profile Actions */}
        <div className="space-y-3">
          {profileActions.map((action, index) => (
            <Button
              key={index}
              variant="ghost"
              className="w-full bg-white rounded-xl p-4 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow h-auto"
              onClick={action.onClick}
            >
              <div className="flex items-center space-x-3">
                <action.icon className="w-5 h-5 text-primary-teal" />
                <div className="text-left">
                  <div className="font-medium text-text-dark">{action.label}</div>
                  <div className="text-sm text-text-secondary">{action.description}</div>
                </div>
              </div>
              <ArrowLeft className="w-5 h-5 text-text-secondary rotate-180" />
            </Button>
          ))}
        </div>

        {/* Logout Button */}
        <div className="mt-8">
          <Button
            variant="outline"
            className="w-full border-2 border-accent-coral text-accent-coral hover:bg-accent-coral hover:text-white py-3 rounded-xl"
            onClick={() => window.location.href = "/api/logout"}
          >
            Sign Out
          </Button>
        </div>
      </div>

      <BottomNavigation currentPage="profile" />
    </div>
  );
}
