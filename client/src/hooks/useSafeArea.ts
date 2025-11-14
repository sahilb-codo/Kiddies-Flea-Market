import { useState, useEffect } from 'react';
import { SafeArea } from 'capacitor-plugin-safe-area';
import { Capacitor } from '@capacitor/core';

interface SafeAreaInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export function useSafeArea() {
  const [insets, setInsets] = useState<SafeAreaInsets>({
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  });

  useEffect(() => {
    // Only get safe area insets on native platforms
    if (Capacitor.isNativePlatform()) {
      SafeArea.getSafeAreaInsets().then((result) => {
        setInsets(result.insets);
        
        // Apply CSS variables for safe area insets
        const root = document.documentElement;
        root.style.setProperty('--safe-area-inset-top', `${result.insets.top}px`);
        root.style.setProperty('--safe-area-inset-right', `${result.insets.right}px`);
        root.style.setProperty('--safe-area-inset-bottom', `${result.insets.bottom}px`);
        root.style.setProperty('--safe-area-inset-left', `${result.insets.left}px`);
      }).catch((error) => {
        console.warn('Failed to get safe area insets:', error);
      });

      // Listen for safe area changes (orientation changes, etc.)
      SafeArea.addListener('safeAreaChanged', (data) => {
        setInsets(data.insets);
        
        // Update CSS variables
        const root = document.documentElement;
        root.style.setProperty('--safe-area-inset-top', `${data.insets.top}px`);
        root.style.setProperty('--safe-area-inset-right', `${data.insets.right}px`);
        root.style.setProperty('--safe-area-inset-bottom', `${data.insets.bottom}px`);
        root.style.setProperty('--safe-area-inset-left', `${data.insets.left}px`);
      });

      return () => {
        SafeArea.removeAllListeners();
      };
    }
  }, []);

  return insets;
}
