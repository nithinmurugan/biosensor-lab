/**
 * BIOSENSOR LAB 2026 - Service Worker for 100% Offline PWA Support
 * Precaches core assets and dynamically caches external CDN assets (Fonts, FontAwesome).
 */

const CACHE_NAME = 'biosensor-lab-v1.1';

const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './favicon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './css/main.css',
  './css/equipment.css',
  './css/challenge.css',
  './css/animations.css',
  './js/app.js',
  './js/components/audioEngine.js',
  './js/components/backgroundCanvas.js',
  './js/components/challengeGame.js',
  './js/components/equipmentViewer.js',
  './js/components/waveformEngine.js',
  './js/data/challengeData.js',
  './js/data/equipmentData.js'
];

// Install Event: Pre-cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[ServiceWorker] Pre-caching core laboratory assets...');
      return cache.addAll(STATIC_ASSETS);
    }).then(() => {
      return self.skipWaiting();
    }).catch((err) => {
      console.warn('[ServiceWorker] Pre-cache warning:', err);
      return self.skipWaiting();
    })
  );
});

// Activate Event: Clean up legacy caches & take immediate control
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('[ServiceWorker] Removing legacy cache:', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => {
      return self.clients.claim();
    })
  );
});

// Fetch Event: Cache-First with Network Fallback & Runtime Caching
self.addEventListener('fetch', (event) => {
  // Only handle GET requests
  if (event.request.method !== 'GET') return;

  const requestUrl = new URL(event.request.url);

  // Handle Chrome extension or unsupported schemes
  if (!requestUrl.protocol.startsWith('http')) return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        // Return cached version immediately
        // Also optionally update cache in background for external resources
        if (requestUrl.origin !== self.location.origin) {
          fetch(event.request).then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, networkResponse));
            }
          }).catch(() => { /* silent fail when offline */ });
        }
        return cachedResponse;
      }

      // If not in cache, fetch from network and cache dynamically
      return fetch(event.request).then((networkResponse) => {
        if (!networkResponse || (networkResponse.status !== 200 && networkResponse.type !== 'opaque')) {
          return networkResponse;
        }

        // Clone the response because it can only be consumed once
        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });

        return networkResponse;
      }).catch(() => {
        // If offline and requesting navigation, return index.html
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
        return new Response('Network offline and asset not cached.', {
          status: 503,
          statusText: 'Service Unavailable'
        });
      });
    })
  );
});
