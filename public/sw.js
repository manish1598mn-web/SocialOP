// SocialOP service worker.
// Strategy: network-first for navigations and same-origin GETs, with a cache
// fallback for offline. Cross-origin (Supabase, fonts, CDNs) is never cached.
//
// IMPORTANT (A101): bump CACHE_VERSION on every deploy so the activate step
// evicts the previous cache and clients don't serve a stale app shell. (A build
// step could inject a content hash here; until then bump this string.)
const CACHE_VERSION = 'socialop-2026-09-18';
const CACHE_NAME = `socialop-cache-${CACHE_VERSION}`;
const PRECACHE = [
  '/',
  APP_SHELL,
  '/manifest.json',
  '/favicon.svg',
  '/icon-maskable.svg',
  '/icon-192.png',
  '/icon-512.png'
];
const MAX_ENTRIES = 60;

self.addEventListener('install', event => {
  // Precache the shell AND wait for skipWaiting inside waitUntil so the new
  // worker doesn't activate before the shell is cached (A102).
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(PRECACHE);
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter(n => n !== CACHE_NAME).map(n => caches.delete(n)));
      await self.clients.claim();
    })()
  );
});

// Trim a cache to a maximum number of entries (FIFO) to bound growth (A104).
async function trimCache(cache) {
  const keys = await cache.keys();
  if (keys.length <= MAX_ENTRIES) return;
  for (let i = 0; i < keys.length - MAX_ENTRIES; i++) {
    await cache.delete(keys[i]);
  }
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;

  // Never intercept Vite's dev-server module graph: /src/…, /@vite/…,
  // /@react-refresh and /node_modules/.vite/… are compiled per request with
  // cache-busting query strings, so caching them is pointless — and while the
  // dev server is restarting, the 504 fallback below turns a retryable network
  // error into a fatal failed request for a <script type="module">.
  const isDevServerModule =
    url.pathname.startsWith('/src/') ||
    url.pathname.startsWith('/@') ||
    url.pathname.startsWith('/node_modules/');
  if (isDevServerModule) return;

  // Navigations: network-first, fall back to the cached app shell offline (A104).
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          return await fetch(request);
        } catch {
          const cache = await caches.open(CACHE_NAME);
          const shell = await cache.match(APP_SHELL);
          return shell || new Response('Offline', { status: 503, statusText: 'Offline' });
        }
      })()
    );
    return;
  }

  // Only handle same-origin GETs; leave cross-origin (Supabase, fonts) to the network.
  if (!sameOrigin) return;

  // For versioned, content-hashed Vite assets in /assets/, serve cache-first for instant loads
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(request);
        if (cached) return cached;
        try {
          const response = await fetch(request);
          if (response && response.status === 200 && response.type === 'basic') {
            cache.put(request, response.clone()).then(() => trimCache(cache)).catch(() => {});
          }
          return response;
        } catch {
          return new Response('', { status: 504, statusText: 'Offline and not cached' });
        }
      })()
    );
    return;
  }

  event.respondWith(
    (async () => {
      try {
        const response = await fetch(request);
        // Cache successful, non-partial, same-origin responses.
        if (response && response.status === 200 && response.type === 'basic') {
          const cache = await caches.open(CACHE_NAME);
          cache.put(request, response.clone()).then(() => trimCache(cache)).catch(() => {});
        }
        return response;
      } catch {
        const cached = await caches.match(request);
        if (cached) return cached;
        // Always resolve with a Response, never undefined (A103).
        return new Response('', { status: 504, statusText: 'Offline and not cached' });
      }
    })()
  );
});
