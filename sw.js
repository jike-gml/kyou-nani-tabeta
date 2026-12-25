const CACHE = 'foodlog-v86';
const ASSETS = [
  './',
  './index.html',
  './backup.js?v=1',
  './christmas.js?v=2',
  './christmas-tree.webp',
  './oshogatsu.css?v=1',
  './oshogatsu.js?v=1',
  './oshogatsu_A_shukuhana.gif',
  './oshogatsu_B_mochifua.gif',
  './enhancements.js?v=9',
  './themes.css?v=27',
  './meal-illustrations-v1.jpg',
  './meal-art-flat.webp',
  './meal-art-color-pict.webp',
  './meal-art-photo.webp',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key.startsWith('foodlog-') && key !== CACHE)
        .map((key) => caches.delete(key))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request).then((response) => {
      const copy = response.clone();
      caches.open(CACHE).then((cache) => cache.put(event.request, copy));
      return response;
    }))
  );
});