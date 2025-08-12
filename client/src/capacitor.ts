import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';

export async function initializeCapacitor(): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    return;
  }

  console.log('Initializing Capacitor for native platform');

  try {
    // Configure status bar
    await StatusBar.setStyle({ style: Style.Light });
    await StatusBar.setBackgroundColor({ color: '#ffffff' });

    // Hide splash screen after app loads
    await SplashScreen.hide();

    // Handle app state changes
    App.addListener('appStateChange', ({ isActive }) => {
      console.log('App state changed. Is active?', isActive);
      if (isActive) {
        // App became active - refresh unread count and check auth
        window.dispatchEvent(new CustomEvent('app-resumed'));
        window.dispatchEvent(new CustomEvent('check-auth'));
      }
    });

    // Handle deep links
    App.addListener('appUrlOpen', ({ url }) => {
      console.log('App opened with URL:', url);
      // Handle deep link navigation
      const route = new URL(url).pathname;
      if (route) {
        window.location.href = route;
      }
    });

    console.log('Capacitor initialization complete');
  } catch (error) {
    console.error('Error initializing Capacitor:', error);
  }
}

// Initialize Capacitor when module loads
if (Capacitor.isNativePlatform()) {
  initializeCapacitor();
}