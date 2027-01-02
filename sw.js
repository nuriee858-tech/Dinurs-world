// Keeps a copy of the app so it opens without internet.
// Online: always gets the newest files. Offline: uses the copy.
const CACHE = 'dinur-v24';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'ai.js', 'call.js', 'ai.css', 'diary.js', 'diary-ui.js', 'diary-book.js', 'diary-book.css', 'diary-ui.css', 'diary.css', 'kpop.js', 'kpop.css', 'extra.js', 'khub.js', 'khub.css', 'extra.css', 'dinur.png', 'play.js', 'ludo.js', 'hub.js', 'hub.css', 'ludo.css', 'play.css', 'closet.js', 'closet.css', 'look-star.webp', 'look-plaid.webp', 'look-rebel.webp', 'look-sporty.webp', 'look-cherry.webp', 'look-stripes.webp', 'look-beret.webp', 'look-cosy.webp', 'manifest.json', 'icon-192.png', 'icon-512.png'];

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
