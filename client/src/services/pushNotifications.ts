import { PushNotifications, Token, PushNotificationSchema, ActionPerformed } from '@capacitor/push-notifications';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';

export interface NotificationService {
  requestPermissions(): Promise<boolean>;
  registerForPushNotifications(): Promise<string | null>;
  scheduleBadgeUpdate(count: number): Promise<void>;
  clearBadge(): Promise<void>;
}

class CapacitorNotificationService implements NotificationService {
  private isInitialized = false;

  async initialize(): Promise<void> {
    if (this.isInitialized || !Capacitor.isNativePlatform()) {
      return;
    }

    // Request permissions
    await this.requestPermissions();

    // Register for push notifications
    await PushNotifications.register();

    // Setup listeners
    PushNotifications.addListener('registration', (token: Token) => {
      console.log('Push registration success, token: ' + token.value);
      this.sendTokenToServer(token.value);
    });

    PushNotifications.addListener('registrationError', (error: any) => {
      console.error('Error on registration: ' + JSON.stringify(error));
    });

    PushNotifications.addListener('pushNotificationReceived', (notification: PushNotificationSchema) => {
      console.log('Push notification received: ', notification);
      // Handle foreground notification
      this.handleForegroundNotification(notification);
    });

    PushNotifications.addListener('pushNotificationActionPerformed', (notification: ActionPerformed) => {
      console.log('Push notification action performed', notification);
      // Handle notification tap - navigate to messages
      this.handleNotificationTap(notification);
    });

    this.isInitialized = true;
  }

  async requestPermissions(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) {
      return false;
    }

    const result = await PushNotifications.requestPermissions();
    return result.receive === 'granted';
  }

  async registerForPushNotifications(): Promise<string | null> {
    if (!Capacitor.isNativePlatform()) {
      return null;
    }

    await this.initialize();
    await PushNotifications.register();
    return null; // Token will be received via listener
  }

  async scheduleBadgeUpdate(count: number): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    try {
      // Get current language from localStorage
      const currentLanguage = localStorage.getItem('i18nextLng') || 'de';
      const isEnglish = currentLanguage === 'en';

      // Set app icon badge number (iOS/Android)
      try {
        if (Capacitor.isNativePlatform()) {
          // Try multiple badge approaches
          if ((window as any).Capacitor?.Plugins?.Badge) {
            await (window as any).Capacitor.Plugins.Badge.set({ count });
            console.log(`Badge count set via Capacitor.Plugins.Badge: ${count}`);
          } else if ((window as any).Badge) {
            await (window as any).Badge.set({ count });
            console.log(`Badge count set via Badge: ${count}`);
          } else {
            console.log('Badge plugin not available - checking available plugins:', Object.keys((window as any).Capacitor?.Plugins || {}));
          }
        }
      } catch (badgeError) {
        console.log('Badge error:', badgeError);
      }

      // Show immediate notification for new messages (not just when app is clicked)
      if (count > 0) {
        const title = isEnglish 
          ? `${count} new message${count > 1 ? 's' : ''}`
          : `${count} neue Nachricht${count > 1 ? 'en' : ''}`;
        
        const body = isEnglish
          ? 'Tap here to read your messages'
          : 'Tippen Sie hier, um Ihre Nachrichten zu lesen';

        // Schedule immediate notification
        await LocalNotifications.schedule({
          notifications: [{
            title,
            body,
            id: Date.now(), // Use unique ID to avoid conflicts
            schedule: { at: new Date(Date.now() + 100) }, // Show almost immediately
            actionTypeId: 'OPEN_MESSAGES',
            extra: { route: '/messages' }
          }]
        });
        
        console.log(`Notification scheduled: ${title}`);
      }
    } catch (error) {
      console.error('Failed to update badge:', error);
    }
  }

  async clearBadge(): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    try {
      // Clear app icon badge
      if (Capacitor.isNativePlatform() && (window as any).Capacitor?.Plugins?.Badge) {
        await (window as any).Capacitor.Plugins.Badge.clear();
        console.log('Badge cleared');
      }
      
      // Cancel all notifications with our tag
      await LocalNotifications.cancel({ 
        notifications: [{ id: 1 }, { id: 999999 }] 
      });
    } catch (error) {
      console.error('Failed to clear badge:', error);
    }
  }

  private async sendTokenToServer(token: string): Promise<void> {
    try {
      const response = await fetch('/api/push-token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token })
      });

      if (!response.ok) {
        throw new Error('Failed to send token to server');
      }
    } catch (error) {
      console.error('Error sending token to server:', error);
    }
  }

  private async handleForegroundNotification(notification: PushNotificationSchema): Promise<void> {
    // Get current language from localStorage
    const currentLanguage = localStorage.getItem('i18nextLng') || 'de';
    const isEnglish = currentLanguage === 'en';
    
    const defaultTitle = isEnglish ? 'New Message' : 'Neue Nachricht';
    const defaultBody = isEnglish 
      ? 'You have received a new message'
      : 'Sie haben eine neue Nachricht erhalten';

    // Show local notification when app is in foreground
    await LocalNotifications.schedule({
      notifications: [{
        title: notification.title || defaultTitle,
        body: notification.body || defaultBody,
        id: Date.now(),
        actionTypeId: 'OPEN_MESSAGES',
        extra: { route: '/messages' }
      }]
    });
  }

  private handleNotificationTap(notification: ActionPerformed): void {
    // Navigate to messages page
    const route = (notification.notification as any).extra?.route || '/messages';
    window.location.href = route;
  }
}

class WebNotificationService implements NotificationService {
  async requestPermissions(): Promise<boolean> {
    if (!('Notification' in window)) {
      return false;
    }

    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  async registerForPushNotifications(): Promise<string | null> {
    // Web push notifications would require service worker and VAPID keys
    // For now, we'll use local notifications only
    return null;
  }

  async scheduleBadgeUpdate(count: number): Promise<void> {
    if (!('Notification' in window) || Notification.permission !== 'granted') {
      return;
    }

    if (count > 0) {
      // Get current language from localStorage
      const currentLanguage = localStorage.getItem('i18nextLng') || 'de';
      const isEnglish = currentLanguage === 'en';
      
      const title = isEnglish 
        ? `${count} new message${count > 1 ? 's' : ''}`
        : `${count} neue Nachricht${count > 1 ? 'en' : ''}`;
      
      const body = isEnglish
        ? 'Click here to read your messages'
        : 'Klicken Sie hier, um Ihre Nachrichten zu lesen';

      new Notification(title, {
        body,
        icon: '/icon-192.png',
        badge: '/icon-192.png',
        tag: 'unread-messages',
        requireInteraction: true
      });
    }
  }

  async clearBadge(): Promise<void> {
    // Web notifications auto-clear when clicked
  }
}

// Export singleton instance
export const notificationService: NotificationService = Capacitor.isNativePlatform() 
  ? new CapacitorNotificationService()
  : new WebNotificationService();

// Initialize on import for native platforms
if (Capacitor.isNativePlatform()) {
  (notificationService as CapacitorNotificationService).initialize();
}