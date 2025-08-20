import { Globe, ChevronDown, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  
  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    // Store in both keys to ensure compatibility
    localStorage.setItem('i18nextLng', lng);
    localStorage.setItem('language', lng);
  };
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="p-2 text-text-secondary hover:bg-light-gray/50 rounded-full"
        >
          <Globe className="w-4 h-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-32">
        <DropdownMenuItem 
          onClick={() => changeLanguage('en')}
          className={`flex items-center justify-between ${i18n.language === 'en' ? 'bg-primary-teal/10' : ''}`}
        >
          English
          {i18n.language === 'en' && <Check className="w-4 h-4 text-primary-teal" />}
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => changeLanguage('de')}
          className={`flex items-center justify-between ${i18n.language === 'de' ? 'bg-primary-teal/10' : ''}`}
        >
          Deutsch
          {i18n.language === 'de' && <Check className="w-4 h-4 text-primary-teal" />}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}