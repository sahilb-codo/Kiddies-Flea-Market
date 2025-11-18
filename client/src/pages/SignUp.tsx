import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { Globe, ArrowLeft, MapPin } from "lucide-react";
import { SWISS_CITIES, getCityDisplayName, getCityRegionDisplay } from "@shared/cities";
import logoPath from "@assets/ChatGPT Image May 18, 2025, 10_25_49 PM_1751742972979.png";
import { getApiUrl } from "@/lib/config";
import { queryClient } from "@/lib/queryClient";

export default function SignUp() {
  const { t, i18n } = useTranslation();
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'de' ? 'en' : 'de';
    i18n.changeLanguage(newLang);
    localStorage.setItem('language', newLang);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validate email format (more lenient than browser's type="email")
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError(i18n.language === 'de' ? 'Bitte gib eine gültige E-Mail-Adresse ein' : 'Please enter a valid email address');
      return;
    }

    if (!selectedCity) {
      setError(i18n.language === 'de' ? 'Bitte wähle deine Stadt' : 'Please select your city');
      return;
    }

    if (password.length < 8) {
      setError(i18n.language === 'de' ? 'Passwort muss mindestens 8 Zeichen lang sein' : 'Password must be at least 8 characters');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(getApiUrl('/api/auth/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          firstName,
          lastName,
          location: selectedCity,
        }),
        credentials: 'include',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      console.log("✅ Signup successful, updating auth state...");
      
      // Invalidate auth queries to trigger re-fetch with correct query key
      await queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      
      // Navigate to home using client-side routing
      setLocation("/");
    } catch (err: any) {
      setError(err.message || 'Registration failed');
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
            {i18n.language === 'de' ? 'Registrieren' : 'Sign Up'}
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSignUp} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">
                  {i18n.language === 'de' ? 'Vorname' : 'First Name'}
                </Label>
                <Input
                  id="firstName"
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                  className="h-12"
                  data-testid="input-firstname"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">
                  {i18n.language === 'de' ? 'Nachname' : 'Last Name'}
                </Label>
                <Input
                  id="lastName"
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                  className="h-12"
                  data-testid="input-lastname"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">
                {i18n.language === 'de' ? 'E-Mail' : 'Email'}
              </Label>
              <Input
                id="email"
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder={i18n.language === 'de' ? 'deine@email.com' : 'your@email.com'}
                className="h-12"
                data-testid="input-email"
                autoComplete="email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">
                {i18n.language === 'de' ? 'Passwort (min. 8 Zeichen)' : 'Password (min. 8 characters)'}
              </Label>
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

            <div className="space-y-2">
              <Label htmlFor="city">
                {i18n.language === 'de' ? 'Stadt' : 'City'}
              </Label>
              <Select value={selectedCity} onValueChange={setSelectedCity}>
                <SelectTrigger className="w-full h-12" data-testid="select-city">
                  <SelectValue placeholder={i18n.language === 'de' ? 'Stadt auswählen...' : 'Select city...'} />
                </SelectTrigger>
                <SelectContent>
                  {SWISS_CITIES.map((city) => (
                    <SelectItem key={city.id} value={city.id}>
                      <div className="flex items-center justify-between w-full">
                        <span className="font-medium mr-3">{getCityDisplayName(city, i18n.language)}</span>
                        <span className="text-xs text-text-secondary bg-gray-100 px-2 py-0.5 rounded">
                          {city.canton}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedCity && (
                <div className="p-3 bg-primary-teal/5 rounded-lg border border-primary-teal/10">
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-primary-teal flex-shrink-0" />
                    <p className="text-sm text-primary-teal font-medium">
                      {getCityRegionDisplay(selectedCity, i18n.language)}
                    </p>
                  </div>
                </div>
              )}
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
              data-testid="button-signup"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                i18n.language === 'de' ? 'Registrieren' : 'Sign Up'
              )}
            </Button>

            <div className="text-center text-sm text-text-secondary">
              {i18n.language === 'de' ? 'Hast du bereits ein Konto?' : "Already have an account?"}{' '}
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
        </CardContent>
      </Card>
    </div>
  );
}



// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { useState } from "react";
// import { useLocation } from "wouter";
// import { useTranslation } from "react-i18next";
// import { Globe, ArrowLeft, MapPin } from "lucide-react";
// import {
//   SWISS_CITIES,
//   getCityDisplayName,
//   getCityRegionDisplay,
// } from "@shared/cities";
// import logoPath from "@assets/ChatGPT Image May 18, 2025, 10_25_49 PM_1751742972979.png";
// import { getApiUrl } from "@/lib/config";
// import { useAuth } from "@/hooks/useAuth";
// import { useQueryClient } from "@tanstack/react-query";
// import { User } from "@shared/schema";

// export default function SignUp() {
//   const { t, i18n } = useTranslation();
//   const [, setLocation] = useLocation();
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [firstName, setFirstName] = useState("");
//   const [lastName, setLastName] = useState("");
//   const [selectedCity, setSelectedCity] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);

//   const { refetchUser } = useAuth();
//   const queryClient = useQueryClient();

//   const toggleLanguage = () => {
//     const newLang = i18n.language === "de" ? "en" : "de";
//     i18n.changeLanguage(newLang);
//     localStorage.setItem("language", newLang);
//   };

//   const handleSignUp = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError("");

//     if (!selectedCity) {
//       setError(
//         i18n.language === "de"
//           ? "Bitte wähle deine Stadt"
//           : "Please select your city"
//       );
//       return;
//     }

//     if (password.length < 8) {
//       setError(
//         i18n.language === "de"
//           ? "Passwort muss mindestens 8 Zeichen lang sein"
//           : "Password must be at least 8 characters"
//       );
//       return;
//     }

//     setLoading(true);

//     try {
//       const response = await fetch(getApiUrl("/api/auth/register"), {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           email,
//           password,
//           firstName,
//           lastName,
//           location: selectedCity,
//         }),
//         credentials: "include",
//       });

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.message || "Registration failed");
//       }

//       // Wait for the session to be properly set (important for mobile/Capacitor)
//       await new Promise((resolve) => setTimeout(resolve, 300));

//       // Update the cache optimistically with the user data from the response
//       if (data.user) {
//         queryClient.setQueryData<User>(["/api/auth/user"], data.user);
//       }

//       // Invalidate and refetch to ensure we have the latest data from server
//       queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });

//       // Force refetch from server to verify session is working
//       await queryClient.refetchQueries({ queryKey: ["/api/auth/user"] });

//       // Wait for React Query state to propagate
//       await new Promise((resolve) => setTimeout(resolve, 200));

//       // Verify user data exists in cache before navigating
//       let cachedUser = queryClient.getQueryData<User>(["/api/auth/user"]);

//       // If still no user data, try one more refetch
//       if (!cachedUser && data.user) {
//         // Fallback: use the user data from response if refetch fails
//         queryClient.setQueryData<User>(["/api/auth/user"], data.user);
//         await new Promise((resolve) => setTimeout(resolve, 300));
//         cachedUser = queryClient.getQueryData<User>(["/api/auth/user"]);
//       }

//       if (!cachedUser) {
//         // Last attempt: try refetching once more
//         await queryClient.refetchQueries({ queryKey: ["/api/auth/user"] });
//         await new Promise((resolve) => setTimeout(resolve, 300));
//         cachedUser = queryClient.getQueryData<User>(["/api/auth/user"]);

//         if (!cachedUser) {
//           throw new Error("Failed to verify authentication - please try again");
//         }
//       }

//       // Additional wait to ensure Router component has updated with new auth state
//       await new Promise((resolve) => setTimeout(resolve, 300));

//       setLocation("/", { replace: true });
//     } catch (err: any) {
//       setError(err.message || "Registration failed");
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
//             {i18n.language === "de" ? "Registrieren" : "Sign Up"}
//           </CardTitle>
//         </CardHeader>

//         <CardContent>
//           <form onSubmit={handleSignUp} className="space-y-4">
//             <div className="grid grid-cols-2 gap-4">
//               <div className="space-y-2">
//                 <Label htmlFor="firstName">
//                   {i18n.language === "de" ? "Vorname" : "First Name"}
//                 </Label>
//                 <Input
//                   id="firstName"
//                   type="text"
//                   value={firstName}
//                   onChange={(e) => setFirstName(e.target.value)}
//                   required
//                   className="h-12"
//                   data-testid="input-firstname"
//                 />
//               </div>
//               <div className="space-y-2">
//                 <Label htmlFor="lastName">
//                   {i18n.language === "de" ? "Nachname" : "Last Name"}
//                 </Label>
//                 <Input
//                   id="lastName"
//                   type="text"
//                   value={lastName}
//                   onChange={(e) => setLastName(e.target.value)}
//                   required
//                   className="h-12"
//                   data-testid="input-lastname"
//                 />
//               </div>
//             </div>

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
//               <Label htmlFor="password">
//                 {i18n.language === "de"
//                   ? "Passwort (min. 8 Zeichen)"
//                   : "Password (min. 8 characters)"}
//               </Label>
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

//             <div className="space-y-2">
//               <Label htmlFor="city">
//                 {i18n.language === "de" ? "Stadt" : "City"}
//               </Label>
//               <Select value={selectedCity} onValueChange={setSelectedCity}>
//                 <SelectTrigger
//                   className="w-full h-12"
//                   data-testid="select-city"
//                 >
//                   <SelectValue
//                     placeholder={
//                       i18n.language === "de"
//                         ? "Stadt auswählen..."
//                         : "Select city..."
//                     }
//                   />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {SWISS_CITIES.map((city) => (
//                     <SelectItem key={city.id} value={city.id}>
//                       <div className="flex items-center justify-between w-full">
//                         <span className="font-medium mr-3">
//                           {getCityDisplayName(city, i18n.language)}
//                         </span>
//                         <span className="text-xs text-text-secondary bg-gray-100 px-2 py-0.5 rounded">
//                           {city.canton}
//                         </span>
//                       </div>
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//               {selectedCity && (
//                 <div className="p-3 bg-primary-teal/5 rounded-lg border border-primary-teal/10">
//                   <div className="flex items-center space-x-2">
//                     <MapPin className="w-4 h-4 text-primary-teal flex-shrink-0" />
//                     <p className="text-sm text-primary-teal font-medium">
//                       {getCityRegionDisplay(selectedCity, i18n.language)}
//                     </p>
//                   </div>
//                 </div>
//               )}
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
//               data-testid="button-signup"
//             >
//               {loading ? (
//                 <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
//               ) : i18n.language === "de" ? (
//                 "Registrieren"
//               ) : (
//                 "Sign Up"
//               )}
//             </Button>

//             <div className="text-center text-sm text-text-secondary">
//               {i18n.language === "de"
//                 ? "Hast du bereits ein Konto?"
//                 : "Already have an account?"}{" "}
//               <button
//                 type="button"
//                 onClick={() => setLocation("/login")}
//                 className="text-primary-teal hover:underline font-medium"
//                 data-testid="link-login"
//               >
//                 {i18n.language === "de" ? "Anmelden" : "Login"}
//               </button>
//             </div>
//           </form>
//         </CardContent>
//       </Card>
//     </div>
//   );
// }

