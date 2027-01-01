// Jai Sri Ram KP Astrology — offline service worker
// Bump VERSION on every release so phones and PCs pick up the new software.
const VERSION = 'suite-2027-01-01-lock2';
const CORE = ['./', './index.html', './manifest.webmanifest',
  './kp/', './muhurtha/', './ashtakvarga/', './vivaha/',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // place search must be live; never cache it
  if (url.hostname.includes('nominatim')) return;
  // the app page: try the network first (to get updates), fall back to the cached copy when offline
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(VERSION).then(c => c.put(req, cp)); return r; })
      .catch(() => caches.match(req, {ignoreSearch: true}).then(h => h || caches.match(new URL('index.html', req.url).href)).then(h => h || caches.match('./index.html'))));
    return;
  }
  // everything else (icons, Telugu font): cache first, then network and keep a copy
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok || r.type === 'opaque') { const cp = r.clone(); caches.open(VERSION).then(c => c.put(req, cp)); }
    return r;
  })));
});
