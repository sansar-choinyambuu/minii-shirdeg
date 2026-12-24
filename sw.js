/* Keeps a copy of the game on the device, so that it also starts without internet. New versions are fetched first. */
const CACHE = 'shirdeg-1';
const FILES = ['./', 'index.html', 'art.js', 'art-days.js', 'words.js', 'voice.js', 'game.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'fonts/rubik-cyrillic-ext.woff2', 'fonts/rubik-cyrillic.woff2', 'fonts/rubik-latin.woff2'];
self.addEventListener('install', ev => ev.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', ev => ev.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', ev => {
  if (ev.request.method !== 'GET' || new URL(ev.request.url).origin !== location.origin) return;
  ev.respondWith(fetch(ev.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(ev.request, copy)); }
    return r;
  }).catch(() => caches.match(ev.request, { ignoreSearch: true }).then(r => r || caches.match('./'))));
});
