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

/* --- Herinneringen: het Google-script stuurt op het juiste moment een leeg seintje; hier halen we de tekst op en tonen we de melding.
   Wat dit toestel ervoor nodig heeft (het adres van het script) staat in de opslag van de app: kv, sleutel "melding". --- */
const kv = (mode, fn) => new Promise((ja, nee) => {
  const r = indexedDB.open('journal-app', 1);
  r.onupgradeneeded = () => { ['kv', 'pages', 'pdfs'].forEach(s => r.result.createObjectStore(s)); };
  r.onerror = () => nee(r.error);
  r.onsuccess = () => { const db = r.result, tx = db.transaction('kv', mode), q = fn(tx.objectStore('kv')); tx.oncomplete = () => { db.close(); ja(q.result); }; tx.onabort = tx.onerror = () => { db.close(); nee(tx.error); }; };
});
const meldVraag = (c, wat, body) => fetch(c.url + (c.url.includes('?') ? '&' : '?') + 'melding=' + wat + '&t=' + Date.now(), { ...(body ? { method: 'POST', body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(20000) }).then(r => r.json());
const toonMelding = (titel, o) => self.registration.showNotification(titel, { icon: 'app-192.png', badge: 'melding.png', lang: 'nl', ...o });
let meldBeurt = Promise.resolve();   // twee seintjes kort na elkaar: om beurten, anders komt dezelfde melding twee keer
self.addEventListener('push', e => { meldBeurt = meldBeurt.then(haalMeldingen, haalMeldingen); e.waitUntil(meldBeurt); });
async function haalMeldingen() {
  let c = null, n = 0;
  try {
    c = await kv('readonly', s => s.get('melding'));
    if (c) {
      const al = (await kv('readonly', s => s.get('melding-al'))) || [];
      let d; try { d = await meldVraag(c, 'nu'); } catch { d = await meldVraag(c, 'nu'); }   // één keer opnieuw, bv. net wakker
      for (const x of d.items || []) {
        const sleutel = x.id + '|' + x.nu;
        if (x.nu < c.sinds || al.includes(sleutel) || (x.voor && x.voor !== c.id)) continue;
        const proef = !!x.voor, dicht = x.p ? c.slot : x.a ? c.slotA : false;   // staat het boek op slot, dan verklapt de melding niets
        await toonMelding(dicht ? 'Herinnering' : x.t || 'Herinnering', {
          tag: x.id, renotify: true, timestamp: x.nu, body: dicht ? 'Open je journal om ze te lezen.' : proef ? '' : x.a ? 'Uit je agenda' : 'Uit je fieldnotes', data: x,
          actions: proef ? [] : [...(x.p ? [{ action: 'klaar', title: 'Klaar' }] : []), { action: 'later', title: 'Over 1 uur' }] });
        al.push(sleutel); n++;
      }
      if (n) await kv('readwrite', s => s.put(al.slice(-60), 'melding-al'));
    }
  } catch (x) { console.warn('melding', x); }
  if (!n) await toonMelding('Herinnering', { tag: 'algemeen', body: 'Open je journal om ze te lezen.', data: {} });   // de browser eist bij elk seintje een melding
}
self.addEventListener('notificationclick', e => {
  const x = e.notification.data || {}; e.notification.close();
  e.waitUntil((async () => {
    if (e.action) {
      try {
        const c = await kv('readonly', s => s.get('melding')), d = await meldVraag(c, e.action, { id: x.id, v: x.v, p: x.p });
        if (!d.ok) throw new Error('niet gevonden');
        for (const w of await self.clients.matchAll({ type: 'window' })) w.postMessage({ soort: 'melding-bij' });
      } catch { await toonMelding(x.t || 'Herinnering', { tag: x.id, body: 'Dat lukte niet. Tik om ze in je journal te openen.', data: x }); }
      return;
    }
    const thuis = new URL('./', self.registration.scope).href, w = (await self.clients.matchAll({ type: 'window' })).find(w => w.url.split(/[?#]/)[0] === thuis);
    if (w) { w.postMessage({ soort: 'melding', p: x.p, a: x.a }); return w.focus(); }
    return self.clients.openWindow('./?open=melding' + (x.p ? '&p=' + encodeURIComponent(x.p) : '') + (x.a ? '&a=' + encodeURIComponent(x.a) : ''));
  })());
});
