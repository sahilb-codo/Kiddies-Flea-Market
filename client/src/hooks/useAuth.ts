import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { User } from "@shared/schema";
import { getApiUrl } from "@/lib/config";
import { Preferences } from '@capacitor/preferences';
import { Capacitor } from '@capacitor/core';

const isNative = Capacitor.isNativePlatform();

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
  // Try email auth first (session-based)
  try {
    const emailAuthResponse = await fetch(getApiUrl('/api/auth/me'), {
      credentials: 'include',
    });
    if (emailAuthResponse.ok) {
      return await emailAuthResponse.json();
    }
  } catch (e) {
    // Email auth failed, try Replit auth
  }

  // Fallback to Replit auth
  try {
    const replitAuthResponse = await fetch(getApiUrl('/api/auth/user'), {
      credentials: 'include',
    });
    if (replitAuthResponse.ok) {
      return await replitAuthResponse.json();
    }
  } catch (e) {
    // Both failed
  }

  return null;
}

export function useAuth() {
  const { data: user, isLoading, isFetching, refetch } = useQuery<User | null>({
    queryKey: ["/api/auth/user"],
    queryFn: fetchUser,
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes - longer cache for PWA stability
    refetchOnWindowFocus: true, // Refetch when returning to PWA
    refetchOnMount: true, // Always check auth on mount for PWA
    refetchInterval: 10 * 60 * 1000, // Refresh every 10 minutes to keep session alive
  });

  // Listen for app resume events (for PWA/native app)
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

export { storeAuthToken, getAuthToken };
