import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "./i18n";
import "./capacitor";

// Pre-warm draft data for immediate availability
// This ensures drafts are ready even if the page reloads during development
const preloadDrafts = () => {
  try {
    const draftKeys = Object.keys(localStorage).filter(key => key.startsWith('form_draft_'));
    draftKeys.forEach(key => {
      const draftStr = localStorage.getItem(key);
      if (draftStr) {
        try {
          const draft = JSON.parse(draftStr);
          const ttlMs = 10 * 60 * 1000; // 10 minutes
          if (Date.now() - draft.timestamp > ttlMs) {
            localStorage.removeItem(key);
          }
        } catch {
          localStorage.removeItem(key);
        }
      }
    });
  } catch (error) {
    console.warn('Draft preload failed:', error);
  }
};

preloadDrafts();

createRoot(document.getElementById("root")!).render(<App />);
