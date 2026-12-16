// Keeps the whole app on the device so it opens with no internet.
// Online: always fetch fresh files (so updates show at once) and refresh the saved copy.
// Offline: use the saved copy.
const CACHE = 'kiip4quiz-v8';
const FILES = ['./', 'index.html', 'mock.js', 'read.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const nav = e.request.mode === 'navigate';
  const key = nav ? 'index.html' : e.request;
  e.respondWith(fetch(e.request.url, {cache: 'no-cache', credentials: 'same-origin'}).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
    return res;
  }).catch(() => caches.match(key, {ignoreSearch: true})));
});
