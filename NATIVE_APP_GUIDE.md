# Kiddies Flea Market - Native Mobile App Guide

## Overview

The Swiss marketplace app is now fully configured for native iOS and Android deployment using Capacitor. This guide provides instructions for building and deploying the native mobile apps.

## Features Included

✅ **Complete Capacitor Integration**
- iOS and Android native platforms configured
- Push notification system with Firebase Cloud Messaging
- Native app lifecycle management
- Splash screen and status bar configuration

✅ **Push Notification System**
- Real-time message notifications
- Badge count for unread messages
- Native notification permissions handling
- Deep linking to conversation pages

✅ **Native App Features**
- Native status bar styling
- Splash screen with app branding
- App state change handling
- Deep link support for marketplace URLs

## Build Process

### Prerequisites
- **iOS Development**: Xcode 14+ and Apple Developer Account
- **Android Development**: Android Studio and Google Play Console Account
- **Push Notifications**: Firebase project with FCM configured

### 1. Build Web Assets
```bash
npm run build
```

### 2. Sync to Native Platforms
```bash
npx cap sync
```

### 3. Open Native IDEs

**For iOS:**
```bash
npx cap open ios
```

**For Android:**
```bash
npx cap open android
```

### 4. Configure Push Notifications

#### iOS (Apple Push Notification Service)
1. Add Push Notifications capability in Xcode
2. Configure APNs certificates in Apple Developer Console
3. Upload APNs key to Firebase Console

#### Android (Firebase Cloud Messaging)
1. Add `google-services.json` to `android/app/` directory
2. Configure Firebase project with package name: `ch.kiddiesfleamarket.app`
3. Ensure FCM is enabled in Firebase Console

## App Store Deployment

### iOS App Store
1. Archive app in Xcode
2. Upload to App Store Connect
3. Configure app metadata and screenshots
4. Submit for App Store review

### Google Play Store
1. Generate signed APK/AAB in Android Studio
2. Upload to Google Play Console
3. Configure store listing and assets
4. Submit for Play Store review

## Configuration Files

### capacitor.config.ts
Contains app configuration including:
- App ID: `ch.kiddiesfleamarket.app`
- App Name: `Kiddies Flea Market`
- Web directory: `dist/public`
- Native platform settings

### Push Notification Setup
The app includes:
- Automatic permission requests on first login
- Badge updates for unread messages
- Notification tap handling with deep links
- Integration with existing message system

## Development Workflow

1. **Web Development**: Continue developing in React as usual
2. **Testing**: Test new features in web browser first
3. **Native Sync**: Run `npx cap sync` after major changes
4. **Native Testing**: Test in iOS Simulator/Android Emulator
5. **Deployment**: Build and submit to app stores

## Database Integration

The native apps use the same PostgreSQL database with environment separation:
- Development: Testing and development data
- Production: Live marketplace data
- User data automatically syncs across web and native platforms

## Security Features

- Secure authentication with Replit Auth
- HTTPS communication for all API calls
- Push token storage with user consent
- GDPR-compliant data handling

## Support & Monitoring

- Admin dashboard for user analytics
- Push notification delivery tracking
- Native app crash reporting (configure in native IDEs)
- User feedback through support system

## Next Steps

1. **Configure Firebase**: Set up FCM for push notifications
2. **App Store Setup**: Create developer accounts and app listings
3. **Testing**: Thoroughly test native features on real devices
4. **Launch**: Deploy to production and monitor performance

The Swiss marketplace is now ready for native mobile deployment with full feature parity to the web application.