import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "./i18n";
import { registerSW, showInstallBanner } from "./pwa";

// Register service worker for PWA
registerSW();

// Show install banner after app loads
setTimeout(() => {
  showInstallBanner();
}, 2000);

createRoot(document.getElementById("root")!).render(<App />);
