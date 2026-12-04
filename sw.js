const CACHE_NAME = 'smart-kidz-v2';
const ASSETS = [
  '/Game-smart-kidz-world/',
  '/Game-smart-kidz-world/index.html',
  '/Game-smart-kidz-world/manifest.json',
  '/Game-smart-kidz-world/icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((res) => res || fetch(e.request))
  );
});
