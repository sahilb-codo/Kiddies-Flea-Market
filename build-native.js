#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔨 Building Swiss Marketplace native apps...');

try {
  // 1. Build the web app
  console.log('📦 Building web application...');
  execSync('npm run build', { stdio: 'inherit' });

  // 2. Copy web assets to native platforms
  console.log('📱 Syncing to native platforms...');
  execSync('npx cap sync', { stdio: 'inherit' });

  // 3. Open native IDEs for building
  console.log('🍎 Opening Xcode for iOS build...');
  console.log('Run this command to open iOS project: npx cap open ios');
  
  console.log('🤖 Opening Android Studio for Android build...');
  console.log('Run this command to open Android project: npx cap open android');

  console.log('✅ Native app setup complete!');
  console.log('');
  console.log('📋 Next steps:');
  console.log('1. iOS: Run "npx cap open ios" to open Xcode');
  console.log('2. Android: Run "npx cap open android" to open Android Studio');
  console.log('3. Build and deploy to App Store/Google Play');
  console.log('');
  console.log('🔔 Push notifications will work once:');
  console.log('- iOS: Apple Push Notification service configured');
  console.log('- Android: Firebase Cloud Messaging setup');
  
} catch (error) {
  console.error('❌ Build failed:', error.message);
  process.exit(1);
}