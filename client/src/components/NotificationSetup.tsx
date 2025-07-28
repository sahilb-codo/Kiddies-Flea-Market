import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, BellOff, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useNotifications } from '@/hooks/useNotifications';
import { Capacitor } from '@capacitor/core';

interface NotificationSetupProps {
  onComplete?: () => void;
}

export default function NotificationSetup({ onComplete }: NotificationSetupProps) {
  const { t } = useTranslation();
  const { permissions, requestPermissions, isInitializing } = useNotifications();
  const [showSetup, setShowSetup] = useState(false);

  useEffect(() => {
    // Show setup if notifications are supported but not granted
    if (permissions.isSupported && !permissions.isGranted) {
      setShowSetup(true);
    } else {
      setShowSetup(false);
    }
  }, [permissions]);

  const handleEnableNotifications = async () => {
    const granted = await requestPermissions();
    if (granted) {
      localStorage.setItem('notificationChoice', 'granted');
      setShowSetup(false);
      onComplete?.();
    }
  };

  const handleSkip = () => {
    localStorage.setItem('notificationChoice', 'skipped');
    setShowSetup(false);
    onComplete?.();
  };

  if (!showSetup || !permissions.isSupported) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 p-3 bg-primary-teal/10 rounded-full">
            {permissions.isNative ? (
              <Smartphone className="w-8 h-8 text-primary-teal" />
            ) : (
              <Bell className="w-8 h-8 text-primary-teal" />
            )}
          </div>
          <CardTitle>
            {permissions.isNative 
              ? t('notifications.enable_push_title') 
              : t('notifications.enable_web_title')}
          </CardTitle>
          <CardDescription>
            {permissions.isNative
              ? t('notifications.push_description')
              : t('notifications.web_description')}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="space-y-2 text-sm text-text-secondary">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4" />
              <span>{t('notifications.feature_instant')}</span>
            </div>
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4" />
              <span>{t('notifications.feature_messages')}</span>
            </div>
            <div className="flex items-center gap-2">
              <BellOff className="w-4 h-4" />
              <span>{t('notifications.feature_privacy')}</span>
            </div>
          </div>

          <div className="space-y-2">
            <Button 
              onClick={handleEnableNotifications}
              disabled={isInitializing}
              className="w-full"
            >
              {isInitializing 
                ? t('notifications.enabling') 
                : t('notifications.enable_button')}
            </Button>
            
            <Button 
              variant="ghost" 
              onClick={handleSkip}
              className="w-full"
            >
              {t('notifications.skip_button')}
            </Button>
          </div>

          {permissions.isNative && (
            <p className="text-xs text-text-secondary text-center">
              {t('notifications.native_note')}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}