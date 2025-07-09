// Clear cache script to force browser refresh
import fs from 'fs';
import { execSync } from 'child_process';

console.log('Clearing all cached data...');

// Update cache buster in HTML
const indexPath = 'client/index.html';
let htmlContent = fs.readFileSync(indexPath, 'utf8');
const cacheBuster = Date.now();
htmlContent = htmlContent.replace(
  /<meta name="cache-buster" content="[^"]*">/,
  `<meta name="cache-buster" content="v${cacheBuster}">`
);
fs.writeFileSync(indexPath, htmlContent);

// Clean build and rebuild
console.log('Cleaning build directory...');
execSync('rm -rf dist/', { stdio: 'inherit' });

console.log('Creating fresh deployment build...');
execSync('node deploy-fix.js', { stdio: 'inherit' });

console.log('Cache clearing complete!');
console.log('Deployment should now work in all browsers and Replit app.');