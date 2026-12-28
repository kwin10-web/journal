// Journal webapp: opent meteen vanaf je toestel en werkt ook zonder internet.
// De app zelf: eerst de bewaarde versie, op de achtergrond de nieuwste ophalen. Is die anders, dan krijgt de pagina een seintje.
// De PDF-lezer (pdf.js van cdn.jsdelivr.net): één keer ophalen en bewaren, die verandert niet.
const C = 'journal-app-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

async function ververs(key, oud, clientId) {
  const r = await fetch(key, { cache: 'no-cache' });   // onveranderd: de server antwoordt met bijna niets
  if (!r.ok || r.redirected) return r;
  const kopie = r.clone(), c = await caches.open(C);
  let anders = false;
  if (oud) {
    const a = oud.headers.get('etag'), b = r.headers.get('etag');
    anders = a && b ? a.replace(/^W\//, '') !== b.replace(/^W\//, '') : (await oud.clone().text()) !== (await r.clone().text());
  }
  if (!oud || anders) await c.put(key, kopie);
  if (anders) { const p = clientId && await self.clients.get(clientId); if (p) p.postMessage({ soort: 'nieuw' }); }
  return r;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    if (req.mode === 'navigate') {
      if (/\/muziek\/$/.test(u.pathname)) return;   // Muziek is een eigen pagina in een frame: YouTube wil een echt adres zien
      const key = new URL('./', self.registration.scope).href;
      e.respondWith((async () => {
        const oud = await caches.match(key);
        const net = ververs(key, oud && oud.clone(), e.resultingClientId);
        if (oud) { e.waitUntil(net.catch(() => {})); return oud; }
        return net;
      })());
      return;
    }
    if (u.searchParams.has('u')) return;   // controle op updates: altijd rechtstreeks
    const key = u.origin + u.pathname;
    if (/\/kaft\/[\w-]+\.webp$/.test(u.pathname)) {   // de kaften veranderen niet: eerst van je toestel, zodat de plank meteen klaar is
      e.respondWith(caches.match(key).then(r => r || fetch(req).then(n => {
        if (n.ok) { const c = n.clone(); caches.open(C).then(x => x.put(key, c)); }
        return n;
      })));
      return;
    }
    e.respondWith(fetch(req).then(r => {
      if (r.ok) { const c = r.clone(); caches.open(C).then(x => x.put(key, c)); }
      return r;
    }).catch(() => caches.match(key).then(r => r || Response.error())));
    return;
  }
  if (u.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(n => {
      if (n.ok) { const c = n.clone(); caches.open(C).then(x => x.put(req, c)); }
      return n;
    })));
  }
});
