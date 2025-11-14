# Native App Bug Fixes - Login/Register Navigation

## Problem
After successful login or registration in the native mobile app:
- ❌ User was redirected to Landing page instead of Home screen
- ✅ Web version worked correctly

## Root Cause
The Login and SignUp pages used `window.location.href = "/"` which causes a **full page reload**. 

In native apps:
1. User logs in successfully → Session cookie is set
2. `window.location.href = "/"` triggers full page reload
3. Page reloads **before** session cookie is fully saved
4. `useAuth` checks authentication → Session not ready yet
5. App thinks user is logged out → Shows Landing page ❌

## Solution
Changed from **full page reload** to **client-side navigation**:

```typescript
// ❌ BEFORE (causes race condition in mobile apps)
window.location.href = "/";

// ✅ AFTER (smooth client-side navigation)
await queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
setLocation("/");
```

### What This Does:
1. **Invalidates auth cache** - Forces React Query to refetch user data
2. **Client-side navigation** - Navigates without reloading the page
3. **Proper state update** - `useAuth` gets fresh user data immediately
4. **Correct routing** - App sees authenticated user → Shows Home screen ✅

## Files Modified
- ✅ `client/src/pages/Login.tsx`
- ✅ `client/src/pages/SignUp.tsx`

Both now use:
- `queryClient.invalidateQueries()` to refresh auth state
- `setLocation("/")` for navigation
- Imported `queryClient` from `@/lib/queryClient`

## Testing
### Web Version
- Should still work exactly as before
- No changes to behavior

### Native App
Before:
1. Login → Full reload → Landing page ❌

After:
1. Login → Client navigation → Home screen ✅
2. Register → Client navigation → Home screen ✅

## Technical Details
This fix leverages React Query's cache invalidation system:
- `queryClient.invalidateQueries()` marks cached auth data as stale
- `useAuth` automatically refetches fresh user data
- Navigation happens with fresh auth state
- No race conditions with session cookies

## Rebuild Steps
After pulling this fix:
```bash
npm run build
npx cap sync
npx cap open ios    # or android
```
