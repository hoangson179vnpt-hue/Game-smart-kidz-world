// Tăng số phiên bản khi muốn ép máy người chơi tải lại toàn bộ file mới
const CACHE_NAME = 'smart-kidz-v11';
const assetsToCache = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(assetsToCache))
      .then(() => self.skipWaiting())
  );
});

// Xóa bộ nhớ của các phiên bản cũ
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Chỉ xử lý file cùng trang. Giọng đọc Google và font Google đi thẳng ra mạng.
// File cùng trang: dùng bản đã lưu cho nhanh và chạy offline, đồng thời tải bản mới ngầm cho lần mở sau.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;

  const isPage = req.mode === 'navigate' || req.destination === 'document' || /\.(html|json|js)$/.test(new URL(req.url).pathname);
  // Trang và mã game: luôn thử tải bản mới nhất trước, mất mạng mới dùng bản đã lưu
  if (isPage) {
    event.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then((res) => { if (res && res.ok) { const c = res.clone(); caches.open(CACHE_NAME).then((cache) => cache.put(req, c)); } return res; })
        .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
    );
    return;
  }
  // Hình ảnh: dùng bản đã lưu cho nhanh
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(req);
      const network = fetch(req)
        .then((res) => { if (res && res.ok) cache.put(req, res.clone()); return res; })
        .catch(() => null);
      return cached || (await network) || Response.error();
    })
  );
});
