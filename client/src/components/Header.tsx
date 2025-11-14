import { useState } from "react";
import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Search, User, X } from "lucide-react";
import logoPath from "@assets/ChatGPT Image May 18, 2025, 10_25_49 PM_1751742972979.png";
import LanguageSwitcher from "./LanguageSwitcher";

interface HeaderProps {
  onSearch?: (query: string) => void;
}

export default function Header({ onSearch }: HeaderProps) {
  const [, setLocation] = useLocation();
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Close modal and trigger search
      setIsSearchOpen(false);

      
      // If we have a search callback, use it
      if (onSearch) {
        onSearch(searchQuery.trim());
      } else {
        // Fallback to localStorage method
        localStorage.setItem('pendingSearch', searchQuery.trim());
        setLocation("/");
      }
      setSearchQuery("");
    }
  };

  return (
    <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 px-4 py-3 border-b border-light-gray/50 safe-area-top safe-area-horizontal">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <img 
            src={logoPath} 
            alt="Kiddies Flea Market" 
            className="h-12 w-12 object-contain"
          />
          <h1 className="text-base sm:text-lg font-semibold text-primary-teal whitespace-nowrap">Kiddies Flea Market</h1>
        </div>
        
        <div className="flex items-center space-x-3">
          <Dialog open={isSearchOpen} onOpenChange={setIsSearchOpen}>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="p-2 rounded-full bg-light-gray/50 hover:bg-light-gray/70"
              >
                <Search className="w-5 h-5 text-text-secondary" />
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Search className="w-5 h-5" />
                  {t('search')}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSearch} className="space-y-4">
                <Input
                  placeholder={t('search_placeholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full"
                  autoFocus
                />
                <div className="flex gap-2">
                  <Button type="submit" className="flex-1 bg-primary-teal hover:bg-primary-teal/90">
                    {t('search')}
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsSearchOpen(false)}
                  >
                    {t('actions.cancel')}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
          
          <LanguageSwitcher />
          <Button
            variant="ghost"
            size="sm"
            className="p-2 rounded-full bg-light-gray/50 hover:bg-light-gray/70"
            onClick={() => setLocation("/profile")}
          >
            <User className="w-5 h-5 text-text-secondary" />
          </Button>
        </div>
      </div>
    </header>
  );
}
