// Journal webapp: opent meteen vanaf je toestel en werkt ook zonder internet.
// De app zelf: eerst de bewaarde versie, op de achtergrond de nieuwste ophalen. Is die anders, dan krijgt de pagina een seintje.
// De schermen (mail/, gazet/, reis/, post/, wallet/, kunst/) hebben ?v=versie in hun adres: eens bewaard komen ze altijd van je toestel, zonder op het net te wachten. Dus: elke wijziging = APP_VERSION ophogen.
// Kaften en lib/ (de PDF-lezer) veranderen nooit onder dezelfde naam. Letters, tekeningen en lijsten: van je toestel, op de achtergrond nakijken.
const C = 'journal-app-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(C);
  for (const r of await c.keys()) if (new URL(r.url).hostname === 'cdn.jsdelivr.net') await c.delete(r);   // de PDF-lezer staat nu in lib/
  await self.clients.claim();
})()));
// bewaren, en de vorige versie van hetzelfde bestand opruimen
async function leg(key, r) {
  const c = await caches.open(C), pad = u => u.split('?')[0];
  await c.put(key, r);
  for (const k of await c.keys(key, { ignoreSearch: true })) if (k.url !== key && pad(k.url) === pad(key)) await c.delete(k);
}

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

// Delen vanuit een andere app (manifest, share_target). Een pdf, foto of Wallet-bestand: even klaarleggen en de Wallet openen (walletApi.gedeeld haalt ze op en ruimt ze op).
// Tekst of een link: zoals vroeger in het adres, dan gaat het naar je fieldnotes
async function gedeeld(req) {
  const thuis = new URL('./', self.registration.scope);
  try {
    const d = await req.formData(), F = d.getAll('bestand').filter(f => f && f.size);
    if (F.length) {
      await caches.delete('wallet-deel'); const c = await caches.open('wallet-deel');
      for (const [i, f] of F.entries()) await c.put(new URL('wallet-deel/' + i, thuis).href, new Response(f, { headers: { 'content-type': f.type || 'application/octet-stream', 'x-naam': encodeURIComponent(f.name || 'ticket') } }));
      thuis.search = '?open=wallet&deel=1';
    } else for (const k of ['title', 'text', 'url']) if (d.get(k)) thuis.searchParams.set(k, d.get(k));
  } catch (x) { console.warn('delen', x); thuis.search = '?open=wallet'; }
  return Response.redirect(thuis.href, 303);
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method === 'POST' && req.mode === 'navigate' && new URL(req.url).searchParams.has('delen')) { e.respondWith(gedeeld(req)); return; }
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    if (req.mode === 'navigate') {
      if (/\/reis\/mee\.html$/.test(u.pathname)) return;   // meekijken met een reis: een eigen pagina, buiten de app om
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
    if (/\/reis\/mee\.html$/.test(req.referrer.split(/[?#]/)[0])) return;   // ook de bestanden van die pagina: ze mogen de bewaarde schermen van de app niet verdringen
    if (u.searchParams.has('u')) return;   // controle op updates: altijd rechtstreeks
    const v = u.searchParams.get('v'), key = u.origin + u.pathname + (v ? '?v=' + v : '');
    const vast = v || /\/(kaft\/[\w-]+\.webp|lib\/[\w.-]+\.(js|wasm))$/.test(u.pathname), traag = /\.(woff2|webp|png|svg|txt)$/.test(u.pathname);
    e.respondWith((async () => {
      const oud = vast || traag ? await caches.match(key) : null;
      if (oud && vast) return oud;
      const net = fetch(req).then(r => { if (r.status === 200) e.waitUntil(leg(key, r.clone()).catch(() => {})); return r; });
      if (oud) { e.waitUntil(net.catch(() => {})); return oud; }
      return net.catch(() => caches.match(key, { ignoreSearch: true }).then(r => r || Response.error()));   // zonder internet: desnoods de vorige versie
    })());
  }
});

/* --- Vooraf binnenhalen terwijl de app dicht is (Chrome, app op je beginscherm): de krant van vandaag en je agenda.
   De browser kiest zelf wanneer, hoogstens enkele keren per dag. Wat nodig is, zet de app klaar in kv 'vooraf' ({ url }). --- */
const tw = n => String(n).padStart(2, '0'), dagStr = d => d.getFullYear() + '-' + tw(d.getMonth() + 1) + '-' + tw(d.getDate());
self.addEventListener('periodicsync', e => { if (e.tag === 'vooraf') e.waitUntil(vooraf()); });
async function vooraf() {
  const c = await kv('readonly', s => s.get('vooraf')); if (!c || !c.url) return;
  const vraag = q => fetch(c.url + (c.url.includes('?') ? '&' : '?') + q + '&t=' + Date.now(), { signal: AbortSignal.timeout(30000) }).then(r => r.json());
  await Promise.allSettled([haalKrant(vraag), haalAgenda(vraag)]);
}
async function haalKrant(vraag) {
  const nu = new Date(), dag = dagStr(nu); if (!nu.getDay()) return;   // op zondag komt er geen krant
  const [eds, al] = await Promise.all(['gazet', 'gazet-nieuw'].map(k => kv('readonly', s => s.get(k)))); if ((eds && eds[dag]) || (al && al.dag === dag)) return;
  const d = await vraag('log=gazet' + dag.replace(/\D/g, '').replace(/\d/g, x => 'abcdefghij'[x])), it = d && Array.isArray(d.items) && d.items.find(x => x.id === dag);
  if (it && it.ed && await kv('readonly', s => s.get('vooraf'))) await kv('readwrite', s => s.put({ dag, ed: it.ed }, 'gazet-nieuw'));   // de app kijkt ze na (gzGoed)
}
async function haalAgenda(vraag) {
  if ((await self.clients.matchAll({ type: 'window' })).length) return;   // staat de app open, dan houdt die de agenda zelf bij
  const cals = ((await kv('readonly', s => s.get('ag:cals'))) || []).filter(c => !c.hidden).map(c => c.id).join(','); if (!cals) return;
  // zelfde stuk als agVenster in index.html
  const n = new Date(), dag = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k), een = new Date(n.getFullYear(), n.getMonth(), 1), ma = dag(een, -((een.getDay() + 6) % 7)), week = dag(n, -7);
  const van = dagStr(ma < week ? ma : week), tot = dagStr(dag(n, 42)), t = Date.now(), d = await vraag(`agenda=events&van=${van}&tot=${tot}&cals=${encodeURIComponent(cals)}`);
  if (!d || d.error || !Array.isArray(d.events) || (await self.clients.matchAll({ type: 'window' })).length || !await kv('readonly', s => s.get('vooraf'))) return;
  await kv('readwrite', s => s.put({ t, events: d.events }, `ag:${van}|${tot}`));
}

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
self.addEventListener('push', e => { meldBeurt = meldBeurt.then(haalMeldingen, haalMeldingen); e.waitUntil(meldBeurt.then(vooraf, vooraf).catch(() => {})); });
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
