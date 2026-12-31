import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import ErrorBoundary from './components/ErrorBoundary.tsx';
import './index.css';
import './i18n';

// Manage Service Worker: register in production, unregister and clear caches in development
try {
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    const isProd = Boolean((import.meta as any).env?.PROD);
    if (isProd) {
      window.addEventListener('load', () => {
        try {
          navigator.serviceWorker.register('/sw.js')
            .then((reg) => {
              console.log('[System Registry] Offline Gateway Service Worker registered successfully with scope:', reg.scope);
            })
            .catch((err) => {
              console.error('[System Registry] Offline Gateway Service Worker registration failed:', err);
            });
        } catch (err) {
          console.debug('Service Worker register unavailable:', err);
        }
      });
    } else {
      // In development mode, unregister active service workers to ensure live Vite HMR & prebundled chunks stay fresh
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (const reg of registrations) {
          reg.unregister();
        }
      }).catch(() => {});
      if (typeof window !== 'undefined' && 'caches' in window) {
        caches.keys().then((names) => {
          for (const name of names) {
            caches.delete(name);
          }
        }).catch(() => {});
      }
    }
  }
} catch (err) {
  console.debug('Service Worker API unavailable in this browser:', err);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);

