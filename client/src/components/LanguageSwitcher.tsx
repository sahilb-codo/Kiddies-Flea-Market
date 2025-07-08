import { Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();
  
  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'de' : 'en';
    i18n.changeLanguage(newLang);
    localStorage.setItem('language', newLang);
  };
  
  return (
    <Button 
      variant="ghost" 
      size="sm" 
      className="p-2 rounded-full bg-light-gray/50 hover:bg-light-gray/70"
      onClick={toggleLanguage}
    >
      <Globe className="w-4 h-4 text-text-secondary" />
    </Button>
  );
}