import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { Globe, ArrowLeft, Mail } from "lucide-react";
import logoPath from "@assets/ChatGPT Image May 18, 2025, 10_25_49 PM_1751742972979.png";
import { getApiUrl } from "@/lib/config";

export default function ForgotPassword() {
  const { t, i18n } = useTranslation();
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'de' ? 'en' : 'de';
    i18n.changeLanguage(newLang);
    localStorage.setItem('language', newLang);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);
    setLoading(true);

    try {
      const response = await fetch(getApiUrl('/api/auth/forgot-password'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
        credentials: 'include',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Request failed');
      }

      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-cream flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-0 shadow-lg">
        <CardHeader className="space-y-4 pb-4">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/login")}
              className="text-text-secondary hover:text-primary-teal -ml-2"
              data-testid="back-to-login"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              {i18n.language === 'de' ? 'Zurück' : 'Back'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLanguage}
              className="text-text-secondary hover:text-primary-teal -mr-2"
              data-testid="toggle-language"
            >
              <Globe className="w-4 h-4 mr-1" />
              {i18n.language === 'de' ? 'EN' : 'DE'}
            </Button>
          </div>
          
          <div className="flex justify-center">
            <img 
              src={logoPath} 
              alt="Kiddies Flea Market" 
              className="h-20 w-20 object-contain"
            />
          </div>
          
          <div className="text-center space-y-2">
            <CardTitle className="text-2xl text-primary-teal">
              {i18n.language === 'de' ? 'Passwort vergessen?' : 'Forgot Password?'}
            </CardTitle>
            <CardDescription>
              {i18n.language === 'de' 
                ? 'Gib deine E-Mail-Adresse ein und wir senden dir einen Link zum Zurücksetzen deines Passworts.'
                : 'Enter your email address and we will send you a link to reset your password.'}
            </CardDescription>
          </div>
        </CardHeader>
        
        <CardContent>
          {success ? (
            <div className="space-y-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-start space-x-3">
                  <Mail className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-green-800">
                      {i18n.language === 'de' ? 'E-Mail gesendet!' : 'Email Sent!'}
                    </p>
                    <p className="text-sm text-green-700">
                      {i18n.language === 'de'
                        ? 'Wir haben dir eine E-Mail mit Anweisungen zum Zurücksetzen deines Passworts gesendet. Bitte überprüfe deinen Posteingang.'
                        : "We've sent you an email with instructions to reset your password. Please check your inbox."}
                    </p>
                  </div>
                </div>
              </div>
              
              <Button
                onClick={() => setLocation("/login")}
                className="w-full bg-primary-teal hover:bg-primary-teal/90 text-white h-12"
                data-testid="button-back-to-login"
              >
                {i18n.language === 'de' ? 'Zurück zur Anmeldung' : 'Back to Login'}
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">
                  {i18n.language === 'de' ? 'E-Mail' : 'Email'}
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder={i18n.language === 'de' ? 'deine@email.com' : 'your@email.com'}
                  className="h-12"
                  data-testid="input-email"
                />
              </div>

              {error && (
                <p className="text-sm text-red-500 text-center" data-testid="error-message">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                className="w-full bg-primary-teal hover:bg-primary-teal/90 text-white h-12"
                disabled={loading}
                data-testid="button-submit"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  i18n.language === 'de' ? 'Link zum Zurücksetzen senden' : 'Send Reset Link'
                )}
              </Button>

              <div className="text-center text-sm text-text-secondary">
                {i18n.language === 'de' ? 'Erinnerst du dich an dein Passwort?' : 'Remember your password?'}{' '}
                <button
                  type="button"
                  onClick={() => setLocation("/login")}
                  className="text-primary-teal hover:underline font-medium"
                  data-testid="link-login"
                >
                  {i18n.language === 'de' ? 'Anmelden' : 'Login'}
                </button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
