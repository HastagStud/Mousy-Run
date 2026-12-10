// Mousy Run PWA service worker (Jack 2026-12-08).
// Caches the game so the installed app works offline. Cache-first:
// serve from cache when present, refresh from the network in the
// background. Bump CACHE when the game files change so the old
// cache is cleared on the next visit.
const CACHE = 'mousy-run-v1';
const ASSETS = [
  'mouse-game-home-play.html',
  'play.html',
  'index.html',
  'manifest.json',
  'IMG_0036.png',
  'privacy.html',
  'contact.html'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((cached) => {
      const network = fetch(e.request).then((res) => {
        if (res && res.ok && new URL(e.request.url).origin === self.location.origin) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
