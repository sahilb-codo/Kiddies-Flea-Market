import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { Globe, CheckCircle } from "lucide-react";
import logoPath from "@assets/ChatGPT Image May 18, 2025, 10_25_49 PM_1751742972979.png";
import { getApiUrl } from "@/lib/config";

export default function ResetPassword() {
  const { t, i18n } = useTranslation();
  const [, setLocation] = useLocation();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const resetToken = params.get('token');
    if (resetToken) {
      setToken(resetToken);
    } else {
      setError(i18n.language === 'de' ? 'Ungültiger Reset-Link' : 'Invalid reset link');
    }
  }, [i18n.language]);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'de' ? 'en' : 'de';
    i18n.changeLanguage(newLang);
    localStorage.setItem('language', newLang);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError(i18n.language === 'de' ? 'Passwort muss mindestens 8 Zeichen lang sein' : 'Password must be at least 8 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError(i18n.language === 'de' ? 'Passwörter stimmen nicht überein' : 'Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(getApiUrl('/api/auth/reset-password'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
        credentials: 'include',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Reset failed');
      }

      setSuccess(true);
      
      setTimeout(() => {
        setLocation('/login');
      }, 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-cream flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-0 shadow-lg">
        <CardHeader className="space-y-4 pb-4">
          <div className="flex items-center justify-end">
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
              {i18n.language === 'de' ? 'Neues Passwort erstellen' : 'Create New Password'}
            </CardTitle>
            <CardDescription>
              {i18n.language === 'de' 
                ? 'Bitte gib dein neues Passwort ein.'
                : 'Please enter your new password.'}
            </CardDescription>
          </div>
        </CardHeader>
        
        <CardContent>
          {success ? (
            <div className="space-y-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-green-800">
                      {i18n.language === 'de' ? 'Passwort erfolgreich zurückgesetzt!' : 'Password Reset Successfully!'}
                    </p>
                    <p className="text-sm text-green-700">
                      {i18n.language === 'de'
                        ? 'Dein Passwort wurde erfolgreich geändert. Du wirst zur Anmeldeseite weitergeleitet...'
                        : 'Your password has been successfully changed. Redirecting to login...'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password">
                  {i18n.language === 'de' ? 'Neues Passwort (min. 8 Zeichen)' : 'New Password (min. 8 characters)'}
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder={i18n.language === 'de' ? 'Neues Passwort eingeben' : 'Enter new password'}
                  className="h-12"
                  data-testid="input-password"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">
                  {i18n.language === 'de' ? 'Passwort bestätigen' : 'Confirm Password'}
                </Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  placeholder={i18n.language === 'de' ? 'Passwort erneut eingeben' : 'Enter password again'}
                  className="h-12"
                  data-testid="input-confirm-password"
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
                disabled={loading || !token}
                data-testid="button-submit"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  i18n.language === 'de' ? 'Passwort zurücksetzen' : 'Reset Password'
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
