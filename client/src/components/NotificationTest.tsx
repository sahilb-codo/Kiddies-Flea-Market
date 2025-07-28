import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { notificationService } from '@/services/pushNotifications';

export default function NotificationTest() {
  const [testCount, setTestCount] = useState(0);
  
  const testNotification = async () => {
    const newCount = testCount + 1;
    setTestCount(newCount);
    
    console.log('Testing notification with count:', newCount);
    await notificationService.scheduleBadgeUpdate(newCount);
  };
  
  const clearNotifications = async () => {
    setTestCount(0);
    console.log('Clearing all notifications');
    await notificationService.clearBadge();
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
      </div>
    </div>
  );
}