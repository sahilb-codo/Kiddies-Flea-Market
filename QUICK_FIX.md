# Quick Fix for Native App API Connection

## The Problem
Your native app is still calling `capacitor://localhost/api/auth/login` instead of your Replit backend.

## The Solution (3 Steps)

### Step 1: Set Your Replit Backend URL

Create a `.env` file in your project root with:

```env
VITE_API_URL=https://your-replit-app-name.replit.app
```

**How to get your Replit URL:**
1. In Replit, click "Publish" or "Deploy"
2. Copy your app URL (e.g., `https://kiddies-flea-market.replit.app`)
3. Paste it as `VITE_API_URL` in `.env`

### Step 2: Rebuild Your App

```bash
# Rebuild with the new environment variable
npm run build

# Sync to Capacitor
npx cap sync
```

### Step 3: Test

```bash
# Open in iOS
npx cap open ios

# Or Android
npx cap open android
```

## How to Verify It's Working

Before the fix, you saw:
```
url: "capacitor://localhost/api/auth/login"  ❌
```

After the fix, you should see:
```
url: "https://your-app.replit.app/api/auth/login"  ✅
```

## Files I Updated

✅ `client/src/pages/Login.tsx` - Now uses `getApiUrl()`
✅ `client/src/pages/SignUp.tsx` - Now uses `getApiUrl()`
✅ `client/src/pages/ForgotPassword.tsx` - Now uses `getApiUrl()`
✅ `client/src/pages/ResetPassword.tsx` - Now uses `getApiUrl()`
✅ `client/src/lib/queryClient.ts` - All API calls use `getApiUrl()`
✅ `client/src/hooks/useAuth.ts` - Authentication uses `getApiUrl()`
✅ `client/src/hooks/useWebSocket.ts` - WebSocket uses correct URL
✅ `server/index.ts` - Added CORS for native apps

## Important Notes

- **Web version still works** - No changes needed for web
- **VITE_API_URL is ONLY for native apps** - Leave it empty for web development
- **Must rebuild after changing .env** - Vite bakes env vars into the build
- **Backend already allows native origins** - CORS is configured

## Need Help?

If login still fails:
1. Check that `VITE_API_URL` is set correctly
2. Make sure you ran `npm run build`
3. Verify your Replit backend is published and accessible
4. Check the native console logs for the actual URL being called
