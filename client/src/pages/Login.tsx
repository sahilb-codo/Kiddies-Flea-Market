import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { Globe, ArrowLeft } from "lucide-react";
import logoPath from "@assets/ChatGPT Image May 18, 2025, 10_25_49 PM_1751742972979.png";
import { getApiUrl } from "@/lib/config";
import { queryClient } from "@/lib/queryClient";

export default function Login() {
  const { t, i18n } = useTranslation();
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'de' ? 'en' : 'de';
    i18n.changeLanguage(newLang);
    localStorage.setItem('language', newLang);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(getApiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        credentials: 'include',
      });

      const data = await response.json();
      console.log("🚀 ~ handleLogin ~ data:", data)

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      // Invalidate auth cache and refetch user data
      await queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      
      // Use client-side navigation instead of full page reload
      // This prevents session timing issues in mobile apps
      setLocation("/");
    } catch (err: any) {
      console.log('🚀 ~ handleLogin ~ err:', err);
      setError(err.message || 'Login failed');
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
              onClick={() => setLocation("/")}
              className="text-text-secondary hover:text-primary-teal -ml-2"
              data-testid="back-to-landing"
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
          
          <CardTitle className="text-2xl text-primary-teal text-center">
            {i18n.language === 'de' ? 'Anmelden' : 'Login'}
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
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

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">
                  {i18n.language === 'de' ? 'Passwort' : 'Password'}
                </Label>
                <button
                  type="button"
                  onClick={() => setLocation("/forgot-password")}
                  className="text-sm text-primary-teal hover:underline"
                  data-testid="link-forgot-password"
                >
                  {i18n.language === 'de' ? 'Vergessen?' : 'Forgot?'}
                </button>
              </div>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder={i18n.language === 'de' ? 'Passwort eingeben' : 'Enter password'}
                className="h-12"
                data-testid="input-password"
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
              data-testid="button-login"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                i18n.language === 'de' ? 'Anmelden' : 'Login'
              )}
            </Button>

            <div className="text-center text-sm text-text-secondary">
              {i18n.language === 'de' ? 'Noch kein Konto?' : "Don't have an account?"}{' '}
              <button
                type="button"
                onClick={() => setLocation("/signup")}
                className="text-primary-teal hover:underline font-medium"
                data-testid="link-signup"
              >
                {i18n.language === 'de' ? 'Registrieren' : 'Sign Up'}
              </button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
