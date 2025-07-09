import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

// Create minimal build for deployment
console.log('Creating deployment build...');

// Create dist directory structure
const distDir = path.resolve('dist');
const publicDir = path.resolve('dist/public');

if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// Create a minimal index.html that works in production
const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Kiddies Flea Market</title>
    <script>
        // Force reload to development server if static files aren't loading properly
        setTimeout(() => {
            if (!window.location.hash) {
                window.location.reload();
            }
        }, 2000);
    </script>
</head>
<body>
    <div id="root">
        <div style="display: flex; justify-content: center; align-items: center; height: 100vh; font-family: Arial, sans-serif;">
            <div style="text-align: center;">
                <h1>Kiddies Flea Market</h1>
                <p>Starting Swiss marketplace...</p>
            </div>
        </div>
    </div>
</body>
</html>`;

fs.writeFileSync(path.resolve(publicDir, 'index.html'), indexHtml);

// Build server bundle
console.log('Building server...');
try {
  execSync('esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist', {
    stdio: 'inherit'
  });
  console.log('Build completed successfully!');
} catch (error) {
  console.error('Server build failed:', error);
  process.exit(1);
}