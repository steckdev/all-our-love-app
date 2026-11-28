// All Our Love PWA Service Worker — Network-First for fresh updates + Offline Cache Fallback
const CACHE_NAME = 'all-our-love-cache-v3';

const CORE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/assets/app-icon.png',
  '/assets/hero-hearth.png',
  '/assets/wax-seal-crest.png',
  '/assets/keepsake-book.png',
  '/assets/gift-exchange-phones.png',
  '/assets/writing-desk.png',
  '/assets/chapter-sparks.png',
  '/assets/chapter-dating.png',
  '/assets/chapter-anchor.png',
  '/assets/chapter-forever.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(CORE_ASSETS).catch(() => {});
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => (key !== CACHE_NAME ? caches.delete(key) : Promise.resolve()))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== 'GET' || !url.protocol.startsWith('http')) {
    return;
  }

  // Network-First for HTML, JS, and CSS so new deployments appear immediately
  event.respondWith(
    fetch(request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return networkResponse;
      })
      .catch(() => caches.match(request).then((cached) => cached || caches.match('/index.html')))
  );
});
