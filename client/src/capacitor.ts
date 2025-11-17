import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';

// Global queue for deep links that arrive before React Router is ready
// This solves the cold-start race condition and handles multiple rapid deep links
const pendingDeepLinkQueue: string[] = [];

export function getPendingDeepLinks(): string[] {
  const routes = [...pendingDeepLinkQueue];
  pendingDeepLinkQueue.length = 0; // Clear the queue
  return routes;
}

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
      const route = new URL(url).pathname;
      
      if (route) {
        // Check if router is ready to handle events
        const routerReady = document.body.hasAttribute('data-router-ready');
        
        if (routerReady) {
          // Router is mounted - dispatch event for hot navigation
          console.log('Dispatching deep link event to mounted router:', route);
          window.dispatchEvent(new CustomEvent('deep-link-navigate', { 
            detail: { route },
            cancelable: true 
          }));
        } else {
          // Router not ready (cold start) - add to queue
          console.log('Router not ready, queuing deep link:', route);
          pendingDeepLinkQueue.push(route);
        }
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