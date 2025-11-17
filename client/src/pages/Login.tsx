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

      console.log("✅ Login successful, updating auth state...");
      
      // Invalidate auth queries to trigger re-fetch with correct query key
      await queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      
      // Navigate to home using client-side routing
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





// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { useState } from "react";
// import { useLocation } from "wouter";
// import { useTranslation } from "react-i18next";
// import { Globe, ArrowLeft } from "lucide-react";
// import logoPath from "@assets/ChatGPT Image May 18, 2025, 10_25_49 PM_1751742972979.png";
// import { getApiUrl } from "@/lib/config";
// import { useAuth } from "@/hooks/useAuth";
// import { useQueryClient } from "@tanstack/react-query";
// import { User } from "@shared/schema";

// export default function Login() {
//   const { t, i18n } = useTranslation();
//   const [, setLocation] = useLocation();
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);

//   const { refetchUser } = useAuth();
//   const queryClient = useQueryClient();

//   const toggleLanguage = () => {
//     const newLang = i18n.language === "de" ? "en" : "de";
//     i18n.changeLanguage(newLang);
//     localStorage.setItem("language", newLang);
//   };

//   const handleLogin = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError("");
//     setLoading(true);

//     try {
//       // Step 1: Login request
//       const response = await fetch(getApiUrl("/api/auth/login"), {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ email, password }),
//         credentials: "include",
//       });

//       const data = await response.json();
//       console.log("🚀 ~ handleLogin ~ data:", data)

//       if (!response.ok) {
//         throw new Error(data.message || "Login failed");
//       }

//       console.log("✅ Login successful:", data.user);
//       console.log("✅ Login successful:", data.user?.email);

//       // Step 2: Set user data in cache IMMEDIATELY and DON'T clear it
//       if (data.user) {
//         queryClient.setQueryData<User>(["/api/auth/user"], data.user);
//         console.log("✅ User set in cache:", data.user.email);
//       } else {
//         throw new Error("No user data received from login");
//       }

//       // Step 3: Wait for session cookie to propagate
//       await new Promise((resolve) => setTimeout(resolve, 500));

//       // Step 4: Navigate IMMEDIATELY - don't wait for verification
//       console.log("✅ Navigating to home...");
//       setLocation("/", { replace: true });

//       // Step 5: Verify session in background (non-blocking)
//       setTimeout(async () => {
//         try {
//           const verifyResponse = await fetch(getApiUrl("/api/auth/me"), {
//             credentials: "include",
//           });
//           console.log("🚀 ~ handleLogin ~ verifyResponse:", verifyResponse)

//           if (verifyResponse.ok) {
//             const verifiedUser = await verifyResponse.json();
//             console.log(
//               "✅ Session verified in background:",
//               verifiedUser.email
//             );
//             queryClient.setQueryData<User>(["/api/auth/user"], verifiedUser);
//           } else {
//             console.warn(
//               "⚠️ Session verification failed, but using login data"
//             );
//             // Don't clear user data - we already have valid data from login
//           }
//         } catch (error) {
//           console.warn("⚠️ Background verification error:", error);
//           // Keep user logged in with login data
//         }
//       }, 1000);
//     } catch (err: any) {
//       console.error("❌ Login error:", err);
//       setError(err.message || "Login failed. Please try again.");

//       // Only clear auth state on actual login failure
//       queryClient.setQueryData<User>(["/api/auth/user"], null);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-bg-cream flex items-center justify-center p-4">
//       <Card className="w-full max-w-md border-0 shadow-lg">
//         <CardHeader className="space-y-4 pb-4">
//           <div className="flex items-center justify-between">
//             <Button
//               variant="ghost"
//               size="sm"
//               onClick={() => setLocation("/")}
//               className="text-text-secondary hover:text-primary-teal -ml-2"
//               data-testid="back-to-landing"
//             >
//               <ArrowLeft className="w-4 h-4 mr-1" />
//               {i18n.language === "de" ? "Zurück" : "Back"}
//             </Button>
//             <Button
//               variant="ghost"
//               size="sm"
//               onClick={toggleLanguage}
//               className="text-text-secondary hover:text-primary-teal -mr-2"
//               data-testid="toggle-language"
//             >
//               <Globe className="w-4 h-4 mr-1" />
//               {i18n.language === "de" ? "EN" : "DE"}
//             </Button>
//           </div>

//           <div className="flex justify-center">
//             <img
//               src={logoPath}
//               alt="Kiddies Flea Market"
//               className="h-20 w-20 object-contain"
//             />
//           </div>

//           <CardTitle className="text-2xl text-primary-teal text-center">
//             {i18n.language === "de" ? "Anmelden" : "Login"}
//           </CardTitle>
//         </CardHeader>

//         <CardContent>
//           <form onSubmit={handleLogin} className="space-y-4">
//             <div className="space-y-2">
//               <Label htmlFor="email">
//                 {i18n.language === "de" ? "E-Mail" : "Email"}
//               </Label>
//               <Input
//                 id="email"
//                 type="email"
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 required
//                 placeholder={
//                   i18n.language === "de" ? "deine@email.com" : "your@email.com"
//                 }
//                 className="h-12"
//                 data-testid="input-email"
//               />
//             </div>

//             <div className="space-y-2">
//               <div className="flex items-center justify-between">
//                 <Label htmlFor="password">
//                   {i18n.language === "de" ? "Passwort" : "Password"}
//                 </Label>
//                 <button
//                   type="button"
//                   onClick={() => setLocation("/forgot-password")}
//                   className="text-sm text-primary-teal hover:underline"
//                   data-testid="link-forgot-password"
//                 >
//                   {i18n.language === "de" ? "Vergessen?" : "Forgot?"}
//                 </button>
//               </div>
//               <Input
//                 id="password"
//                 type="password"
//                 value={password}
//                 onChange={(e) => setPassword(e.target.value)}
//                 required
//                 placeholder={
//                   i18n.language === "de"
//                     ? "Passwort eingeben"
//                     : "Enter password"
//                 }
//                 className="h-12"
//                 data-testid="input-password"
//               />
//             </div>

//             {error && (
//               <p
//                 className="text-sm text-red-500 text-center"
//                 data-testid="error-message"
//               >
//                 {error}
//               </p>
//             )}

//             <Button
//               type="submit"
//               className="w-full bg-primary-teal hover:bg-primary-teal/90 text-white h-12"
//               disabled={loading}
//               data-testid="button-login"
//             >
//               {loading ? (
//                 <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
//               ) : i18n.language === "de" ? (
//                 "Anmelden"
//               ) : (
//                 "Login"
//               )}
//             </Button>

//             <div className="text-center text-sm text-text-secondary">
//               {i18n.language === "de"
//                 ? "Noch kein Konto?"
//                 : "Don't have an account?"}{" "}
//               <button
//                 type="button"
//                 onClick={() => setLocation("/signup")}
//                 className="text-primary-teal hover:underline font-medium"
//                 data-testid="link-signup"
//               >
//                 {i18n.language === "de" ? "Registrieren" : "Sign Up"}
//               </button>
//             </div>
//           </form>
//         </CardContent>
//       </Card>
//     </div>
//   );
// }

