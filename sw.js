const VER = 'rt-v2';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'data.js', 'logic.js', 'store.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', (e) => { e.waitUntil(caches.open(VER).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER && k !== 'rt-img').map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.hostname === 'cdn.jsdelivr.net') { // exercise images: cache first
    e.respondWith(caches.open('rt-img').then(async c => (await c.match(e.request)) ||
      fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; })));
    return;
  }
  if (url.origin !== location.origin) return;
  // app shell: network first so updates land, cache fallback for offline
  e.respondWith(fetch(e.request).then(r => { const cl = r.clone(); caches.open(VER).then(c => c.put(e.request, cl)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
