// Service worker: installable app + offline fallback for the app shell (docs/PRD-v3.md F2).
// Network-first for everything it handles, so a new deploy is never served stale;
// the cache is only used when the network is unavailable. API traffic and public share pages (/share/…) are never cached.
const CACHE = 'aw-shell-v1';
const SHELL = ['/', '/style.css', '/theme-boot.js', '/app.js', '/favicon.svg', '/manifest.webmanifest', '/icons/icon-192.png'];
const BYPASS = /^\/(auth|rest|storage|share)\/|^\/healthz$|^\/changelog\.json$|^\/sw\.js$/;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || BYPASS.test(url.pathname)) return;
  const isPage = request.mode === 'navigate';
  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok && (isPage || SHELL.includes(url.pathname))) {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(isPage ? '/' : request, copy));
      }
      return response;
    } catch (error) {
      const cached = await caches.match(isPage ? '/' : request);
      if (cached) return cached;
      throw error;
    }
  })());
});
