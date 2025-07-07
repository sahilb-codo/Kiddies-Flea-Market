import { Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function LanguageSwitcher() {
  return (
    <Button variant="ghost" size="sm" className="p-2">
      <Globe className="w-4 h-4" />
    </Button>
  );
}