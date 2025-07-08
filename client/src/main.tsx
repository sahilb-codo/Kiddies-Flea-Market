import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "./i18n";
import { registerSW, showInstallBanner } from "./pwa";

// Register service worker for PWA (only if available)
try {
  registerSW();
} catch (error) {
  console.log('PWA registration failed:', error);
}

// Show install banner after app loads (removed - now handled by InstallPrompt component)
// setTimeout(() => {
//   try {
//     showInstallBanner();
//   } catch (error) {
//     console.log('Install banner failed:', error);
//   }
// }, 2000);

createRoot(document.getElementById("root")!).render(<App />);
