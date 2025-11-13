# Native App API Configuration Guide

This guide explains how to configure your Kiddies Flea Market app to work with both web and native (iOS/Android) environments.

## Problem Overview

When running as a native Capacitor app, the app runs from `capacitor://localhost`, which cannot reach `http://localhost:5000`. The native app needs to connect to your actual backend server URL.

## Solution Implemented

### 1. Dynamic API Base URL

The app now automatically detects the platform and uses the correct API URL:

- **Web Development**: Uses relative URLs (same origin)
- **Native Apps**: Uses your Replit backend URL

### 2. Files Modified

- `client/src/lib/config.ts` - Created API URL configuration
- `client/src/lib/queryClient.ts` - Updated to use dynamic URLs
- `client/src/hooks/useAuth.ts` - Updated authentication calls
- `client/src/hooks/useWebSocket.ts` - Updated WebSocket connection
- `client/src/components/ChatImageUploader.tsx` - Updated image upload
- `server/index.ts` - Added CORS support for native apps

## Setup Instructions

### For Replit/Web Development (No Changes Needed)

The app works automatically! Just run:
```bash
npm run dev
```

### For Native Apps (iOS/Android)

#### Step 1: Get Your Replit Backend URL

1. In Replit, click the **"Publish"** or **"Deploy"** button
2. Your published app will have a URL like: `https://your-app-name.replit.app`
3. Copy this URL

#### Step 2: Create Environment File

Create a `.env` file in the project root (copy from `.env.example`):

```bash
# Native app configuration
VITE_API_URL=https://your-app-name.replit.app

# Other required variables (copy from Replit Secrets)
DATABASE_URL=postgresql://...
SESSION_SECRET=your-secret-here
SENDGRID_API_KEY=SG.xxx
NOTIFICATION_FROM_EMAIL=noreply@kiddiesfleamarket.ch
```

#### Step 3: Build Native App

```bash
# Build the web assets
npm run build

# Sync with Capacitor
npx cap sync

# Open in Xcode (iOS)
npx cap open ios

# Open in Android Studio (Android)
npx cap open android
```

## How It Works

### Web App Flow
```
Browser (http://localhost:5000)
    ↓
Frontend (same origin)
    ↓
Backend (relative URLs like /api/auth/login)
    ↓
Works! ✅
```

### Native App Flow
```
Native App (capacitor://localhost)
    ↓
Frontend detects: Capacitor.isNativePlatform() = true
    ↓
Uses VITE_API_URL (https://your-app.replit.app)
    ↓
Backend (full URL like https://your-app.replit.app/api/auth/login)
    ↓
CORS allows request ✅
    ↓
Works! ✅
```

## CORS Configuration

The backend now allows requests from:
- `capacitor://localhost` (Capacitor apps)
- `ionic://localhost` (Ionic apps)
- `http://localhost` (local development)
- `*.replit.app` (Replit deployment)
- `*.replit.dev` (Replit preview)

## Testing

### Test Web App
```bash
npm run dev
# Open http://localhost:5000
# Login, test features
```

### Test Native App
```bash
# Build and sync
npm run build && npx cap sync

# Run on iOS Simulator
npx cap run ios

# Run on Android Emulator
npx cap run android
```

## Troubleshooting

### Error: "Network request failed" in native app
**Solution**: Check that `VITE_API_URL` is set correctly in `.env`

### Error: "CORS policy" in browser console
**Solution**: Backend CORS is already configured. Check that your Replit app is published.

### Error: "Authentication failed" in native app
**Solution**: Make sure cookies/sessions are working. The backend allows `credentials: true`.

### WebSocket connection fails
**Solution**: Check that WebSocket URL is correctly generated from API base URL.

## Environment Variables Reference

| Variable | Required For | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Native apps only | `https://your-app.replit.app` |
| `DATABASE_URL` | All environments | `postgresql://...` |
| `SESSION_SECRET` | All environments | `random-32-char-string` |
| `SENDGRID_API_KEY` | Email features | `SG.xxx` |

## Production Deployment

### Replit (Web)
1. Push code to Replit
2. Click "Publish" 
3. Your app URL: `https://your-app.replit.app`
4. Web version works automatically! ✅

### App Stores (Native)
1. Set `VITE_API_URL` to your published Replit URL
2. Build: `npm run build && npx cap sync`
3. Open Xcode/Android Studio
4. Build release version
5. Submit to App Store / Play Store

## Key Points

✅ **Web app**: No configuration needed, works out of the box
✅ **Native apps**: Just set `VITE_API_URL` to your Replit URL
✅ **CORS**: Already configured on backend
✅ **WebSocket**: Automatically uses correct URL for platform
✅ **Sessions/Cookies**: Work across web and native

## Support

For issues or questions, check:
- `client/src/lib/config.ts` - API URL configuration
- `server/index.ts` - CORS settings
- Replit deployment logs
- Browser/native console logs
