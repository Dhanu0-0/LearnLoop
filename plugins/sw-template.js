// Caches the application shell only. Course content lives in IndexedDB.
const VERSION = '__VERSION__';
const CACHE = `learnloop-shell-${VERSION}`;
const PRECACHE = __PRECACHE__;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE.map((url) => new Request(url, { cache: 'reload' })))),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('learnloop-shell-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  // Never cache: AI calls, lesson bodies, the connectivity probe.
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/content/courses/') || url.searchParams.has('ping')) return;

  if (url.pathname === '/content/catalog.json') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            event.waitUntil(caches.open(CACHE).then((cache) => cache.put(url.pathname, copy)));
          }
          return response;
        })
        .catch(() => caches.match(url.pathname, { cacheName: CACHE })),
    );
    return;
  }

  const key = request.mode === 'navigate' ? '/index.html' : url.pathname;
  event.respondWith(caches.match(key, { cacheName: CACHE, ignoreVary: true }).then((hit) => hit || fetch(request)));
});
