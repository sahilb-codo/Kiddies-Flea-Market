import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { User } from "@shared/schema";
import { getApiUrl } from "@/lib/config";
import { Preferences } from '@capacitor/preferences';
import { Capacitor } from '@capacitor/core';

<<<<<<< Updated upstream
const isNative = Capacitor.isNativePlatform();

=======
// Helper to check if running in Capacitor
const isNative = Capacitor.isNativePlatform();

// Store auth token in native storage
>>>>>>> Stashed changes
async function storeAuthToken(token: string) {
  if (isNative) {
    await Preferences.set({ key: 'authToken', value: token });
  } else {
    localStorage.setItem('authToken', token);
  }
}

// Get auth token from native storage
async function getAuthToken(): Promise<string | null> {
  if (isNative) {
    const { value } = await Preferences.get({ key: 'authToken' });
    return value;
  } else {
    return localStorage.getItem('authToken');
  }
}

// Remove auth token
export async function removeAuthToken() {
  if (isNative) {
    await Preferences.remove({ key: 'authToken' });
  } else {
    localStorage.removeItem('authToken');
  }
}

async function fetchUser(): Promise<User | null> {
  try {
    const token = await getAuthToken();
    
    // If we have a token, include it in the request
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // Try email auth first (session-based or token-based)
    try {
      const emailAuthResponse = await fetch(getApiUrl('/api/auth/me'), {
        credentials: 'include',
        headers
      });
      
      if (emailAuthResponse.ok) {
        const user = await emailAuthResponse.json();
        console.log('✅ User fetched successfully:', user.email);
        return user;
      }
    } catch (e) {
      console.error('Email auth failed:', e);
    }

    // Fallback to Replit auth
    try {
      const replitAuthResponse = await fetch(getApiUrl('/api/auth/user'), {
        credentials: 'include',
        headers
      });
      
      if (replitAuthResponse.ok) {
        return await replitAuthResponse.json();
      }
    } catch (e) {
      console.error('Replit auth failed:', e);
    }

    // If all failed, clear token
    await removeAuthToken();
    return null;
  } catch (error) {
    console.error('fetchUser error:', error);
    return null;
  }
}

export function useAuth() {
  const { data: user, isLoading, isFetching, refetch } = useQuery<User | null>({
    queryKey: ["/api/auth/user"],
    queryFn: fetchUser,
    retry: false,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    refetchInterval: 10 * 60 * 1000,
  });

  // Listen for app resume events
  useEffect(() => {
    const handleAppResume = () => {
      console.log('App resumed, checking authentication...');
      refetch();
    };

    const handleCheckAuth = () => {
      console.log('Checking authentication...');
      refetch();
    };

    window.addEventListener('app-resumed', handleAppResume);
    window.addEventListener('check-auth', handleCheckAuth);
    window.addEventListener('focus', handleCheckAuth);

    return () => {
      window.removeEventListener('app-resumed', handleAppResume);
      window.removeEventListener('check-auth', handleCheckAuth);
      window.removeEventListener('focus', handleCheckAuth);
    };
  }, [refetch]);

  return {
    user,
    isLoading: isLoading || isFetching,
    isAuthenticated: !!user,
    refetchUser: refetch,
  };
}

<<<<<<< Updated upstream
export { storeAuthToken, getAuthToken };
=======
// Export helper for login to store token
export { storeAuthToken, getAuthToken };
>>>>>>> Stashed changes
