import { Capacitor } from "@capacitor/core";

/**
 * Get the API base URL based on the platform
 * - Web development: Uses relative URLs (same origin)
 * - Native apps: Uses the Replit backend URL
 */
export function getApiBaseUrl(): string {
  // Check if running as native app
  if (Capacitor.isNativePlatform()) {
    // Use your Replit backend URL for native apps
    // This should be your published Replit app URL
    const replitUrl =
      import.meta.env.VITE_API_URL ||
      "https://76aa9853-cb82-4785-873c-8dae766a3270-00-2cacgssjbn9l.picard.replit.dev";
    return replitUrl;
  }

  // For web, use relative URLs (empty string means same origin)
  return "https://kiddiesfleamarket.replit.app/";
}

/**
 * Build full API URL by combining base URL with endpoint
 */
export function getApiUrl(endpoint: string): string {
  const baseUrl = getApiBaseUrl();
  // Remove leading slash from endpoint if base URL is provided
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  return `${baseUrl}${cleanEndpoint}`;
}
