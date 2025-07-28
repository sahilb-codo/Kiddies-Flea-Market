import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";

import Landing from "@/pages/Landing";
import Home from "@/pages/Home";
import ItemDetails from "@/pages/ItemDetails";
import PostItem from "@/pages/PostItem";
import EditItem from "@/pages/EditItem";
import MyListings from "@/pages/MyListings";
import Messages from "@/pages/Messages";
import ConversationDetail from "@/pages/ConversationDetail";
import Community from "@/pages/Community";
import Profile from "@/pages/Profile";
import ProfileSettings from "@/pages/ProfileSettings";
import SavedItems from "@/pages/SavedItems";
import PurchaseHistory from "@/pages/PurchaseHistory";
import Reviews from "@/pages/Reviews";
import Support from "@/pages/Support";
import RegistrationComplete from "@/pages/RegistrationComplete";
import RegistrationDemo from "@/pages/RegistrationDemo";
import NotFound from "@/pages/not-found";



function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const { i18n } = useTranslation();

  // Check if user needs to complete registration (new user without profile)
  const needsRegistration = isAuthenticated && user && (
    !user.firstName || 
    !user.lastName || 
    !user.location
  );

  // Ensure language and location preferences are restored on app load
  useEffect(() => {
    const savedLanguage = localStorage.getItem('language');
    if (savedLanguage && savedLanguage !== i18n.language) {
      i18n.changeLanguage(savedLanguage);
    }
    
    // Set the selected city from landing page to the app
    const selectedCity = localStorage.getItem('selectedCity');
    if (selectedCity && isAuthenticated) {
      // This will be used by the Home component for location filtering
      localStorage.setItem('userSelectedCity', selectedCity);
      // Clear the temporary landing page selection
      localStorage.removeItem('selectedCity');
    }
  }, [i18n, isAuthenticated]);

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
          <Route path="/registration-demo" component={RegistrationDemo} />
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
          <Route path="/community" component={Community} />
          <Route path="/profile" component={Profile} />
          <Route path="/profile/settings" component={ProfileSettings} />
          <Route path="/saved-items" component={SavedItems} />
          <Route path="/purchase-history" component={PurchaseHistory} />
          <Route path="/reviews" component={Reviews} />
          <Route path="/support" component={Support} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="app-container bg-bg-cream">
          <Toaster />
          <Router />

        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
