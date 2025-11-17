import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import BottomNavigation from "@/components/BottomNavigation";
import { useAuth } from "@/hooks/useAuth";
import { ArrowLeft, List, Heart, History, Settings, Star, MessageSquare, HelpCircle, TrendingUp } from "lucide-react";
import type { Item } from "@shared/schema";
import RatingDisplay from "@/components/RatingDisplay";
import { Capacitor } from "@capacitor/core";
import { apiRequest } from "@/lib/queryClient";

export default function Profile() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { t } = useTranslation();

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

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
      label: t('profile.my_listings'),
      description: `${activeListings} ${t('profile.active')}`,
      onClick: () => setLocation("/listings"),
    },
    {
      icon: Heart,
      label: t('profile.saved_items'),
      description: `${savedItems.length} ${t('profile.saved')}`,
      onClick: () => setLocation("/saved-items"),
    },
    {
      icon: History,
      label: t('profile.purchase_history'),
      description: t('profile.view_past_purchases'),
      onClick: () => setLocation("/purchase-history"),
    },
    {
      icon: MessageSquare,
      label: t('profile.leave_reviews'),
      description: t('profile.rate_purchases'),
      onClick: () => setLocation("/reviews"),
    },
    {
      icon: Settings,
      label: t('profile.settings'),
      description: t('profile.account_preferences'),
      onClick: () => setLocation("/profile/settings"),
    },
  ];

  // Handle logout with platform detection
  const handleLogout = async () => {
    const isNative = Capacitor.isNativePlatform();
    
    if (isNative) {
      // Native apps: Use session-only logout (no external redirect)
      try {
        const response = await apiRequest("/api/logout/session", "POST", {});
        const data = await response.json();
        
        if (data.success) {
          // Successfully logged out - navigate to home
          setLocation("/");
          // Force reload to clear any cached state and trigger auth check
          window.location.reload();
        } else {
          console.error("Logout response indicated failure");
          // Still navigate away even if response wasn't successful
          setLocation("/");
          window.location.reload();
        }
      } catch (error) {
        console.error("Logout request failed:", error);
        // Fallback: navigate to home anyway and let auth check handle it
        setLocation("/");
        window.location.reload();
      }
    } else {
      // Web: Use standard Replit Auth logout with external redirect
      window.location.href = "/api/logout";
    }
  };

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
          <h1 className="text-lg font-semibold text-text-dark">{t('nav.profile')}</h1>
          <div className="w-10 h-10"></div> {/* Spacer to maintain header balance */}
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
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = "/default-avatar.svg";
                  }}
                />
              ) : (
                <img
                  src="/default-avatar.svg"
                  alt="Profile"
                  className="w-full h-full rounded-full object-cover"
                />
              )}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-text-dark">
                {(user as any)?.firstName && (user as any)?.lastName
                  ? `${(user as any).firstName} ${(user as any).lastName}`
                  : (user as any)?.email || "User"}
              </h2>
              <p className="text-text-secondary">{t('profile.member_since')} March 2024</p>
              <div className="mt-1">
                <RatingDisplay userId={(user as any)?.id} />
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="flex space-x-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-text-dark">{soldItems}</div>
              <div className="text-sm text-text-secondary">{t('profile.items_sold')}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-text-dark">{savedItems.length}</div>
              <div className="text-sm text-text-secondary">{t('profile.items_saved')}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-text-dark">{activeListings}</div>
              <div className="text-sm text-text-secondary">{t('profile.active_listings')}</div>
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



        {/* Support & Help */}
        <div className="mt-6 space-y-3">
          <Button
            variant="outline"
            className="w-full flex items-center justify-center space-x-2 py-3 rounded-xl hover:bg-light-gray/50"
            onClick={() => setLocation("/support")}
          >
            <HelpCircle className="w-5 h-5" />
            <span>{t('support.title')}</span>
          </Button>

          {/* Admin Dashboard - Only show for admin users */}
          {user?.email === 'sofiemaltha@gmail.com' && (
            <Button
              variant="outline"
              className="w-full flex items-center justify-center space-x-2 py-3 rounded-xl hover:bg-primary-teal/10 border-primary-teal text-primary-teal"
              onClick={() => setLocation("/admin")}
            >
              <TrendingUp className="w-5 h-5" />
              <span>Admin Dashboard</span>
            </Button>
          )}
        </div>

        {/* Logout Button */}
        <div className="mt-4">
          <Button
            variant="outline"
            className="w-full border-2 border-accent-coral text-accent-coral hover:bg-accent-coral hover:text-white py-3 rounded-xl"
            onClick={handleLogout}
            data-testid="button-logout"
          >
            {t('profile.sign_out')}
          </Button>
        </div>
      </div>

      <BottomNavigation currentPage="profile" />
    </div>
  );
}
