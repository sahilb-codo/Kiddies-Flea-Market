const fs = require('fs');
const path = require('path');

// Ensure dist/public directory exists
const distPublicPath = path.join(__dirname, 'dist', 'public');
if (!fs.existsSync(distPublicPath)) {
  fs.mkdirSync(distPublicPath, { recursive: true });
}

// Copy PWA files from client/public to dist/public
const pwaFiles = [
  'sw.js',
  'manifest.json',
  'icon-192x192.svg',
  'icon-512x512.svg'
];

pwaFiles.forEach(file => {
  const srcPath = path.join(__dirname, 'client', 'public', file);
  const destPath = path.join(distPublicPath, file);
  
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, destPath);
    console.log(`Copied ${file} to dist/public/`);
  } else {
    console.warn(`Warning: ${file} not found in client/public/`);
  }
});

console.log('PWA files copied successfully!');