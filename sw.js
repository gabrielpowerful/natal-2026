// network-first, cache fallback: the game opens offline after the first visit
const C = 'natal-cache-v2';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./']))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const cached = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'));
  e.respondWith(fetch(e.request, { cache: 'no-store' }).then(r => {
    if (!r.ok) return cached().then(c => c || r);          // never replace a good copy with an error page
    const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r;
  }).catch(cached));
});
