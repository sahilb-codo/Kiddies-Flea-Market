import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Home, MessageCircle, Plus, Users, User } from "lucide-react";

interface BottomNavigationProps {
  currentPage: "home" | "messages" | "post" | "community" | "profile";
}

export default function BottomNavigation({ currentPage }: BottomNavigationProps) {
  const [, setLocation] = useLocation();
  const { t } = useTranslation();

  const navItems = [
    { id: "home", label: t('nav.home'), icon: Home, path: "/" },
    { id: "messages", label: t('nav.messages'), icon: MessageCircle, path: "/messages" },
    { id: "post", label: t('nav.post'), icon: Plus, path: "/post" },
    { id: "community", label: t('nav.community'), icon: Users, path: "/community" },
    { id: "profile", label: t('nav.profile'), icon: User, path: "/profile" },
  ];

  return (
    <nav className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-md bg-white/90 backdrop-blur-md border-t border-light-gray/50 bottom-nav-height">
      <div className="flex items-center justify-around h-full px-4">
        {navItems.map((item) => {
          const isActive = currentPage === item.id;
          return (
            <Button
              key={item.id}
              variant="ghost"
              className={`flex flex-col items-center space-y-1 p-2 h-auto ${
                isActive ? "text-primary-teal" : "text-text-secondary"
              }`}
              onClick={() => setLocation(item.path)}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-xs font-medium">{item.label}</span>
            </Button>
          );
        })}
      </div>
    </nav>
  );
}
