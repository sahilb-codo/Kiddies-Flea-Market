import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Users, MessageCircle, MapPin, Globe } from "lucide-react";
import { useTranslation } from "react-i18next";
import logoPath from "@assets/ChatGPT Image May 18, 2025, 10_25_49 PM_1751742972979.png";

export default function Landing() {
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'de' ? 'en' : 'de';
    i18n.changeLanguage(newLang);
    localStorage.setItem('language', newLang);
  };

  return (
    <div className="min-h-screen bg-bg-cream flex flex-col">
      {/* Language Switcher */}
      <div className="absolute top-4 right-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleLanguage}
          className="text-text-secondary hover:text-primary-teal"
        >
          <Globe className="w-4 h-4 mr-2" />
          {i18n.language === 'de' ? 'EN' : 'DE'}
        </Button>
      </div>

      {/* Header */}
      <header className="px-6 py-8 text-center">
        <div className="flex items-center justify-center space-x-4 mb-4">
          <img 
            src={logoPath} 
            alt="Kiddies Flea Market" 
            className="h-24 w-24 object-contain"
          />
          <h1 className="text-2xl font-bold text-primary-teal">Kiddies Flea Market</h1>
        </div>
        <p className="text-lg text-text-secondary max-w-md mx-auto">
          {t('landing.tagline')}
        </p>
      </header>

      {/* Features */}
      <div className="flex-1 px-6 py-8">
        <div className="grid gap-6 max-w-md mx-auto">
          <Card className="border-0 shadow-sm bg-white/80">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-primary-teal/10 rounded-xl flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-primary-teal" />
                </div>
                <div>
                  <h3 className="font-semibold text-text-dark">{t('landing.local_focus')}</h3>
                  <p className="text-sm text-text-secondary">
                    {t('landing.local_focus_description')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-white/80">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-accent-coral/10 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-accent-coral" />
                </div>
                <div>
                  <h3 className="font-semibold text-text-dark">{t('landing.community_driven')}</h3>
                  <p className="text-sm text-text-secondary">
                    {t('landing.community_driven_description')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-white/80">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-primary-teal/10 rounded-xl flex items-center justify-center">
                  <MessageCircle className="w-6 h-6 text-primary-teal" />
                </div>
                <div>
                  <h3 className="font-semibold text-text-dark">{t('landing.easy_communication')}</h3>
                  <p className="text-sm text-text-secondary">
                    {t('landing.easy_communication_description')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* CTA */}
      <div className="px-6 py-8">
        <div className="max-w-md mx-auto space-y-4">
          <Button 
            className="w-full bg-primary-teal hover:bg-primary-teal/90 text-white py-6 text-lg rounded-2xl"
            onClick={() => {
              // Save language preference before login
              localStorage.setItem('language', i18n.language);
              window.location.href = "/api/login";
            }}
          >
            {t('landing.get_started')}
          </Button>
          <p className="text-xs text-text-secondary text-center">
            {t('landing.join_community')}
          </p>
        </div>
      </div>
    </div>
  );
}
