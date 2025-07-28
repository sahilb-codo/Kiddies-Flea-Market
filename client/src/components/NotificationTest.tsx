import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { notificationService } from '@/services/pushNotifications';
import { Capacitor } from '@capacitor/core';

export default function NotificationTest() {
  const [testCount, setTestCount] = useState(0);
  
  const testNotification = async () => {
    const newCount = testCount + 1;
    setTestCount(newCount);
    
    console.log('=== NOTIFICATION TEST ===');
    console.log('Testing notification with count:', newCount);
    console.log('Is native platform:', Capacitor.isNativePlatform());
    console.log('Available Capacitor plugins:', Object.keys((window as any).Capacitor?.Plugins || {}));
    console.log('Badge plugin available:', !!(window as any).Capacitor?.Plugins?.Badge);
    
    await notificationService.scheduleBadgeUpdate(newCount);
    console.log('=== END TEST ===');
  };
  
  const clearNotifications = async () => {
    setTestCount(0);
    console.log('=== CLEARING NOTIFICATIONS ===');
    await notificationService.clearBadge();
  };
  
  const checkAvailablePlugins = () => {
    console.log('=== PLUGIN AVAILABILITY CHECK ===');
    console.log('Capacitor available:', !!(window as any).Capacitor);
    console.log('Plugins available:', !!(window as any).Capacitor?.Plugins);
    console.log('All plugins:', Object.keys((window as any).Capacitor?.Plugins || {}));
    console.log('Badge plugin:', (window as any).Capacitor?.Plugins?.Badge);
    console.log('PushNotifications plugin:', (window as any).Capacitor?.Plugins?.PushNotifications);
    console.log('LocalNotifications plugin:', (window as any).Capacitor?.Plugins?.LocalNotifications);
    console.log('=== END CHECK ===');
  };
  
  return (
    <div className="p-4 bg-gray-100 rounded-lg m-4">
      <h3 className="text-lg font-bold mb-4">Notification Test</h3>
      <div className="space-y-2">
        <Button onClick={testNotification}>
          Test Notification (Count: {testCount})
        </Button>
        <Button onClick={clearNotifications} variant="outline">
          Clear Notifications
        </Button>
        <Button onClick={checkAvailablePlugins} variant="secondary">
          Check Plugin Availability
        </Button>
      </div>
    </div>
  );
}