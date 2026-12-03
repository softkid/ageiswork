// Service worker: installable app + offline fallback for the app shell (docs/PRD-v3.md F2).
// Network-first for everything it handles, so a new deploy is never served stale;
// the cache is only used when the network is unavailable. API traffic and public share pages (/share/…) are never cached.
// The app lives under /app/; the marketing site (/) is never intercepted. The worker stays at /sw.js (scope /)
// so push subscriptions made before the move keep working.
const CACHE = 'aw-shell-v5';
const APP = '/app/';
const SHELL = [APP, '/style.css', '/loader.css', '/v4.css', '/brand/mark-orange.webp', '/brand/mark-blue.webp', '/brand/mark-gray.webp', '/brand/wordmark.webp', '/theme-boot.js', '/app.js', '/favicon.svg', '/manifest.webmanifest', '/icons/icon-192.png'];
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
  if (isPage ? !url.pathname.startsWith(APP) : !SHELL.includes(url.pathname)) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok && (isPage || SHELL.includes(url.pathname))) {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(isPage ? APP : request, copy));
      }
      return response;
    } catch (error) {
      const cached = await caches.match(isPage ? APP : request);
      if (cached) return cached;
      throw error;
    }
  })());
});

// ── Web push (docs/PRD-v3.md F21) ──
const FALLBACK_TITLE = /^ko\b/i.test(self.navigator?.language || '') ? '새 알림' : 'New notification';
// Payload: { title, body, url, tag, kind } (encrypted by the Worker, decrypted by the browser).
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: FALLBACK_TITLE, body: event.data ? event.data.text() : '' };
  }
  event.waitUntil(self.registration.showNotification(data.title || FALLBACK_TITLE, {
    body: data.body || '',
    tag: data.tag || undefined,
    data: { url: data.url || APP },
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png'
  }));
});

// Tapping a notification focuses an open app window (and moves it to the screen) or opens one.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || APP, self.location.origin);
  if (target.origin !== self.location.origin) return;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const open = windows.find((w) => { const u = new URL(w.url); return u.origin === self.location.origin && u.pathname.startsWith(APP); });
    if (open) {
      open.postMessage({ type: 'navigate', hash: target.hash });
      return open.focus();
    }
    return self.clients.openWindow(target.href);
  })());
});
