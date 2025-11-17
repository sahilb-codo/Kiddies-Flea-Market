# Kiddies Flea Market - Kids Items Marketplace

## Overview
Kiddies Flea Market is a local marketplace application for children's items in Thalwil, Switzerland. It aims to replace traditional group chats for buying, selling, and giving away kids' items, focusing on simplicity, ease of use, and ultra-fast item listing. The project's vision is to be the primary Swiss marketplace for children's items, facilitating community exchange and offering a modern, localized alternative to generic online platforms. Key capabilities include streamlined item listing with image uploads, real-time messaging between users, community features, and a robust search functionality.

## User Preferences
Preferred communication style: Simple, everyday language.

## Recent Changes
**Complete 404 Routing Fix (November 2025)**
- Fixed all remaining "404 Page Not Found" errors on mobile after login and throughout the app
- Eliminated ALL `window.location.href` and `window.location.reload()` calls that bypassed client-side router
- Fixed signup, landing, item details, profile settings, and push notifications to use proper client-side routing
- Deep link handler uses buffered queue system to handle cold-start race conditions and multiple rapid deep links
- Login/signup flows use `setLocation()` and query invalidation instead of forced page reloads
- Unified logout flow for all platforms (web, iOS, Android) using session-only logout endpoint
- Logout now properly clears session, cache, and navigates to landing page without 404 errors
- Push notification taps now dispatch `deep-link-navigate` events for consistent routing
- All navigation now uses wouter's client-side routing for consistent behavior across web and mobile
- Added `data-router-ready` flag to prevent deep link events from being dropped during app initialization
- Comprehensive end-to-end testing confirms no 404 errors in any navigation flow including logout

**Native App Logout Fix (November 2025)**
- Fixed 404 error when signing out from mobile apps (iOS/Android) by implementing platform-aware logout flow
- Created new `/api/logout/session` endpoint for native apps that destroys session without external OAuth redirect
- Updated session cookie configuration to use `sameSite: 'none'` with `secure: true` on Replit for cross-origin cookie support
- Added Capacitor platform detection in Profile page to automatically choose correct logout method (native vs web)
- Native apps now properly clear sessions and redirect to home after logout without 404 errors

**Mobile Image Upload with Camera & Compression (November 2025)**
- Implemented native camera capture and gallery selection for mobile apps using Capacitor Camera plugin
- Added mobile-friendly action sheet dialog for choosing between "Take Photo" and "Choose from Gallery"
- Integrated browser-image-compression for automatic client-side image optimization (max 2MB, 1920px dimension)
- Compression applied to all upload paths: native camera, gallery selection, iOS Safari fallback, and web file input
- Platform detection using Capacitor.isNativePlatform() to show appropriate UI for native vs web environments
- Graceful handling of camera/gallery permissions with clear error messages
- Maintained backward compatibility with existing web/PWA file input functionality
- **Post Item Image Upload**: Complete image upload system for item listings supporting up to 3 images with live preview, validation, and cross-platform compatibility (web/iOS/Android)
- **Profile Picture Upload**: Extended mobile image upload functionality to Profile Settings with same compression and platform detection features
- **Instant Image Preview**: Images display immediately upon selection (< 100ms) while validation and compression happen transparently in background
- **Background Processing**: Validation and compression run asynchronously without blocking UI, allowing users to continue editing while images process
- **Image Preview Optimization**: Added useMemo-based blob URL caching to prevent recreation on renders and proper cleanup on unmount
- **State Management**: Uses ref-based tracking (`currentImagesRef`) to prevent race conditions during background compression and ensure user actions (add/remove) are preserved
- **Testing Note**: Image upload feature is fully functional in production; automated Playwright tests may show false failures due to synthetic File objects lacking actual image binary data

**Native App Safe Area Support (November 2025)**
- Added `capacitor-plugin-safe-area` for robust safe area handling in native apps
- Created custom `useSafeArea` hook to dynamically apply safe area insets
- Updated all CSS classes to support both env() and plugin-provided CSS variables
- Applied safe area padding to app container, header, bottom navigation, and all fixed elements
- Configured Capacitor plugin with custom colors matching app theme (#F8F7F4 cream background)
- Safe area now properly handles iOS notch, home indicator, and Android edge-to-edge display

**Email & Deep Linking Improvements (October 2025)**
- Fixed email notification URLs to use correct domain (kiddiesfleamarket.ch) instead of SendGrid subdomain (url1642)
- Added iOS Capacitor Camera fallback for photo selection from Albums/Collections (addresses WebKit bug 273458)
- Implemented deep linking preparation with Apple App Site Association file for future native app
- Added iOS Smart Banner support for native app detection when published
- Clear draft system now properly clears when Cancel button is clicked
- **Known Limitation**: PWAs cannot auto-open from email links (iOS Safari restriction) - works only in true native apps

**Draft Persistence & Performance Optimization (September 2025)**
- Implemented comprehensive form draft persistence system for Post Item page (10-minute TTL)
- Switched from localStorage to IndexedDB for image storage to solve quota limitations (localStorage: 5-10MB → IndexedDB: 50MB+)
- Created draftStorage module wrapping IndexedDB operations for reliable image persistence
- Dual-storage architecture: localStorage for lightweight form data, IndexedDB for File objects
- Fixed IndexedDB transaction lifecycle bug (TransactionInactiveError) by batching clear+save in single transaction
- Fixed image deletion persistence - explicitly clears IndexedDB when all images removed
- Disabled message count polling on Post page to prevent unnecessary reloads during item creation
- Fixed header z-index issue where app install banner blocked Cancel button
- Multi-layered save strategy: debounced auto-save (300ms), immediate image save, and emergency saves on visibilitychange/beforeunload/pagehide events

**Email Deliverability & UX Improvements (August 2025)**
- Enhanced email deliverability with professional HTML templates, List-Unsubscribe headers, and anti-spam optimization
- Verified DMARC and BIMI DNS records working correctly for logo display in emails (1-2 weeks for provider adoption)
- Improved multi-size selection for clothes/shoes with visual grid interface, clear all button, and better user feedback
- Added Community page introduction with clear guidelines on what users can post (events, item searches, questions, tips)
- Enhanced PWA language persistence across web-to-app transitions with multiple storage methods and URL parameters
- Created comprehensive EMAIL_DELIVERABILITY_FIX.md guide for ongoing email optimization

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Routing**: Wouter
- **State Management**: TanStack React Query
- **UI Framework**: Radix UI components with shadcn/ui styling
- **Styling**: Tailwind CSS with custom brand colors and Danish-inspired design
- **Form Management**: React Hook Form with Zod validation
- **Build Tool**: Vite
- **UI/UX Decisions**: Mobile-first design, image-centric interface, intuitive status management, WhatsApp-style unread notifications, green brand color for badges. German-first experience with English fallback.

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Authentication**: Replit Auth with OpenID Connect
- **Session Management**: Express sessions with PostgreSQL storage
- **File Uploads**: Multer (local fallback) and Cloudinary (production)
- **Real-time Communication**: WebSocket server for live messaging

### Database Architecture
- **Database**: PostgreSQL (configured for Neon Database)
- **ORM**: Drizzle ORM
- **Schema Management**: Drizzle Kit
- **Connection**: Connection pooling with @neondatabase/serverless

### Key Features & Design Choices
- **Authentication**: Secure email/password authentication system with session management, independent of Replit Auth.
- **Item Management**: Ultra-simple listing with comprehensive image upload (max 3 images), support for free/paid items, location-based filtering (5km radius system), and extensive categories. Includes comprehensive item editing, status management (Available, Reserved, Sold), and archiving.
- **Messaging System**: Real-time, WebSocket-based messaging with unread notifications and conversation soft-delete.
- **Community Features**: Posts for discussions and announcements, filtered by user's location area with intelligent main city detection (prevents incorrect area mapping for cities like Zug).
- **Image Upload System**: 
  - **Post Items**: Upload up to 3 images per listing with camera/gallery access on mobile, file input on web
  - **Auto-compression**: Client-side compression to ≤2MB and 1920px max dimension using browser-image-compression
  - **Live preview**: Instant image thumbnails with remove buttons
  - **Draft persistence**: Images saved in IndexedDB during editing with 10-minute TTL
  - **Validation**: Required field with clear error messages, max file size enforcement
  - **Storage**: Cloudinary integration (production) with automatic fallback to local storage (development)
  - **Optimization**: Backend resizes to 800x800, auto quality/format optimization via Cloudinary transformations
  - **Cross-platform**: Seamless experience on web browsers, iOS Safari/PWA, Android Chrome/PWA, and native apps
- **Localization**: Comprehensive German and English localization using `react-i18next`, with a German-first default for the Swiss market.
- **Profile Management**: Full native profile management including picture upload, password change, email editing, and personal information directly within the app.
- **Review System**: Comprehensive review and rating system tied to actual purchase transactions.
- **Search Functionality**: Search across item titles, descriptions, and categories.
- **Email Marketing System**: GDPR-compliant email preferences with explicit consent during registration.
- **Email Notifications**: Professional email system with `noreply@kiddiesfleamarket.ch` for message notifications and `support@kiddiesfleamarket.ch` for customer support.
- **BIMI Email Branding**: Complete BIMI (Brand Indicators for Message Identification) setup with company logo display in Gmail, Yahoo, and other supporting email providers.
- **Native Mobile App**: Capacitor integration for iOS and Android native apps with push notifications.
- **Admin Dashboard**: Comprehensive admin dashboard for database monitoring, user analytics, and item performance tracking, restricted to authorized users.
- **Monorepo Structure**: Client, server, and shared code in a single repository.
- **TypeScript Throughout**: Full type safety from database to frontend.
- **Location System**: Intelligent 5km radius system for item discovery and community filtering with proper main city priority (Zug, Zürich, Basel areas detected correctly).
- **Buyer Selection**: Accurate purchase tracking with a buyer selection dialog when marking items as sold.
- **UI/UX Optimizations**: Clean 3-slot image upload interface (1 camera icon + 2 plus signs) for intuitive user experience.

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connection
- **drizzle-orm**: Type-safe ORM and query builder
- **@tanstack/react-query**: Server state management
- **@radix-ui/***: Comprehensive UI component library
- **react-hook-form**: Form state management
- **zod**: Schema validation
- **multer**: File upload handling (local storage)
- **ws**: WebSocket implementation
- **cloudinary**: Cloud-based image storage and management
- **react-i18next**: Internationalization framework
- **sendgrid**: Email service integration for support forms and message notifications
- **firebase-admin**: For Firebase Cloud Messaging (FCM) integration
- **@capacitor/core**: Core Capacitor library for native app functionality
- **@capacitor/push-notifications**: Capacitor plugin for push notifications
- **@capacitor/app**: Capacitor plugin for app lifecycle management
- **@capacitor/status-bar**: Capacitor plugin for status bar control
- **@capacitor/badge**: Capacitor plugin for app icon badges
- **@capacitor/ios**: iOS platform integration for Capacitor
- **@capacitor/android**: Android platform integration for Capacitor

### Authentication
- **openid-client**: OpenID Connect client for Replit Auth
- **passport**: Authentication middleware
- **express-session**: Session management
- **connect-pg-simple**: PostgreSQL session store