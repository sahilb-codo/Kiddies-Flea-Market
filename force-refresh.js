// Force refresh script to clear all browser caches
import fs from 'fs';
import path from 'path';

console.log('Creating force refresh deployment...');

// Update cache busters with unique timestamps
const timestamp = Date.now();
const version = `v${timestamp}`;

// Update HTML cache buster
const htmlPath = 'client/index.html';
let htmlContent = fs.readFileSync(htmlPath, 'utf8');
htmlContent = htmlContent.replace(
  /<meta name="cache-buster" content="[^"]*">/,
  `<meta name="cache-buster" content="${version}">`
);
// Add service worker killer
htmlContent = htmlContent.replace(
  '</head>',
  `    <script>
      // Kill all service workers and caches
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistrations().then(function(registrations) {
          for(let registration of registrations) {
            registration.unregister();
          }
        });
      }
      if ('caches' in window) {
        caches.keys().then(function(names) {
          for(let name of names) {
            caches.delete(name);
          }
        });
      }
      // Force reload with cache bust
      const currentUrl = new URL(window.location);
      if (!currentUrl.searchParams.has('_cb')) {
        currentUrl.searchParams.set('_cb', '${timestamp}');
        window.location.replace(currentUrl.toString());
      }
    </script>
  </head>`
);
fs.writeFileSync(htmlPath, htmlContent);

// Update server cache headers
const serverPath = 'server/index.ts';
let serverContent = fs.readFileSync(serverPath, 'utf8');
serverContent = serverContent.replace(
  /res\.set\('Cache-Control', 'no-cache, no-store, must-revalidate'\);/,
  `res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.set('ETag', '${version}');
  res.set('Last-Modified', new Date().toUTCString());`
);
fs.writeFileSync(serverPath, serverContent);

console.log(`Force refresh deployment created with version ${version}`);
console.log('This will clear all browser caches and force fresh content load.');