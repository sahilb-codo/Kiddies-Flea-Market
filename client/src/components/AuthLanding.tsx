import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Users, MessageSquare, Star } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function AuthLanding() {
  const { t } = useTranslation();

  const handleSignUp = () => {
    // Redirect to the Replit Auth flow
    window.location.href = '/auth/replit';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-teal/10 to-primary-orange/10 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-primary-teal rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
          </div>
          <CardTitle className="text-2xl font-bold text-text-dark">
            {t('auth.welcome_title')}
          </CardTitle>
          <CardDescription className="text-text-secondary">
            {t('auth.welcome_subtitle')}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary-teal/20 rounded-full flex items-center justify-center">
                <Users className="w-4 h-4 text-primary-teal" />
              </div>
              <div>
                <h3 className="font-medium text-text-dark">{t('auth.feature_community')}</h3>
                <p className="text-sm text-text-secondary">{t('auth.feature_community_desc')}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary-orange/20 rounded-full flex items-center justify-center">
                <MessageSquare className="w-4 h-4 text-primary-orange" />
              </div>
              <div>
                <h3 className="font-medium text-text-dark">{t('auth.feature_messaging')}</h3>
                <p className="text-sm text-text-secondary">{t('auth.feature_messaging_desc')}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary-teal/20 rounded-full flex items-center justify-center">
                <Shield className="w-4 h-4 text-primary-teal" />
              </div>
              <div>
                <h3 className="font-medium text-text-dark">{t('auth.feature_security')}</h3>
                <p className="text-sm text-text-secondary">{t('auth.feature_security_desc')}</p>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Shield className="w-4 h-4 text-blue-600" />
              <h4 className="font-medium text-blue-900">{t('auth.secure_signin')}</h4>
            </div>
            <p className="text-sm text-blue-800">
              {t('auth.secure_signin_desc')}
            </p>
          </div>

          <Button 
            onClick={handleSignUp}
            className="w-full bg-primary-teal hover:bg-primary-teal/90 text-white"
            size="lg"
          >
            {t('auth.get_started')}
          </Button>
          
          <p className="text-xs text-text-secondary text-center">
            {t('auth.terms_privacy')}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}