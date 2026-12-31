// Keeps a copy of the app so it opens without internet.
// Online: always gets the newest files. Offline: uses the copy.
const CACHE = 'dinur-v6';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'diary.js', 'diary.css', 'kpop.js', 'kpop.css', 'dinur.png', 'manifest.json', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(e.request).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
      }
      return response;
    }).catch(() => caches.match(e.request))
  );
});
