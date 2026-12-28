/* Muziek: je YouTube Music als platenspeler of als cassettespeler.
   Regels van YouTube waar dit scherm rekening mee houdt: de speler is altijd te zien, minstens 200 bij 200, en er ligt nooit iets over. */
{
const K = KwintenOS, app = document.getElementById('app');
const YTM = MuziekYT('715663813866-t1ef7n3mmps21136r5dmigfd8i1k1uko.apps.googleusercontent.com');
const el = (t, k, tekst) => { const e = document.createElement(t); if (k) e.className = k; if (tekst != null) e.textContent = tekst; return e; };
const IC = { uit: 'M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4', plaat: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z', cassette: 'M5 5.5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2zM8.5 9.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM15.5 9.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM8 18.5l1-2.5h6l1 2.5', terug: 'M15 5l-7 7 7 7', neer: 'M5 9l7 7 7-7', zoek: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l4.5 4.5', speel: 'M8 5.2v13.6L19 12z', pauze: 'M8.5 5.5v13M15.5 5.5v13', vor: 'M18 6v12L9 12zM6 6v12', vol: 'M6 6v12l9-6zM18 6v12', door: 'M3 7h3.5c5 0 6 10 11 10H21M18 14l3 3-3 3M3 17h3.5c1.7 0 2.9-1.1 3.9-2.6M13.4 9.6C14.5 8.1 15.7 7 17.5 7H21M18 4l3 3-3 3', her: 'M17 3l3 3-3 3M20 6H8a4 4 0 0 0-4 4v1M7 21l-3-3 3-3M4 18h12a4 4 0 0 0 4-4v-1', hart: 'M12 20C5 15.5 3.5 12 3.5 9A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8.5 2c0 3-1.5 6.5-8.5 11z', meer: 'M5 12h.01M12 12h.01M19 12h.01', kruis: 'M6 6l12 12M18 6L6 18' };
const icoon = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); if (n === 'hart') s.classList.add('hart'); if (n === 'speel') s.style.fill = 'currentColor'; if (n === 'pauze' || n === 'meer') s.style.strokeWidth = 3.4; p.setAttribute('d', IC[n]); s.append(p); return s; };
const knop = (ic, naam, fn, k = 'stil rond') => { const b = el('button', 'k-knop ' + k); if (ic) b.append(icoon(ic)); if (/rond/.test(k)) b.setAttribute('aria-label', naam); else b.append(naam); b.onclick = e => { e.stopPropagation(); fn(b); }; return b; };
const plaatje = u => { const i = el('img'); i.alt = ''; i.draggable = false; i.loading = 'lazy'; i.decoding = 'async'; if (/^https:\/\//.test(u)) i.src = u; return i; };
const mmss = s => { const u = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, r = String(Math.floor(s % 60)).padStart(2, '0'); return u ? `${u}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`; };
const muziekLink = (n, lijst) => 'https://music.youtube.com/watch?' + new URLSearchParams({ v: n.id, ...(lijst && { list: lijst }) });
const naarYTM = url => open(url, '_blank', 'noopener');   // op gsm opent dat de app van YouTube Music, die ook met het scherm uit speelt
const nummerWoord = n => n === 1 ? '1 nummer' : n + ' nummers';

const st = { tab: 0, lijst: null, zoek: null, nu: null, rij: [], i: 0, t: 0, loopt: false, groot: true, door: false, her: false, uit: '', lijstId: '', vorm: 'plaat' };
try { if (localStorage.getItem('muziek-vorm') === 'cassette') st.vorm = 'cassette'; } catch {}
const bib = { lijsten: null, graag: null, graagIds: new Set(), yt: null };   // yt: { q, r } van de laatste zoekopdracht
let pc = true, hoofd, bieb, S, schuif, raf = 0, speler = null;

/* de YouTube-speler: één keer gemaakt en daarna nooit verplaatst in de pagina, anders herlaadt hij */
function maakSpeler() {
  return speler || (speler = new Promise((ja, nee) => {
    window.onYouTubeIframeAPIReady = () => {
      const p = new YT.Player(S.beeld.firstChild, {
        width: '100%', height: '100%', playerVars: { playsinline: 1, rel: 0, origin: location.origin },
        events: { onReady: () => ja(p), onStateChange: e => staat(e.data), onError: e => mislukt(e.data), onAutoplayBlocked: () => { st.loopt = false; stand(); } },
      });
    };
    const s = el('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { speler = null; s.remove(); nee(new Error('de speler van YouTube laadt niet')); }; document.head.append(s);
  }));
}
let P = null;
function staat(x) {   // 0 gedaan, 1 speelt, 2 pauze, 3 laadt
  if (x === 0) { if (st.her) { P.seekTo(0, true); P.playVideo(); } else stap(1, true); return; }
  if (x === 1) { misOpRij = 0; const d = P.getDuration(); if (d && Math.abs(d - st.nu.d) > 2) { st.nu.d = Math.round(d); maakSchuif(); } }
  if (x === 1 || x === 2) { st.loopt = x === 1; stand(); loop(); }
}
let misOpRij = 0;
function mislukt(code) {
  const n = st.nu; if (!n) return; st.loopt = false; stand();
  if (code === 153) { meld('YouTube herkent deze pagina niet (fout 153)'); return; }
  if ([100, 101, 150].includes(code)) n.dicht = true;
  meld(`"${kort(n.t)}" wil hier niet spelen`, 'Openen', () => naarYTM(muziekLink(n)));
  if (++misOpRij < 5 && st.rij.some(x => !x.dicht)) stap(1); else vulBieb(true);
}
const kort = t => t.length > 32 ? t.slice(0, 30).trimEnd() + '…' : t;

async function laad() {
  const n = st.nu; st.t = 0; st.loopt = true; vulSpeler(); toon();
  try { P = await maakSpeler(); if (st.nu === n) { P.loadVideoById(n.id); loop(); } } catch (e) { st.loopt = false; stand(); meld('Lukt niet: ' + e.message); }
}
function speel(rij, i, uit, lijstId = '') {
  if (rij[i].dicht) { const n = rij[i]; meld(`"${kort(n.t)}" speelt enkel in YouTube Music`, 'Openen', () => naarYTM(muziekLink(n))); return; }
  misOpRij = 0; st.rij = rij; st.i = i; st.nu = rij[i]; st.uit = uit; st.lijstId = lijstId; st.groot = true; laad();
}
const schud = r => { const u = [...r]; for (let i = u.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [u[i], u[j]] = [u[j], u[i]]; } return u; };
function stap(d, vanzelf) {
  if (!st.nu) return;
  if (d < 0 && st.t > 4) { spoel(0, true); return; }
  const n = st.rij.length; let i = st.i;
  for (let k = 0; k < n; k++) { i += d; if (vanzelf && i >= n) { st.loopt = false; stand(); return; } i = (i + n) % n; if (!st.rij[i].dicht) break; }   // aan het einde van de lijst stopt de muziek
  st.i = i; st.nu = st.rij[i]; laad();
}
function wissel(aan = !st.loopt) { if (!P || !st.nu) return; aan ? P.playVideo() : P.pauseVideo(); }
function spoel(t, los) { st.t = Math.max(0, Math.min(st.nu.d - 1, t)); if (P) P.seekTo(st.t, los); sec = -1; draai(); }

/* de plaat draait mee met de tijd van YouTube; tussen twee metingen tellen we zelf verder */
const rustig = matchMedia('(prefers-reduced-motion: reduce)');
let sec = -1, sleept = false, vorige = 0, meting = 0;
function loop() {
  cancelAnimationFrame(raf); if (!st.loopt || !P) return; vorige = performance.now(); meting = 0;
  const f = nu => {
    if (!st.loopt || sleept) return;
    if (nu - meting > 500) { meting = nu; if (P.getPlayerState() === 1) { const t = P.getCurrentTime() || 0; if (Math.abs(t - st.t) > .3) st.t = t; } }
    else if (P.getPlayerState() === 1) st.t = Math.min(st.nu.d, st.t + (nu - vorige) / 1000);
    vorige = nu; draai(); raf = requestAnimationFrame(f);
  }; raf = requestAnimationFrame(f);
}
function draai() {
  const deel = Math.min(1, st.t / (st.nu.d || 1));
  if (S.cas) {   // de band loopt van de linkse naar de rechtse spoel: de ene krimpt, de andere groeit
    const maat = v => Math.sqrt(144 + 340 * v); S.cas.band[0].setAttribute('r', maat(1 - deel)); S.cas.band[1].setAttribute('r', maat(deel));
    if (!rustig.matches || sleept) for (const w of S.cas.wiel) w.style.transform = `rotate(${-st.t * 70}deg)`;
  } else if (!rustig.matches || sleept) S.schijf.style.transform = `rotate(${st.t * 60}deg)`;
  const s = Math.floor(st.t); if (s !== sec) { sec = s; if (schuif && !S.tijd.querySelector('.vast')) schuif.zet(s); }
  S.arm.style.transform = `rotate(${st.loopt || sleept ? 14 + 20 * deel : 0}deg)`;
}

function bouwSpeler() {
  S = {}; const s = S.el = el('section', 'speler'); s.hidden = true; s.setAttribute('aria-label', 'Speler');
  S.kop = el('div', 'spkop'); S.kop.append(knop('neer', 'Terug naar je muziek', () => { st.groot = false; toon(); }), S.uit = el('span', 'k-klein'), el('span')); S.kop.lastChild.style.width = '44px';
  S.beeld = el('div', 'beeld'); S.beeld.append(el('div'));
  const d = el('div', 'draai'); S.plaat = el('div', 'plaat'); S.schijf = el('div'); S.schijf.style.cssText = 'position:absolute;inset:0'; 
  S.arm = icoon('kruis'); S.arm.setAttribute('class', 'arm'); S.arm.setAttribute('viewBox', '0 0 40 112'); S.arm.innerHTML = '<circle cx="30" cy="14" r="9" fill="var(--paper)" stroke="var(--mut)" stroke-width="2"/><path d="M30 14L27 78L13 98" stroke="var(--mut)" stroke-width="3.5" fill="none"/><path d="M15 95L8 105" stroke="var(--accent-vlak)" stroke-width="7"/>';
  const w = el('div', 'wat'); S.t = el('h2', 'k-titel'); S.a = el('span', 'k-klein'); const doe = el('div', 'doe'); S.hart = knop('hart', 'Graag gehoord', hartje); doe.append(S.hart, knop('uit', 'Verder in YouTube Music', () => { wissel(false); naarYTM(muziekLink(st.nu, st.lijstId)); })); w.append(S.t, S.a, doe);
  const sn = el('div', 'snel'); S.speel2 = knop('pauze', 'Pauze', () => wissel(), 'rond'); sn.append(S.speel2, knop('vol', 'Volgende', () => stap(1))); d.append(S.plaat, S.arm, w, sn);
  d.onclick = () => { if (s.classList.contains('klein')) { st.groot = true; toon(); } };
  S.tijd = el('div', 'tijd');
  const k = el('div', 'toetsen'); S.door = knop('door', 'Door elkaar', () => { st.door = !st.door; if (st.door) { const nu = st.i; st.rij = [st.nu, ...schud(st.rij.filter((x, i) => i !== nu))]; st.i = 0; vulStraks(); } stand(); }); S.speel = knop('pauze', 'Pauze', () => wissel(), 'hoofd rond'); S.her = knop('her', 'Dit nummer herhalen', () => { st.her = !st.her; stand(); });
  k.append(S.door, knop('vor', 'Vorige', () => stap(-1), 'rond'), S.speel, knop('vol', 'Volgende', () => stap(1), 'rond'), S.her);
  S.straks = el('div', 'straks rolt'); s.append(S.kop, S.beeld, d, S.tijd, k, S.straks);
  // aan de plaat draaien = spoelen: één toer is zes seconden. Over de cassette vegen ook: vier punten is één seconde
  let vorig = null; const hoek = e => { const r = S.plaat.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  S.plaat.onpointerdown = e => { if (s.classList.contains('klein')) return; vorig = S.cas ? e.clientX : hoek(e); sleept = true; S.plaat.setPointerCapture(e.pointerId); };
  S.plaat.onpointermove = e => { if (vorig == null) return; const h = S.cas ? e.clientX : hoek(e); let v = h - vorig; if (S.cas) v *= 15; else v -= 360 * Math.round(v / 360); vorig = h; st.t = Math.max(0, Math.min(st.nu.d - 1, st.t + v / 60)); draai(); };
  S.plaat.onpointerup = S.plaat.onpointercancel = () => { if (vorig == null) return; vorig = null; sleept = false; spoel(st.t, true); loop(); };
}
function maakSchuif() {
  const inp = el('input'); Object.assign(inp, { type: 'range', min: 0, max: Math.max(1, st.nu.d), step: 1 }); inp.value = Math.floor(st.t); inp.setAttribute('aria-label', 'Tijd'); S.tijd.replaceChildren(inp); schuif = K.schuif(inp, { toon: mmss });
  inp.addEventListener('input', () => { st.t = +inp.value; spoel(st.t, false); }); inp.addEventListener('change', () => spoel(+inp.value, true));
}
function vulSpeler() {
  const n = st.nu; vulVorm(); S.t.textContent = n.t; S.a.textContent = n.a; S.uit.textContent = st.uit;
  S.el.hidden = false; sec = -1; maakSchuif(); vulStraks(); stand();
}
// een cassette met de hoes op het etiket; naam = wat erop geschreven staat
let casNr = 0;
function cassette(u, naam) {
  const N = 'http://www.w3.org/2000/svg', id = 'cas' + ++casNr, m = (t, a, ...k) => { const e = document.createElementNS(N, t); for (const x in a) e.setAttribute(x, a[x]); e.append(...k); return e; };
  const s = m('svg', { viewBox: '0 0 158 100', class: 'cas', 'aria-hidden': 'true' }), y = naam ? 25 : 8, X = [54, 104], im = m('image', { x: 10, y, width: 138, height: 71 - y, preserveAspectRatio: 'xMidYMid slice', 'clip-path': `url(#${id}e)` });
  if (/^https:\/\//.test(u)) im.setAttribute('href', u);
  s.band = X.map((x, i) => m('circle', { cx: x, cy: 48, r: i ? 12 : 22, fill: '#3b2a20' }));
  s.wiel = X.map(x => { const g = m('g', { fill: '#f4efe6' }, m('circle', { cx: x, cy: 48, r: 7.5 })); for (let i = 0; i < 6; i++) g.append(m('rect', { x: x - .9, y: 41.5, width: 1.8, height: 3.6, fill: '#1d1a18', transform: `rotate(${i * 60} ${x} 48)` })); g.append(m('circle', { cx: x, cy: 48, r: 2.6, fill: '#1d1a18' })); g.style.transformOrigin = `${x}px 48px`; return g; });
  s.append(m('clipPath', { id: id + 'e' }, m('rect', { x: 10, y: 8, width: 138, height: 63, rx: 4 })), m('clipPath', { id: id + 'v' }, m('rect', { x: 35, y: 35, width: 88, height: 26, rx: 13 })),
    m('rect', { x: .5, y: .5, width: 157, height: 99, rx: 7, class: 'huis' }), m('rect', { x: 10, y: 8, width: 138, height: 63, rx: 4, fill: '#f4ead6' }), im,
    m('rect', { x: 35, y: 35, width: 88, height: 26, rx: 13, fill: '#1d1a18' }), m('g', { 'clip-path': `url(#${id}v)` }, ...s.band), ...s.wiel,
    m('path', { d: 'M33 99.5L38 79H120L125 99.5', class: 'voet' }), ...[[50, 90], [66, 87], [92, 87], [108, 90]].map(([cx, cy]) => m('circle', { cx, cy, r: 2.3, fill: '#0f0d0c' })), ...[[5.5, 6], [152.5, 6], [5.5, 94], [152.5, 94]].map(([cx, cy]) => m('circle', { cx, cy, r: 1.5, fill: '#8d857b' })));
  if (naam) { const t = m('text', { x: 16, y: 20.5, class: 'naam' }); t.textContent = naam.length > 20 ? naam.slice(0, 19).trimEnd() + '…' : naam; s.append(t); }
  return s;
}
const vakje = u => { const v = el('span', 'vak'); if (st.vorm === 'cassette') v.append(cassette(u)); else v.append(el('span', 'vinyl'), plaatje(u)); return v; };
function vulVorm() {
  const n = st.nu; S.cas = null; if (!n) return;
  if (st.vorm === 'cassette') S.plaat.replaceChildren(S.cas = cassette(n.h, st.uit)); else { S.schijf.replaceChildren(el('span', 'vinyl'), plaatje(n.h)); S.plaat.replaceChildren(S.schijf, el('span', 'glans'), el('span', 'gat')); }
}
function kiesVorm(v) { st.vorm = v; try { localStorage.setItem('muziek-vorm', v); } catch {} app.classList.toggle('cassette', v === 'cassette'); vulVorm(); if (st.nu) draai(); vulKop(); vulBieb(true); }
function vulStraks() {
  const r = [...st.rij.slice(st.i + 1), ...st.rij.slice(0, st.i)].slice(0, 40), l = el('div', 'rijen');   // meer dan 40 zie je hier toch niet, en zo blijft het vlot
  r.forEach((n, k) => l.append(rij(n, () => { st.i = (st.i + 1 + k) % st.rij.length - 1; stap(1); }))); S.straks.replaceChildren(el('span', 'k-klein', r.length ? 'Straks' : ''), l); S.straks.scrollTop = 0;
}
function stand() {
  if (!st.nu) return; app.classList.toggle('loopt', st.loopt); for (const b of [S.speel, S.speel2]) { b.replaceChildren(icoon(st.loopt ? 'pauze' : 'speel')); b.setAttribute('aria-label', st.loopt ? 'Pauze' : 'Spelen'); }
  for (const [b, a] of [[S.hart, bib.graagIds.has(st.nu.id)], [S.door, st.door], [S.her, st.her]]) { b.dataset.aan = a; b.setAttribute('aria-pressed', a); b.style.background = 'none'; b.style.boxShadow = 'none'; }
  draai();
}
async function hartje() {
  const n = st.nu, aan = !bib.graagIds.has(n.id), zet = a => { bib.graagIds[a ? 'add' : 'delete'](n.id); if (bib.graag) { bib.graag.r = bib.graag.r.filter(x => x.id !== n.id); if (a) bib.graag.r.unshift(n); } stand(); if (st.tab && !st.lijst && st.zoek == null) { vulKop(); vulBieb(true); } };
  zet(aan); try { await YTM.hart(n.id, aan); } catch (e) { zet(!aan); meldFout('Je hartje is niet bewaard', e); }
}
let meldWeg; function meld(t, knop, actie) { app.querySelector('.meld')?.remove(); clearTimeout(meldWeg); const m = el('div', 'meld'); app.append(m); K.melding(m, t, knop ? { knop, actie } : {}); meldWeg = setTimeout(() => m.remove(), 5600); }
function meldFout(wat, e) {
  if (e.code === 'login') meld(wat + ', je toegang is verlopen', 'Inloggen', () => YTM.inlog().then(() => { vulBieb(true); }, f => meld(f.message)));
  else if (e.code === 'api') meld(e.message, 'Aanzetten', () => open(YTM.apiLink, '_blank', 'noopener')); else meld(wat + ': ' + e.message);
}

/* bibliotheek */
function rij(n, fn) {
  const nu = st.nu && n.id === st.nu.id, b = el('button', 'rij' + (nu ? ' nu' : '') + (n.dicht ? ' dicht' : '')), m = el('span', 'm'); b.dataset.id = n.id; m.append(el('span', '', n.t), el('span', 'k-klein', n.a)); b.append(plaatje(n.h), m);
  if (nu) { const g = el('span', 'golf'); g.append(...'1234'.split('').map(() => el('i'))); b.append(g); } else b.append(el('span', 'k-klein duur', n.dicht ? 'Enkel in YouTube Music' : mmss(n.d))); b.onclick = fn; return b;
}
const rijen = (r, uit, lijstId) => { const l = el('div', 'rijen'); r.forEach((n, i) => l.append(rij(n, () => { st.door = false; speel([...r], i, uit, lijstId); }))); return l; };
const duur = r => { const m = Math.round(r.reduce((s, n) => s + n.d, 0) / 60); return m < 60 ? m + ' min' : Math.floor(m / 60) + 'u' + String(m % 60).padStart(2, '0'); };
const stil = t => el('p', 'leeg', t);
function opnieuw(e, fn) { const d = el('div', 'leeg'), r = el('div', 'k-rij'); d.append(el('p', '', e.message[0].toUpperCase() + e.message.slice(1) + '.')); r.style.marginTop = '14px'; if (e.code === 'api') r.append(knop(null, 'Aanzetten in Google Cloud', () => open(YTM.apiLink, '_blank', 'noopener'), '')); r.append(knop(null, e.code === 'login' ? 'Inloggen' : 'Opnieuw proberen', async () => { try { if (!YTM.geldig()) await YTM.inlog(); fn(); } catch (f) { meld(f.message); } }, '')); d.append(r); return d; }
const terugB = () => { if (st.zoek != null) st.zoek = null; else st.lijst = null; vulKop(); vulBieb(); };

function vulKop() {
  const h = el('header', 'kop'), w = el('div', 'w'), zoekt = st.zoek != null, dieper = st.lijst || (zoekt && !pc);
  const veld = () => { const f = el('form'), v = el('label', 'k-veld zoek'), i = el('input'), x = el('button', 'k-leeg'); f.style.cssText = pc ? 'flex:0 1 320px' : 'flex:1'; i.type = 'search'; i.placeholder = 'Zoek een nummer'; i.setAttribute('aria-label', 'Zoek een nummer'); i.value = st.zoek || ''; i.id = 'zoek'; x.type = 'button'; x.append(icoon('kruis')); x.setAttribute('aria-label', 'Wissen'); x.onclick = () => { i.value = ''; i.oninput(); i.focus(); }; i.oninput = () => { st.zoek = i.value || (pc ? null : ''); vulBieb(); }; f.onsubmit = e => { e.preventDefault(); zoekYT(); }; v.append(icoon('zoek'), i, x); f.append(v); return f; };
  if (dieper) h.append(knop('terug', 'Terug', terugB)); else h.style.paddingLeft = pc ? '28px' : '16px';
  if (!pc && zoekt) h.append(veld()); else {
    const g = st.lijst ? st.lijst.r?.length ?? st.lijst.aantal : st.tab ? bib.graag?.r.length : bib.lijsten?.length;
    w.append(el('b', '', st.lijst || st.tab ? (g === 1 ? 'nummer' : 'nummers') : g === 1 ? 'afspeellijst' : 'afspeellijsten'), el('span', 'k-klein', st.lijst ? st.lijst.n : 'Muziek')); if (g != null) h.append(el('span', 'k-cijfer', g)); const c = st.vorm === 'cassette'; h.append(w); if (!st.lijst) h.append(knop(c ? 'plaat' : 'cassette', c ? 'Als platenspeler' : 'Als cassettespeler', () => kiesVorm(c ? 'plaat' : 'cassette'), 'rond')); h.append(pc ? veld() : knop('zoek', 'Zoeken', () => { st.zoek = ''; vulKop(); vulBieb(); app.querySelector('#zoek').focus(); }, 'rond'));
  }
  hoofd.replaceWith(h); hoofd = h;
}
async function zoekYT() {
  const q = (st.zoek || '').trim(); if (!q || (bib.yt?.q === q && !bib.yt.fout)) return;
  const deze = bib.yt = { q }; vulBieb(true);
  try { deze.r = await YTM.zoek(q); } catch (e) { deze.fout = e; } if (bib.yt === deze && st.zoek != null) vulBieb(true);
}
const gekend = () => { const M = new Map(); for (const l of [...(bib.lijsten || []), bib.graag]) for (const n of l?.r || []) M.set(n.id, n); return [...M.values()]; };
function laadLijst(l) {
  if (l.r) return; l.r = []; l.bezig = true; l.fout = null;
  YTM.nummers(l.id, D => { l.r.push(...D); if (st.lijst === l && st.zoek == null) { vulKop(); vulBieb(true); } }).then(x => { l.meer = x.meer; }, e => { l.fout = e; if (!l.r.length) l.r = null; }).then(() => { l.bezig = false; if (st.lijst === l && st.zoek == null) { vulKop(); vulBieb(true); } });
}
function vulBieb(houd) {
  const y = bieb.scrollTop, d = [];
  if (st.zoek != null) {
    const q = st.zoek.trim(), k = q.toLowerCase();
    if (!q) d.push(stil('Zoek op titel of artiest.')); else {
      const a = gekend().filter(n => (n.t + ' ' + n.a).toLowerCase().includes(k)).slice(0, 30), y2 = bib.yt?.q === q ? bib.yt : null;
      if (a.length) d.push(el('p', 'k-klein tk', 'In je muziek'), rijen(a, 'Gezocht'));
      if (!y2) { const m = el('div', 'midden'); m.append(knop('zoek', 'Zoeken op YouTube', zoekYT, '')); d.push(m); }
      else if (y2.fout) d.push(opnieuw(y2.fout, zoekYT)); else if (!y2.r) d.push(stil('Zoeken…')); else d.push(el('p', 'k-klein tk', 'Op YouTube'), y2.r.length ? rijen(y2.r, 'Gezocht') : stil('Niets gevonden.'));
    }
  } else if (st.lijst) {
    const l = st.lijst, k = el('div', 'lkop'), v = vakje(l.h), w = el('div'), r = el('div', 'k-rij');
    const goed = () => (l.r || []).filter(n => !n.dicht), s1 = knop('speel', 'Speel', () => { st.door = false; speel(goed(), 0, l.n, l.id); }, st.nu ? '' : 'hoofd'), s2 = knop('door', 'Door elkaar', () => { st.door = true; speel(schud(goed()), 0, l.n, l.id); }, 'rond'); s1.disabled = s2.disabled = l.bezig || !goed().length;
    r.append(s1, s2, knop('uit', 'Lijst openen in YouTube Music', () => { wissel(false); naarYTM('https://music.youtube.com/playlist?list=' + encodeURIComponent(l.id)); }, 'rond')); w.append(el('h2', 'k-titel', l.n), el('span', 'k-klein', l.bezig ? 'Laden…' : l.r ? duur(l.r) + (l.meer ? ', enkel de eerste 500' : '') : ''), r); k.append(v, w); d.push(k); if (l.r?.length) d.push(rijen(l.r, l.n, l.id)); if (l.fout) d.push(opnieuw(l.fout, () => { l.r = null; laadLijst(l); vulBieb(); }));
  } else {
    const s = el('div', 'k-seg'); ['Lijsten', 'Graag gehoord'].forEach((t, i) => { const b = el('button', '', t); b.setAttribute('aria-pressed', st.tab === i); s.append(b); }); d.push(s);
    if (st.tab) { const g = bib.graag; if (g?.r.length) d.push(rijen(g.r, 'Graag gehoord', 'LM')); if (g?.fout) d.push(opnieuw(g.fout, laadGraag)); else if (!g?.r.length) d.push(stil(g && !g.bezig ? 'Nog geen hartjes.' : 'Laden…')); }
    else if (bib.fout) d.push(opnieuw(bib.fout, laadAlles)); else if (!bib.lijsten) d.push(stil('Laden…')); else if (!bib.lijsten.length) d.push(stil('Je hebt nog geen eigen afspeellijsten.'));
    else { const g = el('div', 'hoezen'); bib.lijsten.forEach(l => { const b = el('button', 'hoes' + (st.nu && st.uit === l.n ? ' nu' : '')), v = vakje(l.h); b.append(v, el('b', '', l.n), el('span', 'k-klein', nummerWoord(l.aantal))); b.onclick = () => { st.lijst = l; laadLijst(l); vulKop(); vulBieb(); }; g.append(b); }); d.push(g); }
  }
  bieb.replaceChildren(...d); bieb.scrollTop = houd ? y : 0; const s = bieb.querySelector('.k-seg'); if (s) K.segment(s, b => { st.tab = [...s.querySelectorAll('button')].indexOf(b); setTimeout(() => { vulKop(); vulBieb(); }, 200); });
}
const opTab = t => st.tab === t && !st.lijst && st.zoek == null;
async function laadGraag() {
  const g = bib.graag = { r: [], bezig: true }, klaar = () => { stand(); if (opTab(1)) { vulKop(); vulBieb(true); } }; klaar();
  try { await YTM.graag(D => { g.r.push(...D); D.forEach(n => bib.graagIds.add(n.id)); klaar(); }); } catch (e) { g.fout = e; } g.bezig = false; klaar();
}
async function laadAlles() {
  bib.fout = null; bib.lijsten = null; if (opTab(0)) { vulKop(); vulBieb(); }
  try { bib.lijsten = await YTM.lijsten(); } catch (e) { bib.fout = e; } if (opTab(0)) { vulKop(); vulBieb(); }
  if (!bib.fout) laadGraag();
}

function toon(nieuw) {
  app.classList.toggle('speelt', !!st.nu); app.classList.toggle('stilte', !st.nu);
  if (nieuw) { app.querySelector('.zicht')?.remove(); const z = el('div', 'zicht'); hoofd = el('div'); bieb = el('div', 'bieb rolt'); z.append(hoofd, bieb); app.prepend(z); vulKop(); vulBieb(); }
  else vulBieb(true);
  S.el.classList.toggle('klein', !pc && !st.groot); if (schuif) requestAnimationFrame(() => schuif.meet());
}
function maat() { const p = innerWidth >= 820; if (p === pc && hoofd) return; pc = p; app.classList.toggle('pc', p); app.classList.toggle('gsm', !p); if (hoofd) toon(true); }
function login() {
  const z = el('div', 'inlog'), b = knop(null, 'Inloggen met Google', async () => { b.disabled = true; try { await YTM.inlog(); z.remove(); toon(true); laadAlles(); maakSpeler().then(p => { P = p; }, () => {}); } catch (e) { p.textContent = e.message[0].toUpperCase() + e.message.slice(1) + '.'; } b.disabled = false; }, 'hoofd');
  const p = el('p', '', 'Log in om je afspeellijsten van YouTube Music te zien.'); b.disabled = true; z.append(el('span', 'vinyl'), el('h1', 'k-titel', 'Muziek'), p, b); z.children[1].style.margin = 0; app.prepend(z);
  YTM.klaar().then(() => { b.disabled = false; }, e => { p.textContent = e.message + '. Herlaad de pagina.'; });
}

const donker = matchMedia('(prefers-color-scheme: dark)'), thema = () => { document.documentElement.dataset.theme = donker.matches ? 'antraciet' : 'creme'; }; thema(); donker.addEventListener('change', thema);
bouwSpeler(); app.append(S.el); app.classList.toggle('cassette', st.vorm === 'cassette'); maat(); addEventListener('resize', maat); login();
addEventListener('keydown', e => { if (/INPUT|BUTTON/.test(e.target.tagName) || !st.nu) return; if (e.key === ' ') { e.preventDefault(); wissel(); } if (e.key === 'ArrowRight') stap(1); if (e.key === 'ArrowLeft') stap(-1); });
}
