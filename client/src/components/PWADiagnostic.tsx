import { useState, useEffect } from "react";

export default function PWADiagnostic() {
  const [diagnostics, setDiagnostics] = useState<any>({});

  useEffect(() => {
    const checkPWA = async () => {
      const checks = {
        serviceWorkerSupport: 'serviceWorker' in navigator,
        isInstalled: window.matchMedia('(display-mode: standalone)').matches,
        manifestExists: false,
        serviceWorkerExists: false,
        userAgent: navigator.userAgent,
        platform: navigator.platform,
        isIOS: /iPad|iPhone|iPod/.test(navigator.userAgent),
        isSafari: /^((?!chrome|android).)*safari/i.test(navigator.userAgent),
      };

      // Check if manifest exists
      try {
        const manifestResponse = await fetch('/manifest.json');
        checks.manifestExists = manifestResponse.ok;
      } catch (error) {
        checks.manifestExists = false;
      }

      // Check if service worker exists
      try {
        const swResponse = await fetch('/sw.js');
        checks.serviceWorkerExists = swResponse.ok;
      } catch (error) {
        checks.serviceWorkerExists = false;
      }

      setDiagnostics(checks);
    };

    checkPWA();
  }, []);

  // Show in both development and production for debugging
  // if (process.env.NODE_ENV === 'production') {
  //   return null;
  // }

  return (
    <div className="fixed top-0 left-0 bg-black text-white p-2 text-xs z-50 max-w-xs">
      <div className="font-bold">PWA Diagnostic</div>
      <div>SW Support: {diagnostics.serviceWorkerSupport ? '✓' : '✗'}</div>
      <div>Installed: {diagnostics.isInstalled ? '✓' : '✗'}</div>
      <div>Manifest: {diagnostics.manifestExists ? '✓' : '✗'}</div>
      <div>Service Worker: {diagnostics.serviceWorkerExists ? '✓' : '✗'}</div>
      <div>iOS: {diagnostics.isIOS ? '✓' : '✗'}</div>
      <div>Safari: {diagnostics.isSafari ? '✓' : '✗'}</div>
      <div>Platform: {diagnostics.platform}</div>
    </div>
  );
}