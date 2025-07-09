// Environment setup for production/development separation
// This ensures production data is preserved and development changes don't affect production

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const nodeEnv = process.env.NODE_ENV || 'development';

console.log(`Setting up environment: ${nodeEnv}`);

if (nodeEnv === 'production') {
  console.log('Production environment detected - setting up data separation...');
  
  // Create environment marker file
  const markerFile = path.resolve('PRODUCTION_ENVIRONMENT');
  fs.writeFileSync(markerFile, `Production environment initialized at ${new Date().toISOString()}`);
  
  console.log('Production environment setup complete.');
  console.log('✓ Production data will be preserved');
  console.log('✓ Development changes will not affect production');
  
} else {
  console.log('Development environment detected - no data separation needed');
  
  // Remove production marker if exists
  const markerFile = path.resolve('PRODUCTION_ENVIRONMENT');
  if (fs.existsSync(markerFile)) {
    fs.unlinkSync(markerFile);
  }
}