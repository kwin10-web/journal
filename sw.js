// Journal webapp: werkt ook zonder internet.
// De app zelf: altijd eerst van het net (zo heb je meteen de nieuwste versie), zonder internet de laatst bewaarde.
// De PDF-lezer (pdf.js van cdn.jsdelivr.net): één keer ophalen en bewaren, die verandert niet.
const C = 'journal-app-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    const key = req.mode === 'navigate' ? new URL('./', self.registration.scope).href : u.origin + u.pathname;
    e.respondWith(fetch(req).then(r => {
      if (r.ok) { const c = r.clone(); caches.open(C).then(x => x.put(key, c)); }
      return r;
    }).catch(() => caches.match(key).then(r => r || caches.match(new URL('./', self.registration.scope).href))));
    return;
  }
  if (u.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(n => {
      if (n.ok) { const c = n.clone(); caches.open(C).then(x => x.put(req, c)); }
      return n;
    })));
  }
});
