import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Rabbit, Search, User } from "lucide-react";

export default function Header() {
  const [, setLocation] = useLocation();

  return (
    <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 px-4 py-3 border-b border-light-gray/50">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary-teal rounded-lg flex items-center justify-center">
            <Rabbit className="w-4 h-4 text-white" />
          </div>
          <h1 className="text-xl font-semibold text-text-dark">NestCycle</h1>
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
