const CACHE = 'ir-wellness-v1';

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(['./']))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    Promise.all([
      caches.keys().then(keys =>
        Promise.all(
          keys
            .filter(key => key !== CACHE)
            .map(key => caches.delete(key))
        )
      ),
      self.clients.claim()
    ])
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        const responseToCache = response.clone();

        event.waitUntil(
          caches.open(CACHE)
            .then(cache => cache.put(event.request, responseToCache))
            .catch(() => {
              // Caching is best-effort; the network response remains usable.
            })
        );

        return response;
      })
      .catch(() =>
        caches.match(event.request).catch(() => Response.error())
      )
  );
});
