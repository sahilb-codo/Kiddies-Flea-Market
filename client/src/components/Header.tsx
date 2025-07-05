import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Search, User } from "lucide-react";
import logoPath from "@assets/ChatGPT Image May 18, 2025, 10_25_49 PM_1751742972979.png";

export default function Header() {
  const [, setLocation] = useLocation();

  return (
    <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 px-4 py-3 border-b border-light-gray/50">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <img 
            src={logoPath} 
            alt="Kiddies Flea Market" 
            className="h-12 w-12 object-contain"
          />
          <h1 className="text-lg font-semibold text-primary-teal">Kiddies Flea Market</h1>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button
            variant="ghost"
            size="sm"
            className="p-2 rounded-full bg-light-gray/50"
          >
            <Search className="w-5 h-5 text-text-secondary" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="p-2 rounded-full bg-light-gray/50"
            onClick={() => setLocation("/profile")}
          >
            <User className="w-5 h-5 text-text-secondary" />
          </Button>
        </div>
      </div>
    </header>
  );
}
