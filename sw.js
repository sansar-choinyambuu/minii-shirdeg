/* Keeps a copy of the game on the device, so that it also starts without internet. New versions are fetched first. */
const CACHE = 'shirdeg-d0685a6a';
const FILES = ['./', 'index.html', 'art.js?v=cb5ce6ff', 'art-days.js?v=4e4c2af7', 'art-more.js?v=bbf328f3', 'words.js?v=88ac1708', 'voice.js?v=6f835da6', 'game.js?v=cc16a544', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'fonts/rubik-cyrillic-ext.woff2', 'fonts/rubik-cyrillic.woff2', 'fonts/rubik-latin.woff2'];
self.addEventListener('install', ev => ev.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', ev => ev.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('shirdeg-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', ev => {
  if (ev.request.method !== 'GET' || new URL(ev.request.url).origin !== location.origin) return;
  ev.respondWith(fetch(ev.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(ev.request, copy)); }
    return r;
  }).catch(() => caches.match(ev.request).then(r => r || caches.match(ev.request, { ignoreSearch: true })).then(r => r || caches.match('./'))));
});
