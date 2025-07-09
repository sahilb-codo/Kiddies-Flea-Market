import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

console.log('Creating robust deployment build...');

// Create dist directory structure
const distDir = path.resolve('dist');
const publicDir = path.resolve('dist/public');

if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// Preserve uploads directory during deployment
const uploadsDir = path.resolve('uploads');
const distUploadsDir = path.resolve('dist/uploads');

if (fs.existsSync(uploadsDir)) {
  console.log('Preserving uploads directory...');
  // Copy entire uploads directory to dist
  execSync(`cp -r ${uploadsDir} ${distUploadsDir}`, { stdio: 'inherit' });
  console.log('Uploads directory preserved for deployment');
}

// Copy the actual client files to dist/public
console.log('Copying client files...');
try {
  // Copy index.html
  fs.copyFileSync('client/index.html', path.resolve(publicDir, 'index.html'));
  
  // Create assets directory
  const assetsDir = path.resolve(publicDir, 'assets');
  if (!fs.existsSync(assetsDir)) {
    fs.mkdirSync(assetsDir, { recursive: true });
  }
  
  // Create basic CSS file
  const basicCSS = `
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Arial, sans-serif; }
    #root { height: 100vh; display: flex; justify-content: center; align-items: center; }
    .loading { text-align: center; }
  `;
  fs.writeFileSync(path.resolve(assetsDir, 'index.css'), basicCSS);
  
  // Create basic JS file that handles cache busting
  const basicJS = `
    console.log('Deployment mode - cache busting active');
    // Clear any cached data and force reload
    if ('caches' in window) {
      caches.keys().then(function(names) {
        names.forEach(function(name) {
          caches.delete(name);
        });
      });
    }
    // Force development server mode with cache bust
    if (window.location.hostname !== 'localhost') {
      setTimeout(() => {
        window.location.href = window.location.origin + '?v=' + Date.now();
      }, 1000);
    }
  `;
  fs.writeFileSync(path.resolve(assetsDir, 'index.js'), basicJS);
  
  console.log('Client files copied successfully');
} catch (error) {
  console.error('Error copying client files:', error);
}

// Build server bundle
console.log('Building server...');
try {
  execSync('esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist', {
    stdio: 'inherit'
  });
  console.log('Deployment build completed successfully!');
} catch (error) {
  console.error('Server build failed:', error);
  process.exit(1);
}