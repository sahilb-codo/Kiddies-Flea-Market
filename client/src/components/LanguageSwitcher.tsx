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
    console.log('LanguageSwitcher: Changing language to', lng);
    i18n.changeLanguage(lng);
    
    // Store in multiple locations for PWA persistence
    localStorage.setItem('i18nextLng', lng);
    localStorage.setItem('language', lng);
    sessionStorage.setItem('i18nextLng', lng);
    sessionStorage.setItem('language', lng);
    
    // Add to URL for PWA sharing and persistence
    const url = new URL(window.location.href);
    url.searchParams.set('lang', lng);
    window.history.replaceState({}, '', url.toString());
    
    // Force a small delay to ensure storage is written
    setTimeout(() => {
      console.log('Language preference stored:', lng);
      console.log('localStorage i18nextLng:', localStorage.getItem('i18nextLng'));
      console.log('sessionStorage i18nextLng:', sessionStorage.getItem('i18nextLng'));
    }, 100);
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