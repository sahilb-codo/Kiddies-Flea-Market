import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Download, X, Smartphone, Chrome } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Capacitor } from '@capacitor/core';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export default function AppInstallBanner() {
  const { t } = useTranslation();
  const [showBanner, setShowBanner] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [isPWAInstalled, setIsPWAInstalled] = useState(false);

  useEffect(() => {
    // Check device type
    const userAgent = navigator.userAgent;
    const isIOSDevice = /iPad|iPhone|iPod/.test(userAgent) && !(window as any).MSStream;
    const isAndroidDevice = /Android/.test(userAgent);
    
    setIsIOS(isIOSDevice);
    setIsAndroid(isAndroidDevice);

    // Check if already installed as PWA
    const isPWA = window.matchMedia('(display-mode: standalone)').matches ||
                  (window.navigator as any).standalone === true ||
                  document.referrer.includes('android-app://');
    
    setIsPWAInstalled(isPWA);

    // Check if we should show the banner
    const dismissed = localStorage.getItem('app-install-banner-dismissed');
    const lastShown = localStorage.getItem('app-install-banner-last-shown');
    const now = Date.now();
    const threeDaysAgo = now - (3 * 24 * 60 * 60 * 1000); // 3 days

    // Show banner if:
    // - Not dismissed OR dismissed more than 3 days ago
    // - Not already installed as PWA
    // - Is mobile device
    // - Not running in Capacitor (native app)
    const shouldShow = (dismissed !== 'true' || (lastShown && parseInt(lastShown) < threeDaysAgo)) &&
                       !isPWA &&
                       (isIOSDevice || isAndroidDevice) &&
                       !Capacitor.isNativePlatform();

    console.log('📱 AppInstallBanner: shouldShow logic - dismissed:', dismissed, 'lastShown:', lastShown, 'shouldShow:', shouldShow);

    if (shouldShow) {
      // Small delay to not overwhelm user on page load
      const timer = setTimeout(() => setShowBanner(true), 2000);
      return () => clearTimeout(timer);
    }

    // Listen for PWA install prompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      if (dismissed !== 'true' || (lastShown && parseInt(lastShown) < threeDaysAgo)) {
        setShowBanner(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      // PWA install for Android Chrome
      await deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      
      if (choiceResult.outcome === 'accepted') {
        setDeferredPrompt(null);
        setShowBanner(false);
        localStorage.setItem('app-install-banner-dismissed', 'true');
      }
    } else if (isIOS) {
      // iOS Safari - show instructions
      setShowBanner(false);
      // Could show a modal with iOS install instructions
      alert(t('app.ios_install_instructions', 'Tap the Share button in Safari, then "Add to Home Screen"'));
    } else if (isAndroid) {
      // Android - try to open app store or show instructions
      window.open('https://play.google.com/store/apps/details?id=ch.kiddiesfleamarket.app', '_blank');
    }
  };

  const handleDismiss = () => {
    console.log('📱 AppInstallBanner: handleDismiss called');
    setShowBanner(false);
    
    try {
      localStorage.setItem('app-install-banner-dismissed', 'true');
      localStorage.setItem('app-install-banner-last-shown', Date.now().toString());
      
      // Verify the values were set
      const dismissed = localStorage.getItem('app-install-banner-dismissed');
      const lastShown = localStorage.getItem('app-install-banner-last-shown');
      console.log('📱 AppInstallBanner: localStorage set - dismissed:', dismissed, 'lastShown:', lastShown);
    } catch (error) {
      console.error('📱 AppInstallBanner: Error setting localStorage:', error);
    }
  };

  if (!showBanner || isPWAInstalled || Capacitor.isNativePlatform()) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 z-40 animate-in slide-in-from-bottom-5">
      <Card className="bg-white border border-border-light shadow-lg">
        <div className="flex items-center gap-3 p-4">
          {/* App Icon */}
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-primary-teal rounded-xl flex items-center justify-center">
              <img 
                src="/icon-192.png" 
                alt="Kiddies Flea Market" 
                className="w-10 h-10 rounded-lg"
                onError={(e) => {
                  // Fallback to icon if image fails
                  (e.target as HTMLImageElement).style.display = 'none';
                  const icon = document.createElement('div');
                  icon.innerHTML = '<svg class="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 7v10c0 5.55 3.84 9.95 9 11 5.16-1.05 9-5.45 9-11V7l-10-5z"/></svg>';
                  (e.target as HTMLImageElement).parentNode?.appendChild(icon);
                }}
              />
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-text-primary text-sm">
              {t('app.install_title', 'Get the Kiddies Flea Market App')}
            </h3>
            <p className="text-text-secondary text-xs leading-tight mt-1">
              {t('app.install_description', 'Faster browsing, instant notifications, and works offline')}
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={handleInstallClick}
              className="bg-primary-teal hover:bg-primary-teal/90 text-white text-xs px-3 py-1.5 h-auto"
            >
              {isIOS ? (
                <>
                  <Download className="w-3 h-3 mr-1" />
                  {t('app.install', 'Install')}
                </>
              ) : deferredPrompt ? (
                <>
                  <Chrome className="w-3 h-3 mr-1" />
                  {t('app.add_to_home', 'Add to Home')}
                </>
              ) : (
                <>
                  <Smartphone className="w-3 h-3 mr-1" />
                  {t('app.get_app', 'Get App')}
                </>
              )}
            </Button>
            
            <Button
              size="sm"
              variant="ghost"
              onClick={handleDismiss}
              className="text-text-secondary hover:text-text-primary p-1 h-auto"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}