import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Home, MessageCircle, Plus, Users, User } from "lucide-react";
import { notificationService } from "@/services/pushNotifications";

interface BottomNavigationProps {
  currentPage: "home" | "messages" | "post" | "community" | "profile";
}

export default function BottomNavigation({ currentPage }: BottomNavigationProps) {
  const [, setLocation] = useLocation();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const previousUnreadCount = useRef(0);

  // Get unread message count
  // Don't poll when user is creating a post to prevent page reloads
  const { data: unreadData } = useQuery<{ count: number }>({
    queryKey: ["/api/unread-count"],
    refetchInterval: currentPage === "post" ? false : 5000, // Don't poll when posting
    staleTime: 0, // Make sure data is always fresh
  });

  const unreadCount = unreadData?.count || 0;

  // Refresh unread count when currentPage changes (especially when leaving/returning to messages)
  useEffect(() => {
    if (currentPage === "messages") {
      queryClient.invalidateQueries({ queryKey: ["/api/unread-count"] });
      // Clear notifications when user opens messages
      notificationService.clearBadge();
    }
  }, [currentPage, queryClient]);

  // Handle push notification badge updates - only when count actually changes
  useEffect(() => {
    // Only update if the count actually changed
    if (previousUnreadCount.current !== unreadCount) {
      previousUnreadCount.current = unreadCount;
      
      if (unreadCount > 0) {
        notificationService.scheduleBadgeUpdate(unreadCount);
      } else {
        notificationService.clearBadge();
      }
    }
  }, [unreadCount]);

  const navItems = [
    { id: "home", label: t('nav.home'), icon: Home, path: "/" },
    { 
      id: "messages", 
      label: t('nav.messages'), 
      icon: MessageCircle, 
      path: "/messages", 
      ...(unreadCount > 0 && { badge: unreadCount })
    },
    { id: "post", label: t('nav.post'), icon: Plus, path: "/post" },
    { id: "community", label: t('nav.community'), icon: Users, path: "/community" },
    { id: "profile", label: t('nav.profile'), icon: User, path: "/profile" },
  ];

  return (
    <nav className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-md bg-white/90 backdrop-blur-md border-t border-light-gray/50 bottom-nav-height safe-area-bottom">
      <div className="flex items-center justify-between h-full px-1 safe-area-horizontal">
        {navItems.map((item) => {
          const isActive = currentPage === item.id;
          return (
            <Button
              key={item.id}
              variant="ghost"
              className={`flex flex-col items-center justify-center space-y-0.5 p-0.5 h-auto min-w-0 flex-1 max-w-[20%] relative ${
                isActive ? "text-primary-teal" : "text-text-secondary"
              }`}
              onClick={() => setLocation(item.path)}
            >
              <div className="relative">
                <item.icon className="w-5 h-5 mb-0.5" />
                {item.badge && item.badge > 0 && (
                  <div className="absolute -top-1 -right-1 bg-primary-teal text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                    {item.badge > 99 ? "99+" : item.badge}
                  </div>
                )}
              </div>
              <span className="text-[10px] font-medium leading-tight text-center px-0.5">{item.label}</span>
            </Button>
          );
        })}
      </div>
    </nav>
  );
}
