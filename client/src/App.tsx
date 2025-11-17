import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";

import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import SignUp from "@/pages/SignUp";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import Home from "@/pages/Home";
import ItemDetails from "@/pages/ItemDetails";
import PostItem from "@/pages/PostItem";
import EditItem from "@/pages/EditItem";
import MyListings from "@/pages/MyListings";
import Messages from "@/pages/Messages";
import ConversationDetail from "@/pages/ConversationDetail";
import ComposeMessage from "@/pages/ComposeMessage";
import Community from "@/pages/Community";
import Profile from "@/pages/Profile";
import ProfileSettings from "@/pages/ProfileSettings";
import SavedItems from "@/pages/SavedItems";
import PurchaseHistory from "@/pages/PurchaseHistory";
import Reviews from "@/pages/Reviews";
import Support from "@/pages/Support";
import RegistrationComplete from "@/pages/RegistrationComplete";
import AdminDashboard from "@/pages/AdminDashboard";
import NotFound from "@/pages/not-found";
import NotificationSetup from "@/components/NotificationSetup";
import AppInstallBanner from "@/components/AppInstallBanner";
import { notificationService } from "@/services/pushNotifications";
import { useState } from "react";
import { usePWALanguageSync } from "@/hooks/usePWALanguageSync";
import { useSafeArea } from "@/hooks/useSafeArea";
import { getPendingDeepLinks } from "@/capacitor";

function Router() {
  // Initialize safe area insets for native apps
  useSafeArea();
  const { isAuthenticated, isLoading, user } = useAuth();
  const { i18n } = useTranslation();
  const [, setLocation] = useLocation();
  
  // Enhanced PWA language synchronization
  usePWALanguageSync();

  // Handle deep link navigation from native apps
  useEffect(() => {
    // Mark router as ready to handle deep links
    document.body.setAttribute('data-router-ready', 'true');
    
    // Process all queued deep links from cold start
    const bufferedRoutes = getPendingDeepLinks();
    if (bufferedRoutes.length > 0) {
      console.log(`Processing ${bufferedRoutes.length} queued deep link(s):`, bufferedRoutes);
      
      if (bufferedRoutes.length === 1) {
        // Single route - navigate directly
        setLocation(bufferedRoutes[0]);
      } else {
        // Multiple routes - navigate to the most recent (last)
        // This matches expected UX when user clicks multiple links rapidly
        console.warn('Multiple deep links queued during cold start, navigating to most recent:', bufferedRoutes[bufferedRoutes.length - 1]);
        setLocation(bufferedRoutes[bufferedRoutes.length - 1]);
      }
    }
    
    // Listen for future deep link events
    const handleDeepLink = (event: Event) => {
      const customEvent = event as CustomEvent<{ route: string }>;
      const { route } = customEvent.detail;
      console.log('Handling deep link navigation to:', route);
      setLocation(route);
      // Prevent default to signal that the event was handled
      event.preventDefault();
    };

    window.addEventListener('deep-link-navigate', handleDeepLink);
    
    return () => {
      window.removeEventListener('deep-link-navigate', handleDeepLink);
      document.body.removeAttribute('data-router-ready');
    };
  }, [setLocation]);

  // Check if user needs to complete registration (new user without profile)
  const needsRegistration = isAuthenticated && user && (
    !user.firstName || 
    !user.lastName || 
    !user.location
  );

  // Enhanced language and location preference restoration for PWA
  useEffect(() => {
    // Force language detection on PWA startup
    const detectAndSetLanguage = () => {
      // Check multiple storage locations
      const savedLanguage = localStorage.getItem('i18nextLng') || 
                           localStorage.getItem('language') ||
                           sessionStorage.getItem('i18nextLng') ||
                           sessionStorage.getItem('language');
      
      // Check URL parameters (helpful for PWA)
      const urlParams = new URLSearchParams(window.location.search);
      const urlLang = urlParams.get('lang');
      
      const targetLanguage = urlLang || savedLanguage;
      
      if (targetLanguage && targetLanguage !== i18n.language) {
        console.log('PWA: Restoring language preference:', targetLanguage);
        i18n.changeLanguage(targetLanguage);
      } else if (!targetLanguage) {
        // If no preference found, check browser language
        const browserLang = navigator.language.toLowerCase();
        if (browserLang.startsWith('en') && i18n.language !== 'en') {
          console.log('PWA: Setting English based on browser language');
          i18n.changeLanguage('en');
        }
      }
    };
    
    // Run immediately
    detectAndSetLanguage();
    
    // Also run when PWA becomes visible (handles sleep/wake cycles)
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        detectAndSetLanguage();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', detectAndSetLanguage);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', detectAndSetLanguage);
    };
  }, [i18n, isAuthenticated]);

  // Separate effect for city handling
  useEffect(() => {
    // Set the selected city from landing page to the app
    const selectedCity = localStorage.getItem('selectedCity');
    if (selectedCity && isAuthenticated) {
      // This will be used by the Home component for location filtering
      localStorage.setItem('userSelectedCity', selectedCity);
      // Clear the temporary landing page selection
      localStorage.removeItem('selectedCity');
    }
  }, [i18n, isAuthenticated]);

  // This will be handled in the App component where showNotificationSetup state exists

  // Show minimal loading screen while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-primary-teal border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <Switch>
      {!isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/login" component={Login} />
          <Route path="/signup" component={SignUp} />
          <Route path="/forgot-password" component={ForgotPassword} />
          <Route path="/reset-password" component={ResetPassword} />
        </>
      ) : needsRegistration ? (
        // Show registration completion for new users
        <Route path="*" component={RegistrationComplete} />
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/items/:id" component={ItemDetails} />
          <Route path="/post" component={PostItem} />
          <Route path="/edit-item/:id" component={EditItem} />
          <Route path="/listings" component={MyListings} />
          <Route path="/messages" component={Messages} />
          <Route path="/conversation/:id" component={ConversationDetail} />
          <Route path="/compose" component={ComposeMessage} />
          <Route path="/community" component={Community} />
          <Route path="/profile" component={Profile} />
          <Route path="/profile/settings" component={ProfileSettings} />
          <Route path="/saved-items" component={SavedItems} />
          <Route path="/purchase-history" component={PurchaseHistory} />
          <Route path="/reviews" component={Reviews} />
          <Route path="/support" component={Support} />
          <Route path="/admin" component={AdminDashboard} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const [showNotificationSetup, setShowNotificationSetup] = useState(false);
  const { isAuthenticated, isLoading, user } = useAuth();

  // Check if user needs to complete registration (new user without profile)
  const needsRegistration = isAuthenticated && user && (
    !user.firstName || 
    !user.lastName || 
    !user.location
  );

  // Initialize notifications for authenticated users
  useEffect(() => {
    if (isAuthenticated && user && !isLoading && !needsRegistration) {
      // Check if user has dismissed notification setup before
      const notificationSetupDismissed = localStorage.getItem('notificationSetupDismissed');
      
      if (!notificationSetupDismissed) {
        // Show notification setup after a brief delay
        setTimeout(() => {
          setShowNotificationSetup(true);
        }, 1000);
      }
    }
  }, [isAuthenticated, user, isLoading, needsRegistration]);

  const handleNotificationSetupComplete = () => {
    setShowNotificationSetup(false);
    localStorage.setItem('notificationSetupDismissed', 'true');
  };

  return (
    <div className="app-container bg-bg-cream">
      <Toaster />
      <Router />
      {showNotificationSetup && (
        <NotificationSetup onComplete={handleNotificationSetupComplete} />
      )}
      <AppInstallBanner />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppContent />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
