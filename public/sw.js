/* Service worker: cho phép cài app lên màn hình chính và mở được giao diện khi mạng chập chờn.
   Luôn lấy bản mới từ mạng trước (để cập nhật ngay), chỉ dùng bản lưu khi mất mạng.
   Không bao giờ lưu /api/ và /auth/ (dữ liệu cá nhân, đăng nhập). */
const CACHE = 'mysec-v4';
const SHELL = ['/', '/index.html', '/app.js', '/app.css', '/runtime.js', '/bantin.js', '/sport.js', '/office.js', '/office.css', '/office3d.js', '/office3d-hq.js', '/office3d-world.js', '/office3d-models.js', '/office3d.css', '/three-0.160.0.min.js', '/canh/2d.webp', '/canh/3d.webp', '/pwa.css', '/manifest.webmanifest', '/icon-192.png', '/apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(SHELL.map((u) => c.add(u)))).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/auth/') || url.pathname === '/healthz') return;
  e.respondWith((async () => {
    try {
      const res = await fetch(req);
      if (res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req.mode === 'navigate' ? '/' : req, copy)).catch(() => {});
      }
      return res;
    } catch (err) {
      const hit = await caches.match(req.mode === 'navigate' ? '/' : req);
      if (hit) return hit;
      throw err;
    }
  })());
});
