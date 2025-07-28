import { useEffect, useState } from 'react';
import { notificationService } from '@/services/pushNotifications';
import { Capacitor } from '@capacitor/core';

export interface NotificationPermissions {
  isSupported: boolean;
  isGranted: boolean;
  isNative: boolean;
}

export function useNotifications() {
  const [permissions, setPermissions] = useState<NotificationPermissions>({
    isSupported: false,
    isGranted: false,
    isNative: Capacitor.isNativePlatform()
  });

  const [isInitializing, setIsInitializing] = useState(false);

  useEffect(() => {
    checkPermissions();
  }, []);

  const checkPermissions = async () => {
    try {
      // Check if user has already made a choice and we shouldn't ask again
      const userChoice = localStorage.getItem('notificationChoice');
      if (userChoice === 'skipped') {
        setPermissions({
          isSupported: false,
          isGranted: false,
          isNative: Capacitor.isNativePlatform()
        });
        return;
      }

      if (Capacitor.isNativePlatform()) {
        // Native platform - check existing permissions without requesting
        const permission = await (window as any).Capacitor?.Plugins?.PushNotifications?.checkPermissions?.() || { receive: 'prompt' };
        const granted = permission.receive === 'granted';
        setPermissions({
          isSupported: true,
          isGranted: granted,
          isNative: true
        });
      } else if ('Notification' in window) {
        // Web platform - check web notifications
        const permission = Notification.permission;
        setPermissions({
          isSupported: true,
          isGranted: permission === 'granted',
          isNative: false
        });
      } else {
        setPermissions({
          isSupported: false,
          isGranted: false,
          isNative: false
        });
      }
    } catch (error) {
      console.error('Error checking notification permissions:', error);
    }
  };

  const requestPermissions = async (): Promise<boolean> => {
    setIsInitializing(true);
    
    try {
      const granted = await notificationService.requestPermissions();
      
      if (granted) {
        // Register for push notifications
        await notificationService.registerForPushNotifications();
      }
      
      await checkPermissions();
      return granted;
    } catch (error) {
      console.error('Error requesting permissions:', error);
      return false;
    } finally {
      setIsInitializing(false);
    }
  };

  return {
    permissions,
    requestPermissions,
    isInitializing,
    checkPermissions
  };
}