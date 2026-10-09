import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/main.css';
import App from './App';
import { initTheme } from './utils/theme';
import { getReducedMotionPreference } from './utils/confetti';

// Initialize Theme & Motion Preferences synchronously before paint
initTheme();
if (getReducedMotionPreference() && typeof document !== 'undefined') {
  document.documentElement.setAttribute('data-reduced-motion', 'true');
}

// PWA service worker — production only.
//
// Registering it in dev put an intercepting worker in front of Vite's dev
// server, and its offline fallback answered live module requests (/src/main.tsx,
// /@react-refresh) with a fabricated `504 Offline and not cached` whenever the
// server was restarting, leaving the app unable to boot for reasons the console
// misreported. Dev tabs therefore never register; instead they remove any worker
// and cache left on the origin by an earlier session (a dev server can come back
// on a different port, and a worker outlives the page that created it).
if ('serviceWorker' in navigator) {
  if (import.meta.env.PROD) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(err => {
        console.debug('ServiceWorker registration note:', err);
      });
    });
  } else {
    void (async () => {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map(registration => registration.unregister()));
      if (typeof caches !== 'undefined') {
        const names = await caches.keys();
        await Promise.all(names.map(name => caches.delete(name)));
      }
    })().catch(() => {});
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
