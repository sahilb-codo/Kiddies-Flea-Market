import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Hook to handle PWA-specific language synchronization
 * This ensures language preferences persist properly in PWA context
 */
export function usePWALanguageSync() {
  const { i18n } = useTranslation();

  useEffect(() => {
    // PWA language synchronization logic
    const syncLanguageForPWA = () => {
      // Check if running as PWA
      const isPWA = window.matchMedia('(display-mode: standalone)').matches ||
                    (window.navigator as any).standalone === true ||
                    document.referrer.includes('android-app://');

      if (isPWA) {
        console.log('PWA detected - syncing language preferences');
        
        // Get language from multiple sources
        const urlParams = new URLSearchParams(window.location.search);
        const urlLang = urlParams.get('lang');
        const storedLang = localStorage.getItem('i18nextLng') || localStorage.getItem('language');
        const sessionLang = sessionStorage.getItem('i18nextLng');
        
        // Priority: URL param -> localStorage -> sessionStorage
        const preferredLang = urlLang || storedLang || sessionLang;
        
        if (preferredLang && preferredLang !== i18n.language) {
          console.log('PWA: Switching to preferred language:', preferredLang);
          i18n.changeLanguage(preferredLang);
        }
        
        // Ensure storage is updated
        if (i18n.language) {
          localStorage.setItem('i18nextLng', i18n.language);
          localStorage.setItem('language', i18n.language);
          sessionStorage.setItem('i18nextLng', i18n.language);
        }
      }
    };

    // Run on initial load
    syncLanguageForPWA();

    // Listen for app state changes (PWA specific events)
    const handleAppStateChange = () => {
      setTimeout(syncLanguageForPWA, 100); // Small delay to ensure DOM is ready
    };

    // PWA lifecycle events
    window.addEventListener('appinstalled', handleAppStateChange);
    window.addEventListener('beforeinstallprompt', handleAppStateChange);
    
    // Standard visibility events
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        handleAppStateChange();
      }
    });

    return () => {
      window.removeEventListener('appinstalled', handleAppStateChange);
      window.removeEventListener('beforeinstallprompt', handleAppStateChange);
    };
  }, [i18n]);

  // Return current language info for debugging
  return {
    currentLanguage: i18n.language,
    isReady: i18n.isInitialized
  };
}