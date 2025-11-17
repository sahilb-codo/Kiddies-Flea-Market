import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, MessageCircle, MapPin, Globe, ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { useLocation } from "wouter";
import { SWISS_CITIES, getCityDisplayName, getCityRegionDisplay } from "@shared/cities";
import logoPath from "@assets/ChatGPT Image May 18, 2025, 10_25_49 PM_1751742972979.png";

export default function Landing() {
  const { t, i18n } = useTranslation();
  const [, setLocation] = useLocation();
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [showLocationError, setShowLocationError] = useState(false);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'de' ? 'en' : 'de';
    i18n.changeLanguage(newLang);
    localStorage.setItem('language', newLang);
  };

  const handleGetStarted = () => {
    if (!selectedCity) {
      setShowLocationError(true);
      return;
    }
    
    // Save both language and location preferences before signup
    localStorage.setItem('language', i18n.language);
    localStorage.setItem('selectedCity', selectedCity);
    setLocation("/signup");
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

      {/* Location Selection */}
      <div className="px-6 py-4">
        <div className="max-w-md mx-auto space-y-4">
          <Card className="border-primary-teal/20 bg-white/90">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="text-center">
                  <h3 className="font-semibold text-text-dark mb-2">{t('landing.select_location')}</h3>
                  <p className="text-sm text-text-secondary">
                    {i18n.language === 'de' 
                      ? 'Wähle deine Stadt, um Artikel aus deiner Stadt und allen Städten im 5km Umkreis zu sehen'
                      : 'Choose your city to see items from your city and all cities within a 5km radius'
                    }
                  </p>
                </div>
                
                <Select value={selectedCity} onValueChange={(value) => {
                  setSelectedCity(value);
                  setShowLocationError(false);
                  // Set flag to indicate user selected a new area (for profile sync)
                  localStorage.setItem('newAreaSelected', 'true');
                }}>
                  <SelectTrigger className="w-full h-12 text-left border-2 border-primary-teal/20 focus:border-primary-teal rounded-xl px-4">
                    <div className="flex-1 overflow-hidden">
                      <SelectValue 
                        placeholder={i18n.language === 'de' ? 'Stadt auswählen...' : 'Select city...'} 
                        className="w-full text-left"
                      />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="w-80 max-w-none">
                    {SWISS_CITIES.map((city) => (
                      <SelectItem key={city.id} value={city.id} className="cursor-pointer">
                        <div className="flex items-center justify-between w-full min-w-0">
                          <span className="font-medium mr-3 flex-1 truncate">{getCityDisplayName(city, i18n.language)}</span>
                          <span className="text-xs text-text-secondary bg-gray-100 px-2 py-0.5 rounded flex-shrink-0">
                            {city.canton}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                {selectedCity && (
                  <div className="p-4 bg-primary-teal/5 rounded-lg border border-primary-teal/10">
                    <div className="flex items-center justify-center space-x-2">
                      <MapPin className="w-4 h-4 text-primary-teal flex-shrink-0" />
                      <p className="text-sm text-primary-teal text-center font-medium">
                        {getCityRegionDisplay(selectedCity, i18n.language)}
                      </p>
                    </div>
                  </div>
                )}
                
                {showLocationError && (
                  <p className="text-sm text-red-500 text-center">
                    {t('landing.location_required')}
                  </p>
                )}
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
            onClick={handleGetStarted}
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
