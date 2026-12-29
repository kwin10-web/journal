/* Muziek: je YouTube Music als platenspeler op pc en als cassettespeler op gsm.
   Regels van YouTube waar dit scherm rekening mee houdt: de speler is altijd te zien, minstens 200 bij 200, en er ligt nooit iets over. */
{
// J: de journal waar dit scherm in draait. Zonder journal werkt de pagina ook, dan vallen sluiten en noteren weg
const J = (() => { try { return (parent !== window && parent.journalApp?.muziek) || null; } catch { return null; } })();
const K = KwintenOS, app = document.getElementById('app');
const YTM = MuziekYT('715663813866-t1ef7n3mmps21136r5dmigfd8i1k1uko.apps.googleusercontent.com', J);
const el = (t, k, tekst) => { const e = document.createElement(t); if (k) e.className = k; if (tekst != null) e.textContent = tekst; return e; };
const IC = { foto: 'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3.500 16.500l4.700-4.700a1.500 1.500 0 0 1 2.100 0l6.700 6.700M14 15.500l1.700-1.700a1.500 1.500 0 0 1 2.100 0l2.900 2.900M15.500 9.200v.1', eject: 'M12 5l7 8.500H5zM5 18.500h14', raster: 'M5 4h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM15 4h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM5 14h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1zM15 14h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1z', rek: 'M9 5h6v14H9zM5 7.5v9M19 7.5v9M2 10v4M22 10v4', steen: 'M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zM8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01', lijst: 'M4 7h16M4 12h16M4 17h10', maan: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z', her1: 'M17 3l3 3-3 3M20 6H8a4 4 0 0 0-4 4v1M7 21l-3-3 3-3M4 18h12a4 4 0 0 0 4-4v-1M11 10.5l1.5-1v5', band: 'M12 5v14M5 12h14', uit: 'M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4', plaat: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z', vink: 'M5 12.5l4.5 4.5L19 7.5', cassette: 'M5 5.5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2zM8.5 9.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM15.5 9.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM8 18.5l1-2.5h6l1 2.5', terug: 'M15 5l-7 7 7 7', neer: 'M5 9l7 7 7-7', zoek: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l4.5 4.5', speel: 'M8 5.2v13.6L19 12z', pauze: 'M8.5 5.5v13M15.5 5.5v13', vor: 'M18 6v12L9 12zM6 6v12', vol: 'M6 6v12l9-6zM18 6v12', door: 'M3 7h3.5c5 0 6 10 11 10H21M18 14l3 3-3 3M3 17h3.5c1.7 0 2.9-1.1 3.9-2.6M13.4 9.6C14.5 8.1 15.7 7 17.5 7H21M18 4l3 3-3 3', her: 'M17 3l3 3-3 3M20 6H8a4 4 0 0 0-4 4v1M7 21l-3-3 3-3M4 18h12a4 4 0 0 0 4-4v-1', hart: 'M12 20C5 15.5 3.5 12 3.5 9A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8.5 2c0 3-1.5 6.5-8.5 11z', meer: 'M5 12h.01M12 12h.01M19 12h.01', kruis: 'M6 6l12 12M18 6L6 18' };
const icoon = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); if (n === 'hart') s.classList.add('hart'); if (n === 'speel') s.style.fill = 'currentColor'; if (n === 'pauze' || n === 'meer') s.style.strokeWidth = 3.4; if (n === 'steen') s.style.strokeWidth = 2.1; p.setAttribute('d', IC[n]); s.append(p); return s; };
const knop = (ic, naam, fn, k = 'stil rond') => { const b = el('button', 'k-knop ' + k); if (ic) b.append(icoon(ic)); if (/rond/.test(k)) b.setAttribute('aria-label', naam); else b.append(naam); b.onclick = e => { e.stopPropagation(); fn(b); }; return b; };
const BEELD = /^(https:\/\/|covers\/|data:image\/(jpeg|png|webp);base64,)[^"\\\s]+$/;
const plaatje = u => { const i = el('img'); i.alt = ''; i.draggable = false; i.loading = 'lazy'; i.decoding = 'async'; if (BEELD.test(u)) i.src = u; return i; };
const mmss = s => { const u = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, r = String(Math.floor(s % 60)).padStart(2, '0'); return u ? `${u}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`; };
const muziekLink = (n, lijst) => 'https://music.youtube.com/watch?' + new URLSearchParams({ v: n.id, ...(lijst && { list: lijst }) });
const naarYTM = url => open(url, '_blank', 'noopener');   // op gsm opent dat de app van YouTube Music, die ook met het scherm uit speelt
const nummerWoord = n => n === 1 ? '1 nummer' : n + ' nummers';

const st = { raster: false, hoes: '', lijst: null, zoek: null, nu: null, rij: [], i: 0, t: 0, loopt: false, groot: true, door: false, her: 0, uit: '', lijstId: '', vorm: 'plaat', bron: null, hierna: [], los: false, stop: null, mix: null };
// bron: de lijst in haar eigen volgorde, om na het schudden naar terug te keren. hierna: wat jij ertussen zet, gaat altijd voor
// los: er speelt een nummer uit "hierna", dus st.i wijst nog naar het vorige nummer van de lijst. her: 0 niet, 1 de lijst, 2 dit nummer
const Mix = MuziekMix(), DAG = 864e5;
// op dit toestel staan enkel codes van nummers en tijdstippen, geen titels: wat je onlangs hoorde (twee weken) en waar je gebleven was
// in de journal via de opslag van de journal: op een toestel dat je niet vertrouwt, is alles weg als je het tabblad sluit
const opslag = () => (J ? parent : window).localStorage, SLEUTEL = J ? 'journal-muziek-' : 'muziek-';
const bewaar = { lees(k, d) { try { return JSON.parse(opslag().getItem(SLEUTEL + k)) ?? d; } catch { return d; } }, zet(k, v) { try { opslag().setItem(SLEUTEL + k, JSON.stringify(v)); } catch {} } };
const gehoord = Object.fromEntries(Object.entries(bewaar.lees('gehoord', {})).filter(([, t]) => Date.now() - t < 14 * DAG));
st.raster = !!bewaar.lees('raster', false);
const bib = { lijsten: null, graag: null, graagIds: new Set(), yt: null };   // yt: { q, r } van de laatste zoekopdracht
// je hartjes doen mee als gewone lijst. YouTube laat die naam niet wijzigen, hier heet ze zoals Kwinten vroeg
/* een eigen cover per lijst: een foto (via de journal, bij je andere beelden in Drive) of het beeld van een nummer. Hier staat enkel welke */
const omslag = { m: null, foto: new Map() };
const leesOmslag = () => omslag.m || (omslag.m = (() => { try { return JSON.parse((J ? J.covers() : localStorage.getItem('muziek-covers')) || '{}') || {}; } catch { return {}; } })());
// covers die bij de app horen. New stuff en de algemene lijsten krijgen er vanzelf een, op naam; persoonlijke lijsten houden hun cover van YouTube. Wat je zelf kiest, gaat altijd voor
const MEE = ['new-stuff', 'lofi', 'jazzy', 'ambient', 'rock', 'metal', 'klassiek', 'lounge', 'art-deco', '80s', 'sleep-token-logo', 'sleep-token'], ALGEMEEN = new Set(['lofi', 'jazzy', 'ambient', 'rock', 'metal', 'klassiek', 'lounge', 'art-deco', '80s', 'sleep-token']),
  meeVan = l => { if (l.id === 'LM') return 'new-stuff'; const n = (l.n || '').trim().toLowerCase().replace(/\s+/g, '-'); return !ALGEMEEN.has(n) ? '' : n === 'sleep-token' ? 'sleep-token-logo' : n; }, meeUrl = x => `covers/${x}.webp`;
const omslagVan = l => { const c = leesOmslag()[l.id], m = meeVan(l); return cover(l.id) || (m && c !== 'o:' ? meeUrl(m) : l.h0); };   // o: = toch de cover van YouTube
function cover(id) { const c = leesOmslag()[id]; return !c || c === 'o:' ? '' : c[0] === 'm' ? (MEE.includes(c.slice(2)) ? meeUrl(c.slice(2)) : '') : c[0] === 'v' ? `https://i.ytimg.com/vi/${encodeURIComponent(c.slice(2))}/mqdefault.jpg` : omslag.foto.get(c.slice(2)) || ''; }
function haalFotos() { omslag.m = null; for (const c of Object.values(leesOmslag())) if (c[0] === 'f' && !omslag.foto.has(c.slice(2)) && J?.foto) J.foto(c.slice(2)).then(d => { if (d) { omslag.foto.set(c.slice(2), d); hoesNieuw(); } }, () => {}); }
function zetCover(l, c) { omslag.m = null; const m = { ...leesOmslag() }; if (c) m[l.id] = c; else delete m[l.id]; omslag.m = m; const t = JSON.stringify(m); if (J) J.covers(t); else localStorage.setItem('muziek-covers', t); hoesNieuw(); }
function hoesNieuw() {
  const l = st.nu && alleLijsten().find(l => l.id === st.lijstId); if (l && l.h && st.hoes !== l.h) { st.hoes = l.h; if (ligt && !werpt) { vulVorm(); sec = -1; draai(); } }
  if (st.zoek == null && (st.lijst || thuis())) vulBieb(true);
}
async function kiesFoto(l) {
  const i = el('input'); i.type = 'file'; i.accept = 'image/*';
  i.onchange = async () => {
    const f = i.files[0]; if (!f) return;
    try {   // vierkant uit het midden, 640 bij 640
      const b = await createImageBitmap(f, { imageOrientation: 'from-image' }), z = Math.min(b.width, b.height), c = el('canvas'); c.width = c.height = 640; c.getContext('2d').drawImage(b, (b.width - z) / 2, (b.height - z) / 2, z, z, 0, 0, 640, 640); b.close?.();
      const d = c.toDataURL('image/jpeg', .85), id = 'mz-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); omslag.foto.set(id, d); if (J) await J.foto(id, d); zetCover(l, 'f:' + id);
    } catch { meld('Deze foto lukt niet, kies een andere'); }
  }; i.click();
}
// de keuze komt in de lijst zelf te staan, want over het beeld van YouTube mag niets liggen
function coverKeuze(l) {
  const g = el('div', 'covers'), c = leesOmslag()[l.id] || '', eerst = l.h0 || l.r?.[0]?.h || '', tegel = (naam, u, aan, fn, ic) => { const b = el('button', 'cvr'); b.setAttribute('aria-label', naam); b.title = naam; b.setAttribute('aria-pressed', aan); b.append(ic ? icoon(ic) : plaatje(u)); if (ic) b.append(el('span', 'k-klein', naam)); b.onclick = fn; return b; };
  g.append(tegel('Eigen foto', '', false, () => kiesFoto(l), 'foto'));
  if (c[0] === 'f' && cover(l.id)) g.append(tegel('Jouw foto', cover(l.id), true, () => {}));
  const m = meeVan(l); for (const x of [...MEE].sort((a, b) => (b === m) - (a === m))) g.append(tegel(x[0].toUpperCase() + x.slice(1).replace(/-/g, ' '), meeUrl(x), c ? c === 'm:' + x : x === m, () => zetCover(l, x === m ? '' : 'm:' + x)));
  if (eerst) g.append(tegel('Cover van YouTube', eerst, c ? c === 'o:' : !m, () => zetCover(l, m ? 'o:' : '')));
  const al = new Set([eerst]); for (const n of l.r || []) { if (al.has(n.h) || al.size > 60) continue; al.add(n.h); g.append(tegel(n.t, n.h, c === 'v:' + n.id, () => zetCover(l, 'v:' + n.id))); }
  return g;
}
const graagL = { id: 'LM', n: 'New stuff', graag: true, eigen: false, get r() { return bib.graag?.r; }, get bezig() { return !bib.graag || !!bib.graag.bezig; }, get fout() { return bib.graag?.fout; }, get aantal() { return bib.graag?.r.length || 0; }, get h0() { return bib.graag?.r[0]?.h || ''; }, get h() { return omslagVan(this); } };
let pc = true, vorm = 'groot', hoofd, bieb, S, schuif, raf = 0, speler = null;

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
  if (!st.nu) { if (x === 1) P.stopVideo(); return; }   // de speler is leeg
  if (wacht) { if (x === 1 && !wacht.klaar) { wacht.klaar = true; P.pauseVideo(); if (!st.nu.live) P.seekTo(st.t, true); } return; }
  if (x === 0) { if (st.stop === 'nummer') { zetStop(null); st.loopt = false; stand(); } else if (st.her === 2) { P.seekTo(0, true); P.playVideo(); } else stap(1, true); return; }
  if (x === 1 && !st.nu.live && P.getVideoData?.()?.isLive) { Object.assign(st.nu, { live: true, d: 0 }); st.t = 0; maakSchuif(); vulStraks(true); }
  if (x === 1) { misOpRij = 0; const d = P.getDuration(); if (d && !st.nu.live && Math.abs(d - st.nu.d) > 2) { st.nu.d = Math.round(d); maakSchuif(); } }
  if (x === 1 || x === 2) { const was = st.loopt; st.loopt = x === 1; stand(); loop(); if (was && x === 2) { uitdraaien(); onthoud(); } }
}
let misOpRij = 0;
// tijdens het inleggen laadt het nummer al, zonder geluid. De muziek begint pas als de klep dicht is of de naald op de plaat ligt
let wacht = null;
function begin1() { const w = wacht; wacht = null; if (!w || !P) return; if (w.stil) P.unMute(); if (!st.loopt) P.pauseVideo(); else if (w.klaar) P.playVideo(); }
function nietWachten() { if (wacht?.stil) P?.unMute(); wacht = null; }
function mislukt(code) {
  const n = st.nu; if (!n) return; st.loopt = false; stand();
  if (code === 153) { meld('YouTube herkent deze pagina niet (fout 153)'); return; }
  if ([100, 101, 150].includes(code)) n.dicht = true;
  meld(`"${kort(n.t)}" wil hier niet spelen`, 'Openen', () => naarYTM(muziekLink(n)));
  if (++misOpRij < 5 && st.rij.some(x => !x.dicht)) stap(1); else vulBieb(true);
}
const kort = t => t.length > 32 ? t.slice(0, 30).trimEnd() + '…' : t;

async function laad(van, nieuw, begin = 0) {
  if (van?.getBoundingClientRect) { const a = van.getBoundingClientRect(); van = { getBoundingClientRect: () => a, hoes: (van.matches('img') ? van : van.querySelector('img'))?.src }; }   // nu meten: de lijst wordt zo dadelijk opnieuw getekend
  nietWachten(); const n = st.nu, oud = S.el.hidden ? [] : [...S.plaat.childNodes]; const om = !nieuw && st.kant != null && st.kant !== kant().nr; st.kant = kant().nr; landen(); const eerst = S.el.hidden; radio = { kop: null, achter: 0, rust: 0 }; st.t = n.live ? 0 : begin; st.loopt = true; telt = 0; vulSpeler(); toon(); if (eerst && !pc && st.groot) opkomen(); if (nieuw && vorm === 'groot' && van?.getBoundingClientRect) inleggen(van, oud); else binnen(van, om); if (!ligt) { const w = wacht = {}; setTimeout(() => { if (wacht === w) begin1(); }, 2600); }
  try { P = await maakSpeler(); if (st.nu === n) { if (wacht && P.mute && !P.isMuted()) { P.mute(); wacht.stil = true; } P.loadVideoById(begin > 1 && !n.live ? { videoId: n.id, startSeconds: begin } : n.id); loop(); } } catch (e) { st.loopt = false; stand(); meld('Lukt niet: ' + e.message); }
}
// o: { uit, lijstId, door, van }; van = waar je op tikte, daar komt de plaat of cassette vandaan
function speel(rij, i, { uit = '', lijstId = '', door = false, van, hoes = '', groot = true } = {}) {
  const n = rij[i]; if (!n) return;
  if (n.dicht) { meld(`"${kort(n.t)}" speelt enkel in YouTube Music`, 'Openen', () => naarYTM(muziekLink(n))); return; }
  const nieuw = !st.nu || uit !== st.uit;
  misOpRij = 0; Object.assign(st, { bron: rij, uit, lijstId, door, hoes: hoes || (nieuw ? n.h : st.hoes), los: false, groot, nu: n }); st.rij = door ? [n, ...schud(rij.filter(x => x !== n), n.a)] : [...rij]; st.i = door ? 0 : i; laad(van, nieuw);
}
/* een lijst is een plaat of cassette met kanten van hoogstens tien nummers. Elk nummer is een strook op de plaat, zo lang als het duurt */
const KANT = 10, letter = nr => String.fromCharCode(65 + nr % 26);
function kant() {
  const nr = Math.floor(st.i / KANT), a = nr * KANT, r = st.rij.slice(a, a + KANT), lang = Math.max(1, ...r.map(n => (n.live ? 0 : n.d || 0))), d = r.map(n => (n.dicht ? 0 : n.live ? lang : n.d || 1)),   // een radio heeft geen einde: even breed als het langste nummer
    tot = d.reduce((x, y) => x + y, 0) || 1, voor = d.slice(0, st.i - a).reduce((x, y) => x + y, 0);
  return { nr, a, r, d, tot, deel: Math.min(1, (voor + (st.los ? d[st.i - a] : st.nu?.live ? d[st.i - a] / 2 : Math.min(st.t, d[st.i - a] || 0))) / tot) };
}
// waar op deze kant ligt deel f: welk nummer, en hoe ver erin
function opKant(f) { const k = kant(); let t = f * k.tot; for (let i = 0; i < k.r.length; i++) { if (t < k.d[i]) return { i: k.a + i, t, n: k.r[i] }; t -= k.d[i]; } const i = k.d.findLastIndex(x => x); return { i: k.a + i, t: Math.max(0, k.d[i] - 5), n: k.r[i] }; }
const schud = (r, na) => Mix.schud(r, { gehoord, na });
function speelDoor(rij, o) { const r = schud(rij.filter(n => !n.dicht)); if (r.length) speel(rij, rij.indexOf(r[0]), { ...o, door: true }); }
function zetDoor(aan) {
  st.door = aan; const nu = st.rij[st.i];
  if (aan) { st.rij = [nu, ...schud(st.bron.filter(x => x !== nu), nu.a)]; st.i = 0; } else { st.rij = [...st.bron]; st.i = Math.max(0, st.rij.indexOf(nu)); }
  vulStraks(true); stand(); onthoud();
}
function stap(d, vanzelf) {
  if (!st.nu) return;
  if (d < 0 && st.t > 4 && !st.nu.live) { spoel(0, true); return; }
  if (d > 0 && st.hierna.length) { st.nu = st.hierna.shift(); st.los = true; laad('volgende'); return; }
  if (d < 0 && st.los) { st.los = false; st.nu = st.rij[st.i]; laad('vorige'); return; }
  const n = st.rij.length; let i = st.i;
  for (let k = 0; k < n; k++) {
    i += d;
    if (i >= n && d > 0) {   // einde van de lijst: stoppen, of opnieuw beginnen en dan ook opnieuw schudden
      if (vanzelf && !st.her) { st.loopt = false; stand(); return; }
      if (st.door) st.rij = schud(st.bron, st.nu.a);
    }
    i = (i + n) % n; if (!st.rij[i].dicht) break;
  }
  st.los = false; st.i = i; st.nu = st.rij[i]; laad(d > 0 ? 'volgende' : 'vorige');
}
function zetHierna(n) { if (!st.nu) { speel([n], 0, { uit: n.a }); return; } const k = { ...n }; st.hierna.push(k); vulStraks(true); meld(`"${kort(n.t)}" speelt hierna`, 'Terug', () => { st.hierna = st.hierna.filter(x => x !== k); vulStraks(true); }); }

/* stoppen na een tijd, en onthouden waar je was. Met een gewone klok, want in een ander tabblad staat het tekenen stil */
let telt = 0, tikNr = 0;
function zetStop(v) { st.stop = v; if (P?.setVolume && volume != null) { P.setVolume(volume); volume = null; } stand(); }
let volume = null;
setInterval(() => {
  if (st.nu?.live && P && !wacht) meetLive();
  if (!st.nu || !st.loopt || !P) return;
  if (P.getPlayerState() === 1 && ++telt === 30) { gehoord[st.nu.id] = Date.now(); bewaar.zet('gehoord', gehoord); }
  if (++tikNr % 10 === 0) { if (!st.nu.live) st.t = P.getCurrentTime() || st.t; onthoud(); }
  if (typeof st.stop === 'number') {
    const over = (st.stop - Date.now()) / 1000;
    if (over <= 0) { P.pauseVideo(); setTimeout(() => zetStop(null), 400); } else if (over < 12) { if (volume == null) volume = P.getVolume?.() ?? 100; P.setVolume?.(Math.round(volume * over / 12)); }
  }
}, 1000);
function meer(b) {
  const n = st.nu, dan = fn => () => setTimeout(fn, 200);
  menu(b, [...(J ? [['Bij vandaag noteren', () => noteer(n)]] : []), ...(bib.lijsten?.length ? [['In een lijst zetten', dan(() => lijstMenu(b, n))]] : []), [st.stop ? 'Stopt vanzelf…' : 'Stoppen na…', dan(() => slaap(b))]]);
}
async function noteer(n) {
  try { const weg = await J.noteer(`♪ ${n.t}, ${n.a}`.replace(/\s+/g, ' ')); meld('Staat bij vandaag in je fieldnotes', 'Terug', weg); } catch (e) { meld('Noteren lukt niet: ' + e.message); }
}
function slaap(b) {
  const min = m => [m + ' minuten', () => { zetStop(Date.now() + m * 6e4); meld(`Stopt om ${new Date(st.stop).toTimeString().slice(0, 5).replace(':', 'u')}`); }];
  const zelf = () => setTimeout(() => slaapZelf(b), 200);
  menu(b, [...(st.stop ? [['Niet stoppen', () => zetStop(null)]] : []), ['Na dit nummer', () => { zetStop('nummer'); meld('Stopt na dit nummer'); }], min(15), min(30), min(60), ['Zelf kiezen…', zelf]]);
}
// zelf een tijd: typ de minuten of verschuif het blokje
function slaapZelf(b) {
  const v = el('div', 'zelf'), rij = el('label', 'zrij'), i = el('input'), s = el('input'), uur = el('p', 'k-klein'), klaar = knop(null, 'Instellen', () => zet(), 'hoofd'), lees = () => Math.min(600, Math.max(0, Math.round(+i.value.replace(/\D/g, '')) || 0));
  Object.assign(i, { type: 'text', inputMode: 'numeric', maxLength: 3, value: bewaar.lees('stopmin', 45) }); i.setAttribute('aria-label', 'Minuten'); Object.assign(s, { type: 'range', min: 5, max: 240, step: 5 }); s.setAttribute('aria-label', 'Minuten'); s.value = i.value;
  const toon = () => { const m = lees(); klaar.disabled = !m; uur.textContent = m ? `Stopt om ${new Date(Date.now() + m * 6e4).toTimeString().slice(0, 5).replace(':', 'u')}` : 'Typ een aantal minuten'; };
  const zet = () => { const m = lees(); if (!m) return; bewaar.zet('stopmin', m); zetStop(Date.now() + m * 6e4); P2p.dicht(); meld(uur.textContent); };
  rij.append(i, el('span', '', 'minuten')); const kop = el('div', 'zkop'); kop.append(rij, klaar); v.append(kop, s, uur); const P2p = K.pop(b, v); const sl = K.schuif(s, { toon: m => (m < 60 ? m + ' min' : Math.floor(m / 60) + 'u' + (m % 60 ? String(m % 60).padStart(2, '0') : '')) }); 
  i.oninput = () => { i.value = i.value.replace(/\D/g, ''); sl.zet(Math.min(240, Math.max(5, lees()))); toon(); }; s.addEventListener('input', () => { i.value = s.value; toon(); }); i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') zet(); if (e.key === 'Escape') P2p.dicht(); }; toon(); naast(P2p.pop, true);   // boven het beeld als het past, want onderaan komt het toetsenbord
  if (pc) { i.focus(); i.select(); }
}
function onthoud() {
  if (!st.nu) return; const a = Math.max(0, st.i - 20), r = st.rij.slice(a, a + 200);
  bewaar.zet('verder', { op: Date.now(), ids: r.map(n => n.id), i: st.i - a, t: Math.floor(st.los || st.nu.live ? 0 : st.t), erin: !werpt, groot: st.groot, door: st.door, her: st.her, uit: st.uit, lijstId: st.lijstId });
}
// de speler begint altijd leeg. Bij de lijst die je het laatst hoorde, staat "Verder waar je was"
function laatst() { const v = bewaar.lees('verder', null); if (v?.lijstId === 'LM') v.uit = graagL.n; return v?.ids?.length && Date.now() - v.op < 14 * DAG ? v : null; }
// was je nog geen uur weg (herladen, even de app dicht), dan zit de plaat of cassette er nog in, op pauze. Uitgeworpen blijft uitgeworpen
async function herstel() {
  const v = laatst(); if (!v?.erin || st.nu || Date.now() - v.op > 36e5) return; let r; try { r = await YTM.haal(v.ids); } catch { return; }
  const i = r.findIndex(n => n.id === v.ids[v.i]); if (i < 0 || r[i].dicht || st.nu || legt) return; const l = alleLijsten().find(l => l.id === v.lijstId);
  Object.assign(st, { bron: r, rij: [...r], i, nu: r[i], uit: v.uit, lijstId: v.lijstId, hoes: l?.h || r[i].h, door: !!v.door, her: v.her || 0, los: false, hierna: [], groot: v.groot !== false, t: r[i].live ? 0 : v.t || 0, loopt: false }); st.kant = kant().nr; radio = { kop: null, achter: 0, rust: 0 };
  vulSpeler(); toon(); const n = st.nu; try { P = await maakSpeler(); if (st.nu === n && !st.loopt) P.cueVideoById(n.live ? { videoId: n.id } : { videoId: n.id, startSeconds: st.t }); } catch {}
}
addEventListener('pagehide', () => onthoud()); document.addEventListener('visibilitychange', () => { if (document.hidden) onthoud(); });
async function verder(x, van) {
  const v = laatst(); if (!v || legt) return; legt = x; plankTekst(rek.nu());
  let r, fout; try { r = await YTM.haal(v.ids); } catch (e) { fout = e; } legt = null; if (plankOp) plankTekst(rek.nu()); if (fout) { meldFout('Verdergaan lukt niet', fout); return; }
  const i = r.findIndex(n => n.id === v.ids[v.i]); if (i < 0 || r[i].dicht) { meld('Dat nummer kan hier niet meer spelen'); return; }
  Object.assign(st, { bron: r, rij: [...r], i, nu: r[i], uit: x.n, lijstId: x.id, hoes: x.h, door: false, los: false, hierna: [], groot: true }); laad(van?.isConnected ? van : null, true, v.t || 0);
}
// de muziek stopt als het scherm uitgaat, dus op gsm houden we het aan zolang er iets speelt
let wakker = null;
async function scherm() { const wil = !pc && st.loopt && !document.hidden; try { if (wil && !wakker) { wakker = 'bezig'; wakker = await navigator.wakeLock.request('screen'); wakker.onrelease = () => { wakker = null; }; } else if (!wil && wakker?.release) { wakker.release(); wakker = null; } } catch { wakker = null; } }
document.addEventListener('visibilitychange', scherm);

/* beweging */
const beweeg = (e, f, ms, o) => rustig.matches ? null : e.animate(f, { duration: ms, easing: 'cubic-bezier(.2,.8,.2,1)', ...o });
// de plaat of cassette vliegt van waar je tikte naar de speler. Ze ligt daarbij altijd achter het beeld van YouTube
function binnen(van, om) {
  if (van?.getBoundingClientRect) { const a = van.getBoundingClientRect(), b = S.plaat.getBoundingClientRect(); if (a.width && b.width && !rustig.matches) S.lijf.classList.add('vliegt'); if (a.width && b.width) beweeg(S.plaat, [{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width})` }, { transformOrigin: '0 0', transform: 'none' }], 380)?.finished.finally(() => S.lijf.classList.remove('vliegt')).catch(() => {}); }
  else if (om) beweeg(S.plaat, [{ transform: 'perspective(900px) rotateY(0deg)' }, { transform: `perspective(900px) translateY(-26px) rotateY(${van === 'vorige' ? -90 : 90}deg)`, offset: .5 }, { transform: `perspective(900px) translateY(-26px) rotateY(${van === 'vorige' ? 90 : -90}deg)`, offset: .501 }, { transform: 'perspective(900px) rotateY(0deg)' }], 460, { easing: 'ease-in-out' });   // de andere kant
  else if (S.cas && van) for (const w of S.cas.wiel) beweeg(w, [{ transform: `rotate(${van === 'vorige' ? -1080 : 1080}deg)` }, { transform: 'rotate(0deg)' }], 420, { composite: 'add' });   // doorspoelen naar het volgende nummer
  else if (van) beweeg(S.arm, [{ translate: '0 0' }, { translate: '3px -7px', offset: .3 }, { translate: '3px -7px', offset: .7 }, { translate: '0 0' }], 380);   // de arm gaat even omhoog en zakt op de volgende strook
}
/* een andere lijst: eerst gaat eruit wat erin zat. Op pc komt de hoes aangevlogen, schuift de plaat eruit en gaat ze op de draaitafel liggen.
   Op gsm gaat de klep van de speler open, zakt de cassette erin en klapt de klep dicht. De muziek begint zodra ze erin zit */
// op gsm vult de speler het scherm zodra er een cassette in gaat: het rek vervaagt en alles onder de cassette schuift omhoog
function opkomen() {
  beweeg(S.el, [{ backgroundColor: 'transparent' }, {}], 260); for (const e of [S.kop, S.gloed]) beweeg(e, [{ opacity: 0 }, {}], 260);
  [S.wat, S.beeld, S.tijd, S.toetsen, S.straks].forEach((e, i) => beweeg(e, [{ opacity: 0, transform: 'translateY(46px)' }, { opacity: 1, transform: 'none' }], 300, { delay: i * 25, fill: 'backwards' }));
}
let bezigMet = [], ligt = true;
function landen() { ligt = true; const L = bezigMet; bezigMet = []; for (const a of L) typeof a === 'function' ? a() : a.cancel(); S.lijf.classList.remove('vliegt'); }
function inleggen(van, oud) {
  const a = van.getBoundingClientRect(), b = S.plaat.getBoundingClientRect(), n = st.nu; if (rustig.matches || !a.width || !b.width) return;
  if (!pc && st.groot) { const y = S.el.getBoundingClientRect().top - app.getBoundingClientRect().top; b.y -= y; }   // de speler schuift nog omhoog: reken met waar hij uitkomt
  ligt = false; S.lijf.scrollTop = 0; S.lijf.classList.add('vliegt');
  const zet = (e, f, ms, o) => { const x = beweeg(e, f, ms, { easing: 'linear', ...o }); bezigMet.push(x); return x; }, zacht = 'cubic-bezier(.3,.7,.2,1)', vlot = 'cubic-bezier(.45,0,.25,1)';
  if (oud.length) { const w = el('div', S.plaat.className + ' oud'); w.append(...oud); S.deck.insertBefore(w, S.plaat); bezigMet.push(() => w.remove()); zet(w, S.cas ? [{ transform: 'none', opacity: 1 }, { transform: `translateY(${-b.height * .7}px)`, opacity: 0 }] : [{ transform: 'none', opacity: 1 }, { transform: `translate(-14px,${-b.height * .35}px) scale(1.08) rotate(-24deg)`, opacity: 0 }], S.cas ? 200 : 380, { fill: 'forwards', easing: vlot }); }
  const vanaf = (r, doel, w) => `translate(${r.left - doel.left}px,${r.top - doel.top}px) scale(${r.width / w})`;
  if (S.cas) {
    const o = { transformOrigin: '0 0' }, W = b.width, H = b.height, boven = (y, s, d) => `translate(${-W * (s - 1) / 2}px,${-H * y}px) scale(${s}) rotate(${d}deg)`;
    zet(S.plaat, [{ ...o, transform: vanaf(a, b, W) + ' rotate(0deg)', easing: zacht }, { ...o, transform: boven(.46, 1.04, -2), offset: .5, easing: 'cubic-bezier(.5,0,.9,.6)' }, { ...o, transform: boven(-.03, 1, 0), offset: .9, easing: 'ease-out' }, { ...o, transform: 'none' }], 470);
    const open = 'perspective(1300px) rotateX(-58deg)', dicht = 'perspective(1300px) rotateX(0deg)';
    zet(S.klep, [{ transform: dicht, offset: 0 }, { transform: open, offset: .22 }, { transform: open, offset: .72, easing: 'cubic-bezier(.6,0,1,.7)' }, { transform: dicht }], 620).finished.then(() => { navigator.vibrate?.(12); landen(); draai(); begin1(); beweeg(S.deck, [{ transform: 'none' }, { transform: 'translateY(2px) scale(.975)', offset: .3 }, { transform: 'none' }], 170); }, () => {});
  } else {
    // de hoes komt aangevlogen en kantelt, de plaat rolt eruit, blijft even boven de draaitafel zweven en ploft dan neer
    const T = 1450, PLOF = .76, h = el('div', 'losse'), sch = el('div', 'valt'), z = b.width * .92, x = b.width * 1.12, y = b.height * .04; h.append(plaatje(van.hoes || n.h)); Object.assign(h.style, { width: z + 'px', height: z + 'px', left: x + 'px', top: y + 'px' }); S.deck.append(h); S.deck.insertBefore(sch, S.plaat); Object.assign(sch.style, { left: S.plaat.offsetLeft + 'px', top: S.plaat.offsetTop + 'px', width: b.width + 'px', height: b.height + 'px' }); bezigMet.push(() => h.remove(), () => sch.remove());
    const plek = { left: b.left + x, top: b.top + y }, o = { transformOrigin: '0 0' }, uit = x - (b.width - z) / 2, H = b.height, P = (tx, ty, s, rx, ry, rz) => `perspective(900px) translate(${tx}px,${ty}px) scale(${s}) rotateX(${rx}deg) rotateY(${ry}deg) rotate(${rz}deg)`;
    zet(h, [{ ...o, transform: vanaf(a, plek, z), easing: zacht }, { ...o, transform: 'translate(6px,-4px) scale(1) rotate(3deg)', offset: .24, easing: 'ease-in-out' }, { ...o, transform: 'translate(22px,2px) scale(1) rotate(7deg)', opacity: 1, offset: .5, easing: 'ease-in' }, { ...o, transform: `translate(${z * .55}px,${-H * .3}px) scale(.92) rotate(20deg)`, opacity: 0, offset: .78 }, { ...o, transform: `translate(${z * .55}px,${-H * .3}px) scale(.92) rotate(20deg)`, opacity: 0 }], T, { fill: 'forwards' });
    zet(S.plaat, [{ transform: P(uit, 0, .88, 0, 0, 250), opacity: 0 }, { transform: P(uit, 0, .88, 0, 0, 250), opacity: 0, offset: .22 }, { transform: P(uit, 0, .88, 0, 0, 250), opacity: 1, offset: .221, easing: 'cubic-bezier(.45,0,.25,1)' }, { transform: P(0, -H * .17, 1.13, 20, -14, 12), offset: .54, easing: 'ease-in-out' }, { transform: P(0, -H * .22, 1.18, 9, 7, 0), offset: .65, easing: 'cubic-bezier(.75,0,1,.55)' }, { transform: P(0, 0, .965, 0, 0, 0), offset: PLOF, easing: 'cubic-bezier(.1,.7,.4,1)' }, { transform: P(0, -H * .045, 1.02, 7, -4, 0), offset: .85, easing: 'cubic-bezier(.6,0,.9,.6)' }, { transform: P(0, 0, .99, 0, 0, 0), offset: .93, easing: 'ease-out' }, { transform: 'none' }], T).finished.then(() => { landen(); draai(); const w = wacht; setTimeout(() => { if (wacht === w) begin1(); }, 200); }, () => {});
    zet(sch, [{ opacity: 0, transform: 'translate(40px,30px) scale(1.2)' }, { opacity: 0, transform: 'translate(40px,30px) scale(1.2)', offset: .32 }, { opacity: .5, transform: `translate(${H * .1}px,${H * .15}px) scale(1.12)`, offset: .6, easing: 'cubic-bezier(.75,0,1,.55)' }, { opacity: .9, transform: 'translate(2px,3px) scale(1)', offset: PLOF }, { opacity: 0, transform: 'none' }], T);
    zet(S.deck, [{ transform: 'none' }, { transform: `translateY(${H * .026}px) scale(.99)`, offset: .2, easing: 'ease-out' }, { transform: 'translateY(-2px)', offset: .6 }, { transform: 'none' }], 280, { delay: T * PLOF });
    const tik = setTimeout(plof, T * PLOF); bezigMet.push(() => clearTimeout(tik));
    zet(S.wat, [{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 0, transform: 'translateX(-14px)', offset: .72 }, { opacity: 1, transform: 'none' }], T + 150);
  }
}
/* eject: de klep gaat open en de cassette springt eruit, of de arm gaat opzij en de plaat komt los. Daarna vliegt ze terug naar haar plaats in het rek */
let werpt = false, komt = '';
async function uitwerpen() {
  const n = st.nu; if (!n || werpt) return; werpt = true; onthoud(); nietWachten(); landen(); st.loopt = false; zetStop(null); try { P?.stopVideo(); } catch {} navigator.vibrate?.(8);
  const A = [], doe = (e, f, ms, o) => { const a = beweeg(e, f, ms, { fill: 'forwards', ...o }); if (a) A.push(a); return a?.finished; }, naam = st.uit;
  if (!rustig.matches && vorm === 'groot') {
    S.lijf.classList.add('vliegt');
    const y = new DOMMatrix(getComputedStyle(S.plaat).transform).m42;   // al een eind eruit getrokken? dan van daar verder
    if (S.cas) { doe(S.klep, [{ transform: 'perspective(1300px) rotateX(0deg)' }, { transform: 'perspective(1300px) rotateX(-62deg)' }], 130); await doe(S.plaat, [{ transform: `translateY(${y}px)` }, { transform: `translateY(${y + 3}px)`, offset: .3 }, { transform: `translateY(${Math.min(y, -S.plaat.offsetHeight * .5)}px)` }], 210); }
    else await doe(S.plaat, [{ transform: 'none' }, { transform: 'none', offset: .45 }, { transform: 'translateY(-16px) scale(1.05) rotate(-20deg)' }], 320);
  }
  const a = S.plaat.getBoundingClientRect(), weg = () => { for (const x of A) x.cancel(); S.plaat.style.transform = ''; S.lijf.classList.remove('vliegt'); werpt = false; };
  if (st.nu !== n) { weg(); return; }   // je koos intussen al iets anders
  const k = el('div', 'plaat los'); k.append(...S.plaat.childNodes); weg();
  Object.assign(st, { nu: null, rij: [], bron: null, i: 0, t: 0, hierna: [], uit: '', lijstId: '', hoes: '', los: false, groot: false, open: false, kant: null }); S.el.classList.remove('open'); S.cas = null; komt = naam; document.title = 'Muziek'; S.gloed.style.backgroundImage = ''; app.classList.remove('loopt');
  const leeg = app.classList.contains('podium'); S.el.classList.toggle('leeg', leeg); S.el.hidden = !leeg; toon(); draai(); scherm(); J?.stand(null);
  const x = plankOp && bib.lijsten && inRek().find(l => l.n === naam), in1 = () => { k.remove(); komt = ''; if (plankOp) plankTekst(rek.nu()); };
  if (rustig.matches || vorm !== 'groot' || !a.width) { if (x) rek.ga(x); in1(); return; }
  const L = app.getBoundingClientRect(); Object.assign(k.style, { left: a.left - L.left + 'px', top: a.top - L.top + 'px', width: a.width + 'px', height: a.height + 'px' }); app.append(k);
  if (!x || !rek.ga(x)) { await beweeg(k, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-90px) rotate(-8deg)', opacity: 0 }], 260, { fill: 'forwards' }).finished; in1(); return; }
  const b = rek.vak(), dx = b.left - a.left, dy = b.top - a.top, s = b.width / a.width, o = { transformOrigin: '0 0' };
  if (pc) { const z = s * .92, rand = b.width * .04, uit = q => `translate(${dx + rand + b.width * q}px,${dy + rand}px) scale(${z})`; await beweeg(k, [{ ...o, transform: 'none' }, { ...o, transform: uit(.95), offset: .6, easing: 'cubic-bezier(.5,0,.3,1)' }, { ...o, transform: uit(.55), opacity: 1, offset: .85 }, { ...o, transform: uit(.24), opacity: 0 }], 560, { fill: 'forwards' }).finished; }
  else await beweeg(k, [{ ...o, transform: 'none' }, { ...o, transform: `translate(${dx * .5}px,${dy * .75}px) scale(${(1 + s) / 2}) rotate(-7deg)`, offset: .5 }, { ...o, transform: `translate(${dx}px,${dy}px) scale(${s})` }], 360, { easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' }).finished;
  in1(); navigator.vibrate?.(6); const e = rek.stuk(x); if (e) beweeg(e, [{ scale: '1' }, { scale: '1.045', offset: .35 }, { scale: '1' }], 200);
}
// de cassette kan je er ook gewoon uit trekken, naar boven
function bouwTrek() {
  let g = null; const mag = () => !pc && vorm === 'groot' && st.nu && S.cas;
  S.deck.addEventListener('pointerdown', e => { if (mag() && !werpt && ligt) g = { x: e.clientX, y: e.clientY, d: 0, id: e.pointerId }; });
  S.deck.addEventListener('pointermove', e => { if (!g || e.pointerId !== g.id) return; const d = Math.min(0, e.clientY - g.y); if (!g.aan) { if (Math.abs(e.clientX - g.x) > 10) { g = null; return; } if (d > -9) return; g.aan = true; S.stopVeeg(); S.deck.setPointerCapture(g.id); S.lijf.classList.add('vliegt'); S.klep.style.transform = 'perspective(1300px) rotateX(-62deg)'; } g.d = d; S.plaat.style.transform = `translateY(${d}px)`; });
  const los = e => { if (!g || e.pointerId !== g.id) return; const q = g; g = null; if (!q.aan) return; geveegd = Date.now(); S.klep.style.transform = ''; if (e.type === 'pointerup' && q.d < -46) { uitwerpen(); return; } S.plaat.style.transform = ''; beweeg(S.plaat, [{ transform: `translateY(${q.d}px)` }, { transform: 'none' }], 260)?.finished.finally(() => S.lijf.classList.remove('vliegt')).catch(() => {}); if (rustig.matches) S.lijf.classList.remove('vliegt'); };
  S.deck.addEventListener('pointerup', los); S.deck.addEventListener('pointercancel', los);
}
// het stof dat opwaait als de plaat neerkomt: een ring en wat pluisjes, onder het beeld van YouTube
function plof() {
  if (rustig.matches) return; const s = el('div', 'stof'), B = S.plaat.offsetWidth, R = B / 2; Object.assign(s.style, { left: S.plaat.offsetLeft + R + 'px', top: S.plaat.offsetTop + R + 'px' }); S.deck.insertBefore(s, S.plaat);
  const ring = el('i', 'ring'); Object.assign(ring.style, { width: B + 'px', height: B + 'px', margin: -R + 'px' }); s.append(ring); beweeg(ring, [{ transform: 'scale(.96)', opacity: .75 }, { transform: 'scale(1.24)', opacity: 0 }], 520, { fill: 'forwards' });
  for (let i = 0; i < 16; i++) { const p = el('i'), h = (i + Math.random() * .7) / 16 * 2 * Math.PI, m = 5 + Math.random() * 9, v = R * (1.12 + Math.random() * .2), c = Math.cos(h), q = Math.sin(h); p.style.width = p.style.height = m + 'px'; s.append(p); beweeg(p, [{ transform: `translate(${c * R * .95}px,${q * R * .95}px) scale(.4)`, opacity: .8 }, { transform: `translate(${c * v}px,${q * v - 10}px) scale(1.3)`, opacity: 0 }], 480 + Math.random() * 320, { fill: 'forwards' }); }
  setTimeout(() => s.remove(), 850);
}
let extra = 0; function uitdraaien() { if (rustig.matches || S.cas) return; const van = extra, t0 = performance.now(), f = nu => { const p = Math.min(1, (nu - t0) / 700); extra = van + 22 * (1 - (1 - p) ** 3); if (st.loopt) return; draai(); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
function wissel(aan = !st.loopt) { if (!P || !st.nu) return; if (wacht) { st.loopt = aan; stand(); return; } aan ? P.playVideo() : P.pauseVideo(); }
/* live radio: de schuif loopt van een uur geleden tot nu. We onthouden waar nu lag toen het begon, zo telt een pauze vanzelf mee.
   Laat de zender terugspoelen niet toe, dan springt de schuif terug naar waar YouTube echt is */
const UUR = 3600; let radio = { kop: null, achter: 0, rust: 0 };
const liveNu = () => radio.kop.t + (Date.now() - radio.kop.op) / 1000;
function meetLive() {
  if (Date.now() < radio.rust) return; const t = P.getCurrentTime() || 0; if (!t) return;
  if (!radio.kop || t > liveNu()) radio.kop = { t, op: Date.now() }; radio.achter = liveNu() - t; toonLive();
}
function toonLive() { if (!schuif || S.tijd.querySelector('.vast')) return; S.tijd.classList.toggle('nu', radio.achter < 45); schuif.zet(-Math.min(UUR, radio.achter)); }
function spoelLive(x) { if (!P || !radio.kop) { schuif.zet(0); return; } radio.achter = x < 45 ? 0 : x; radio.rust = Date.now() + 2500; P.seekTo(liveNu() - radio.achter, true); toonLive(); }
const zegLive = x => { const a = x <= -UUR ? Math.max(UUR, radio.achter) : -x, m = Math.round(a / 60); return a < 45 ? 'Live' : m < 60 ? `- ${m} min` : `- ${Math.floor(m / 60)}u${String(m % 60).padStart(2, '0')}`; };
function spoel(t, los) { if (st.nu.live) return; st.t = Math.max(0, Math.min(st.nu.d - 1, t)); if (P) P.seekTo(st.t, los); sec = -1; draai(); }

/* de plaat draait mee met de tijd van YouTube; tussen twee metingen tellen we zelf verder */
const rustig = matchMedia('(prefers-reduced-motion: reduce)');
let sec = -1, sleept = false, vorige = 0, meting = 0;
function loop() {
  cancelAnimationFrame(raf); if (!st.loopt || !P) return; vorige = performance.now(); meting = 0;
  const f = nu => {
    if (!st.loopt || sleept) return;
    if (st.nu.live) { if (P.getPlayerState() === 1) st.t += (nu - vorige) / 1000; }
    else if (nu - meting > 500) { meting = nu; if (P.getPlayerState() === 1) { const t = P.getCurrentTime() || 0; if (Math.abs(t - st.t) > .3) st.t = t; } }
    else if (P.getPlayerState() === 1) st.t = Math.min(st.nu.d, st.t + (nu - vorige) / 1000);
    vorige = nu; draai(); raf = requestAnimationFrame(f);
  }; raf = requestAnimationFrame(f);
}
function draai() {
  if (!st.nu) { S.arm.style.transform = `rotate(${app.classList.contains('neemt') ? RUST - 12 : RUST}deg)`; return; }
  const deel = kant().deel;
  if (S.cas) {   // de band loopt van de linkse naar de rechtse spoel: de ene krimpt, de andere groeit
    const maat = v => Math.sqrt(144 + 340 * v); S.cas.band[0].setAttribute('r', maat(1 - deel)); S.cas.band[1].setAttribute('r', maat(deel));
    if ((!rustig.matches || sleept) && ligt) for (const w of S.cas.wiel) w.style.transform = `rotate(${-st.t * 70}deg)`;
  } else if ((!rustig.matches || sleept) && ligt) S.schijf.style.transform = `rotate(${st.t * 60 + extra}deg)`;
  const s = Math.floor(st.t); if (s !== sec) { sec = s; if (schuif && !st.nu.live && !S.tijd.querySelector('.vast')) schuif.zet(s); }
  if (!armVast) S.arm.style.transform = `rotate(${(st.loopt && ligt) || sleept ? armHoek(deel) : RUST}deg)`;
}
/* de arm klopt echt: de naald ligt op de strook van het nummer dat speelt. Alles in stralen van de plaat, met het midden als nul.
   De as staat op (1.07, -.72) en de arm is 1.09 lang; de stroken lopen van .95 aan de rand tot .44 bij het etiket */
const AS = [1.07, -.72], AFST = AS[0] ** 2 + AS[1] ** 2, LANG = 1.09, RUST = -14, BUITEN = .95, BINNEN = .44, SCHUIN = 42.5, GR = 180 / Math.PI;
let armVast = false;
const armHoek = f => { const q = BUITEN - (BUITEN - BINNEN) * f; return SCHUIN - Math.acos((AFST + LANG ** 2 - q * q) / (2 * Math.sqrt(AFST) * LANG)) * GR; };
const armStraal = h => Math.sqrt(AFST + LANG ** 2 - 2 * Math.sqrt(AFST) * LANG * Math.cos((SCHUIN - h) / GR));
function bouwArm() {   // de arm vastnemen en op een nummer zetten; naast de plaat leggen = pauze
  let g = null; const N = S.naald = el('div', 'naald'); N.hidden = true; S.deck.append(N);
  const hoekVan = e => { const b = S.plaat.getBoundingClientRect(), R = b.width / 2; return Math.atan2(e.clientY - (b.top + R + AS[1] * R), e.clientX - (b.left + R + AS[0] * R)) * GR; };
  S.arm.onclick = e => e.stopPropagation();
  S.arm.onpointerdown = e => { if (!st.nu || vorm !== 'groot') return; e.stopPropagation(); g = { a: hoekVan(e), h: st.loopt ? armHoek(kant().deel) : RUST }; armVast = true; S.arm.classList.add('vast'); S.arm.setPointerCapture(e.pointerId); };
  S.arm.onpointermove = e => { if (!g) return; let d = hoekVan(e) - g.a; d -= 360 * Math.round(d / 360); g.nu = Math.max(RUST, Math.min(armHoek(1), g.h + d)); const q = armStraal(g.nu); g.f = q > 1.01 ? null : Math.max(0, Math.min(.999, (BUITEN - q) / (BUITEN - BINNEN))); S.arm.style.transform = `rotate(${g.nu}deg)`; const w = g.f == null ? null : opKant(g.f); N.hidden = !w; if (w) N.textContent = `${kort(w.n.t)}, ${w.n.live ? 'live' : mmss(w.t)}`; };
  S.arm.onpointerup = S.arm.onpointercancel = e => {
    if (!g) return; const q = g; g = null; armVast = false; N.hidden = true; S.arm.classList.remove('vast'); if (q.nu == null || e.type === 'pointercancel') { draai(); return; }
    if (q.f == null) { wissel(false); draai(); return; }
    const w = opKant(q.f); if (w.i === st.i && !st.los) { spoel(w.t, true); wissel(true); } else { st.los = false; st.i = w.i; st.nu = st.rij[w.i]; laad(null, false, Math.floor(w.t)); }
  };
}

let geveegd = 0;
function bouwSpeler() {
  S = {}; const s = S.el = el('section', 'speler'); s.hidden = true; s.setAttribute('aria-label', 'Speler');
  S.kop = el('div', 'spkop'); S.kop.append(knop('neer', 'Terug naar je muziek', () => { if (st.open) klapLijst(false); st.groot = false; toon(); }), S.uit = el('span', 'k-klein'), el('span')); S.kop.lastChild.style.width = '44px';
  S.beeld = el('div', 'beeld'); S.beeld.append(el('div'));
  const d = el('div', 'draai'); S.deck = el('div', 'deck'); S.klep = el('div', 'klep'); S.plaat = el('div', 'plaat'); S.deck.append(el('div', 'mat'), S.plaat, S.klep); S.schijf = el('div'); S.schijf.style.cssText = 'position:absolute;inset:0'; 
  S.arm = icoon('kruis'); S.arm.setAttribute('class', 'arm'); S.arm.setAttribute('viewBox', '0 0 40 112'); S.arm.innerHTML = '<path d="M30 6L27 78L8 108" stroke="transparent" stroke-width="26" fill="none"/><circle cx="30" cy="14" r="9" fill="var(--paper)" stroke="var(--mut)" stroke-width="2"/><path d="M30 14L27 78L13 98" stroke="var(--mut)" stroke-width="3.5" fill="none"/><path d="M15 95L8 105" stroke="var(--accent-vlak)" stroke-width="7"/>';
  const w = el('div', 'wat'); S.t = el('h2', 'k-titel'); S.a = el('span', 'k-klein'); const doe = el('div', 'doe'); S.hart = knop('hart', 'Graag gehoord', hartje); doe.append(S.hart, S.meer = knop('meer', 'Meer', meer), knop('uit', 'Verder in YouTube Music', () => { wissel(false); naarYTM(muziekLink(st.nu, st.lijstId)); }), knop('eject', 'Eruit halen', uitwerpen, 'stil rond ejw')); const wt = el('div', 'wt'); wt.append(S.t, S.a); w.append(wt, doe);
  const sn = el('div', 'snel'); S.speel2 = knop('pauze', 'Pauze', () => wissel(), 'rond'); sn.append(S.speel2, knop('vol', 'Volgende', () => stap(1)), knop('eject', 'Eruit halen', uitwerpen, 'stil rond ejs')); S.wat = w; S.deck.append(S.arm); bouwArm(); S.deck.append(knop('eject', 'Eruit halen', uitwerpen, 'rond ejd')); bouwTrek(); d.append(S.deck, w, sn);
  d.onclick = () => { if (Date.now() - geveegd < 300) return; if (vorm === 'klein') { J.groot(); return; } if (s.classList.contains('klein')) { st.groot = true; toon(); } };
  S.tijd = el('div', 'tijd');
  const k = S.toetsen = el('div', 'toetsen'); S.door = knop('door', 'Door elkaar', () => zetDoor(!st.door)); S.speel = knop('pauze', 'Pauze', () => wissel(), 'hoofd rond'); S.her = knop('her', 'Herhalen', () => { st.her = (st.her + 1) % 3; stand(); meld(['Stopt na de laatste', 'Begint opnieuw na de laatste', 'Herhaalt dit nummer'][st.her]); });
  k.append(S.door, knop('vor', 'Vorige', () => stap(-1), 'rond'), S.speel, knop('vol', 'Volgende', () => stap(1), 'rond'), S.her, knop('eject', 'Eruit halen', uitwerpen, 'stil rond ejk'));
  S.straks = el('div', 'straks'); S.straks.addEventListener('scroll', () => { if (!pc && !st.open && st.groot && S.straks.scrollTop > 14) klapLijst(true); }, { passive: true }); S.gloed = el('div', 'gloed'); S.lijf = el('div', 'slijf rolt'); S.lijf.append(d, S.tijd, k, S.straks); s.append(S.gloed, S.kop, S.lijf, S.hint = el('p', 'hint', 'Sleep een plaat naar de draaitafel.'), S.beeld);
  // over de titel vegen: volgende of vorige
  let vx = null; w.onpointerdown = e => { if (!e.target.closest('button')) vx = e.clientX; }; w.onpointerup = e => { const dx = e.clientX - vx; if (vx != null && Math.abs(dx) > 50) { geveegd = Date.now(); if (dx > 0) st.t = 0; stap(dx < 0 ? 1 : -1); } vx = null; }; w.onpointercancel = () => { vx = null; };
  // aan de plaat draaien = spoelen: één toer is zes seconden. Over de cassette vegen ook: vier punten is één seconde
  let vorig = null; const hoek = e => { const r = S.plaat.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  S.plaat.onpointerdown = e => { if (s.classList.contains('klein') || st.nu?.live) return; vorig = S.cas ? e.clientX : hoek(e); sleept = true; S.plaat.setPointerCapture(e.pointerId); };
  S.plaat.onpointermove = e => { if (vorig == null) return; const h = S.cas ? e.clientX : hoek(e); let v = h - vorig; if (S.cas) v *= 15; else v -= 360 * Math.round(v / 360); vorig = h; st.t = Math.max(0, Math.min(st.nu.d - 1, st.t + v / 60)); draai(); };
  S.stopVeeg = () => { vorig = null; sleept = false; loop(); };
  S.plaat.onpointerup = S.plaat.onpointercancel = () => { if (vorig == null) return; vorig = null; sleept = false; spoel(st.t, true); loop(); };
}
function maakSchuif() {
  S.tijd.classList.toggle('live', !!st.nu.live); S.tijd.classList.toggle('nu', !!st.nu.live);
  if (st.nu.live) {
    const inp = el('input'); Object.assign(inp, { type: 'range', min: -UUR, max: 0, step: 60 }); inp.value = 0; inp.setAttribute('aria-label', 'Terugspoelen in de live radio'); S.tijd.replaceChildren(inp); schuif = K.schuif(inp, { toon: zegLive });
    inp.addEventListener('input', () => S.tijd.classList.toggle('nu', +inp.value === 0)); inp.addEventListener('change', () => spoelLive(-inp.value)); return;
  }
  const inp = el('input'); Object.assign(inp, { type: 'range', min: 0, max: Math.max(1, st.nu.d), step: 1 }); inp.value = Math.floor(st.t); inp.setAttribute('aria-label', 'Tijd'); S.tijd.replaceChildren(inp); schuif = K.schuif(inp, { toon: mmss });
  inp.addEventListener('input', () => { st.t = +inp.value; spoel(st.t, false); }); inp.addEventListener('change', () => spoel(+inp.value, true));
}
function vulSpeler() {
  const n = st.nu; vulVorm(); S.t.textContent = n.t; S.a.textContent = n.a; S.uit.textContent = st.uit; document.title = n.t + ' · ' + n.a; if (!S.gloed.style.backgroundImage.includes(n.id)) S.gloed.style.backgroundImage = /^https:\/\/[^"\\\s]+$/.test(n.h) ? `url("${n.h}")` : '';
  S.el.hidden = false; S.el.classList.remove('leeg'); sec = -1; maakSchuif(); vulStraks(); stand();
}
// een cassette met de hoes op het etiket; naam = wat erop geschreven staat
let casNr = 0;
function cassette(u, naam, kant) {
  const N = 'http://www.w3.org/2000/svg', id = 'cas' + ++casNr, m = (t, a, ...k) => { const e = document.createElementNS(N, t); for (const x in a) e.setAttribute(x, a[x]); e.append(...k); return e; };
  const s = m('svg', { viewBox: '0 0 158 100', class: 'cas', 'aria-hidden': 'true' }), y = naam ? 25 : 8, X = [54, 104], im = m('image', { x: 10, y, width: 138, height: 71 - y, preserveAspectRatio: 'xMidYMid slice', 'clip-path': `url(#${id}e)` });
  if (BEELD.test(u)) im.setAttribute('href', u);
  s.band = X.map((x, i) => m('circle', { cx: x, cy: 48, r: i ? 12 : 22, fill: '#3b2a20' }));
  s.wiel = X.map(x => { const g = m('g', { fill: '#f4efe6' }, m('circle', { cx: x, cy: 48, r: 7.5 })); for (let i = 0; i < 6; i++) g.append(m('rect', { x: x - .9, y: 41.5, width: 1.8, height: 3.6, fill: '#1d1a18', transform: `rotate(${i * 60} ${x} 48)` })); g.append(m('circle', { cx: x, cy: 48, r: 2.6, fill: '#1d1a18' })); g.style.transformOrigin = `${x}px 48px`; return g; });
  s.append(m('clipPath', { id: id + 'e' }, m('rect', { x: 10, y: 8, width: 138, height: 63, rx: 4 })), m('clipPath', { id: id + 'v' }, m('rect', { x: 35, y: 35, width: 88, height: 26, rx: 13 })),
    m('rect', { x: .5, y: .5, width: 157, height: 99, rx: 7, class: 'huis' }), m('rect', { x: 10, y: 8, width: 138, height: 63, rx: 4, fill: '#f4ead6' }), im,
    m('rect', { x: 35, y: 35, width: 88, height: 26, rx: 13, fill: '#1d1a18' }), m('g', { 'clip-path': `url(#${id}v)` }, ...s.band), ...s.wiel,
    m('path', { d: 'M33 99.5L38 79H120L125 99.5', class: 'voet' }), ...[[50, 90], [66, 87], [92, 87], [108, 90]].map(([cx, cy]) => m('circle', { cx, cy, r: 2.3, fill: '#0f0d0c' })), ...[[5.5, 6], [152.5, 6], [5.5, 94], [152.5, 94]].map(([cx, cy]) => m('circle', { cx, cy, r: 1.5, fill: '#8d857b' })));
  if (kant) { const k = m('text', { x: 142, y: 20.5, class: 'naam', 'text-anchor': 'end' }); k.textContent = kant; s.append(k); }
  if (naam) { const t = m('text', { x: 16, y: 20.5, class: 'naam' }); t.textContent = naam.length > 18 ? naam.slice(0, 17).trimEnd() + '…' : naam; s.append(t); }
  return s;
}
const vakje = u => { const v = el('span', 'vak'); if (st.vorm === 'cassette') v.append(cassette(u)); else v.append(el('span', 'vinyl'), plaatje(u)); return v; };
function vulVorm() {
  const n = st.nu; S.cas = null; if (!n) return;
  if (st.vorm === 'cassette') S.plaat.replaceChildren(S.cas = cassette(st.hoes || n.h, st.uit, st.rij.length > KANT ? letter(kant().nr) : '')); else { S.schijf = el('div'); S.schijf.style.cssText = 'position:absolute;inset:0'; S.schijf.replaceChildren(el('span', 'vinyl'), S.banden = el('span', 'banden'), plaatje(st.hoes || n.h)); S.banden.dataset.k = ''; banden(); S.plaat.replaceChildren(S.schijf, el('span', 'glans'), el('span', 'gat')); }
}
// op gsm klapt de lijst open: de cassette wordt klein, het beeld blijft staan zoals YouTube het vraagt, en alle nummers krijgen plaats
const heleLijst = () => { const v = Math.max(0, st.i - 60), rest = st.rij.slice(v, v + 240), uit = [];
  rest.forEach((n, k) => { const i = v + k; uit.push(rij(n, () => { if (i === st.i && !st.los) { wissel(true); return; } st.los = false; st.i = i; st.nu = st.rij[i]; if (n.dicht) stap(1); else laad('volgende'); }, i === st.i ? null : () => { st.rij.splice(st.rij.indexOf(n), 1); if (i < st.i) st.i--; st.bron = st.bron.filter(x => x !== n); vulStraks(true); }));
    if (i === st.i) st.hierna.forEach(h => uit.push(rij(h, () => { st.hierna = st.hierna.slice(st.hierna.indexOf(h)); stap(1); }, () => { st.hierna = st.hierna.filter(x => x !== h); vulStraks(true); }))); }); return uit; };
function naarNu() { const e = S.straks.querySelector('.rij.nu')?.parentNode; S.straks.scrollTop = e ? Math.max(0, e.offsetTop - S.straks.offsetTop - 60) : 0; }
function klapLijst(open) {
  if (!!st.open === open || !st.nu) return; const E = [S.deck, S.wat, S.beeld, S.tijd, S.toetsen, S.straks], voor = E.map(e => e.getBoundingClientRect()); st.open = open; S.el.classList.toggle('open', open); vulStraks(); if (schuif) schuif.meet(); nest();
  E.forEach((e, i) => { const a = voor[i], b = e.getBoundingClientRect(); if (a.width && b.width) beweeg(e, [{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${i ? 1 : a.width / b.width})` }, { transformOrigin: '0 0', transform: 'none' }], 280); });
}
// de stroken op de plaat: tussen twee nummers een gladde ring, het nummer dat speelt licht op
function banden() {
  if (S.cas || !S.banden || !st.nu) return; const k = kant(), sleutel = k.r.map(n => n.id).join() + st.i + st.los; if (S.banden.dataset.k === sleutel) return; S.banden.dataset.k = sleutel;
  const q = t => 50 * (BUITEN - (BUITEN - BINNEN) * t / k.tot), N = 'http://www.w3.org/2000/svg', v = document.createElementNS(N, 'svg'), ring = (r, w, c) => { const e = document.createElementNS(N, 'circle'); e.setAttribute('cx', 50); e.setAttribute('cy', 50); e.setAttribute('r', r); e.style.strokeWidth = w; e.setAttribute('class', c); v.append(e); };
  v.setAttribute('viewBox', '0 0 100 100'); let t = 0; k.d.forEach((d, i) => { if (!d) return; if (k.a + i === st.i && !st.los) ring((q(t) + q(t + d)) / 2, q(t) - q(t + d), 'nu'); if (t) ring(q(t), .75, 'glad'); t += d; }); S.banden.replaceChildren(v);
}
function vulStraks(glij) {
  banden();
  const oud = new Map(); if (glij && !rustig.matches) for (const b of S.straks.querySelectorAll('.rij')) oud.set(b.dataset.id, b.getBoundingClientRect().top);
  const na = st.rij.slice(st.i + 1), rond = st.her === 1 || !na.length ? st.rij.slice(0, st.i) : [], r = [...na, ...rond], l = el('div', 'rijen'), weg = st.hierna.length;
  st.hierna.forEach(n => l.append(rij(n, () => { st.hierna = st.hierna.slice(st.hierna.indexOf(n)); stap(1); }, () => { st.hierna = st.hierna.filter(x => x !== n); vulStraks(true); })));
  r.slice(0, 40).forEach((n, k) => l.append(rij(n, () => { st.hierna = []; st.los = false; st.i = (st.i + 1 + k) % st.rij.length; st.nu = st.rij[st.i]; if (n.dicht) stap(1); else laad('volgende'); }, () => { const j = st.rij.indexOf(n); st.rij.splice(j, 1); if (j < st.i) st.i--; st.bron = st.bron.filter(x => x !== n); vulStraks(true); })));   // meer dan 40 zie je hier toch niet, en zo blijft het vlot
  const nog = [...st.hierna, ...(na.length ? na : rond)], tekst = weg || r.length ? (st.rij.length > KANT ? `Kant ${letter(kant().nr)}, straks` : 'Straks') + (nog.some(n => n.d) ? `${st.rij.length > KANT ? '' : ','} nog ${duur(nog)}` : '') : 'Dit is het laatste nummer', y = S.straks.scrollTop;
  if (!pc && st.open) l.replaceChildren(...heleLijst());
  const kop = pc ? el('span', 'k-klein', tekst) : el('button', 'k-klein nkop'); if (!pc) { kop.append(el('span', '', st.open ? nummerWoord(st.rij.length + weg) : tekst), icoon('neer')); kop.setAttribute('aria-expanded', !!st.open); kop.setAttribute('aria-label', st.open ? 'Lijst inklappen' : 'Alle nummers tonen'); kop.onclick = () => klapLijst(!st.open); }
  S.straks.replaceChildren(kop, l); if (st.open) { if (glij) S.straks.scrollTop = y; else naarNu(); } else S.straks.scrollTop = 0; if (!glij) S.lijf.scrollTop = 0;
  if (oud.size) [...l.querySelectorAll('.rij')].slice(0, 10).forEach(b => { const y = b.getBoundingClientRect().top, o = oud.get(b.dataset.id); beweeg(b, o == null ? [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }] : [{ transform: `translateY(${Math.max(-400, Math.min(400, o - y))}px)` }, { transform: 'none' }], 380); });
}
function stand() {
  if (!st.nu) return; app.classList.toggle('loopt', st.loopt); for (const b of [S.speel, S.speel2]) { b.replaceChildren(icoon(st.loopt ? 'pauze' : 'speel')); b.setAttribute('aria-label', st.loopt ? 'Pauze' : 'Spelen'); }
  for (const [b, a] of [[S.hart, bib.graagIds.has(st.nu.id)], [S.door, st.door], [S.her, st.her > 0], [S.meer, !!st.stop]]) { b.dataset.aan = a; b.setAttribute('aria-pressed', a); b.style.background = 'none'; b.style.boxShadow = 'none'; }
  if (S.her.dataset.n !== String(st.her)) { S.her.dataset.n = st.her; S.her.replaceChildren(icoon(st.her === 2 ? 'her1' : 'her')); } S.her.setAttribute('aria-label', ['Herhalen', 'Lijst herhalen', 'Dit nummer herhalen'][st.her]);
  if (S.meer.dataset.n !== String(!!st.stop)) { S.meer.dataset.n = !!st.stop; S.meer.replaceChildren(icoon(st.stop ? 'maan' : 'meer')); }
  draai(); scherm(); J?.stand({ t: st.nu.t, a: st.nu.a, loopt: st.loopt });
}
async function hartje() {
  const n = st.nu, aan = !bib.graagIds.has(n.id), zet = a => { bib.graagIds[a ? 'add' : 'delete'](n.id); if (bib.graag) { bib.graag.r = bib.graag.r.filter(x => x.id !== n.id); if (a) bib.graag.r.unshift(n); } stand(); if (st.lijst === graagL && st.zoek == null) { vulKop(); vulBieb(true); } };
  zet(aan); try { await YTM.hart(n.id, aan); } catch (e) { zet(!aan); meldFout('Je hartje is niet bewaard', e); }
}
let meldWeg; function meld(t, knop, actie) { app.querySelector('.meld')?.remove(); clearTimeout(meldWeg); const m = el('div', 'meld'); app.append(m); K.melding(m, t, knop ? { knop, actie } : {}); meldWeg = setTimeout(() => m.remove(), 5600); }
function meldFout(wat, e) {
  if (e.code === 'login') meld(wat + ', je toegang is verlopen', 'Inloggen', () => YTM.inlog().then(() => { vulBieb(true); }, f => meld(f.message)));
  else if (e.code === 'api') meld(e.message, 'Aanzetten', () => open(YTM.apiLink, '_blank', 'noopener')); else meld(wat + ': ' + e.message);
}

/* bibliotheek */
// een menu mag nooit over het beeld van YouTube liggen
function menu(anker, acties) {
  const M = K.actiemenu(anker, acties), p = M.pop; p.classList.add('kortm'); M.plaats(); naast(p);
}
function naast(p, boven) {   // nooit over het beeld van YouTube
  if (S.el.hidden) return;
  const a = { left: p.offsetLeft, top: p.offsetTop, height: p.offsetHeight, right: p.offsetLeft + p.offsetWidth, bottom: p.offsetTop + p.offsetHeight }, b = S.beeld.getBoundingClientRect(); if (a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom) return;
  if (boven && b.top - 16 >= a.height) { p.style.top = b.top - 8 - a.height + 'px'; return; }
  p.style.top = (b.top > innerHeight / 2 ? Math.max(8, b.top - 8 - a.height) : b.bottom + 8) + 'px'; if (b.top <= innerHeight / 2) p.style.maxHeight = innerHeight - b.bottom - 16 + 'px';
}
const lijstMenu = (anker, n) => menu(anker, (bib.lijsten || []).filter(l => l.eigen !== false).map(l => [l.n, () => inLijst(l, n)]));
// een menu dat opengaat terwijl je vinger nog op het scherm ligt: de tik waarmee je loslaat, mag het niet meteen weer sluiten of er iets in kiezen
function menuVast(anker, acties) { menu(anker, acties); nogVast(); }
function nogVast() { const E = [...document.querySelectorAll('.k-dek,.k-pop')]; for (const e of E) e.style.pointerEvents = 'none'; const los = () => setTimeout(() => { for (const e of E) e.style.pointerEvents = ''; }, 120); addEventListener('pointerup', los, { once: true }); setTimeout(los, 1500); }
function rijMenu(anker, n, weg) {
  menu(anker, [['Hierna spelen', () => zetHierna(n)], ...(weg ? [['Uit de rij', weg]] : []), ['In een lijst zetten', () => setTimeout(() => lijstMenu(anker, n), 200)], ...(J ? [['Bij vandaag noteren', () => noteer(n)]] : []), ['Openen in YouTube Music', () => { wissel(false); naarYTM(muziekLink(n)); }]].filter(([t]) => t !== 'In een lijst zetten' || bib.lijsten?.length));
}
async function inLijst(l, n) { try { await YTM.voegToe(l.id, n.id); l.aantal++; if (l.r) l.r.push({ ...n }); meld(`Staat in ${kort(l.n)}`); if (st.lijst === l) { vulKop(); vulBieb(true); } } catch (e) { meldFout('Toevoegen lukt niet', e); } }
/* een nummer in een lijst. Rechts vegen = hierna spelen, links vegen = uit de rij. Lang drukken, rechts klikken of de puntjes = menu */
function rij(n, fn, weg) {
  const nu = st.nu && n.id === st.nu.id, v = el('div', 'vg'), b = el('button', 'rij' + (nu ? ' nu' : '') + (n.dicht ? ' dicht' : '')), m = el('span', 'm'); b.dataset.id = n.id; m.append(el('span', '', n.t), el('span', 'k-klein', n.a)); b.append(plaatje(n.h), m);
  if (nu) { const g = el('span', 'golf'); g.append(...'1234'.split('').map(() => el('i'))); b.append(g); } else b.append(el('span', 'k-klein duur' + (n.live && !n.dicht ? ' live' : ''), n.dicht ? 'Enkel in YouTube Music' : n.live ? 'Live' : mmss(n.d)));
  v.append(el('span', 'links', 'Hierna'), el('span', 'rechts', weg ? 'Uit de rij' : ''), b, knop('meer', 'Meer over ' + n.t, x => rijMenu(x, n, weg)));
  let x0 = null, y0 = 0, dx = 0, klok = 0, stil = false;
  const los = () => { clearTimeout(klok); x0 = null; v.classList.remove('ja', 'sleep'); if (dx) { beweeg(b, [{ transform: `translateX(${dx}px)` }, { transform: 'none' }], 260); b.style.transform = ''; } dx = 0; };
  b.onpointerdown = e => { stil = false; if (e.pointerType === 'mouse') return; x0 = e.clientX; y0 = e.clientY; klok = setTimeout(() => { stil = true; x0 = null; navigator.vibrate?.(8); rijMenu(b, n, weg); nogVast(); }, 480);
  };
  b.onpointermove = e => { if (x0 == null) return; const d = e.clientX - x0; if (Math.abs(d) > 8 || Math.abs(e.clientY - y0) > 8) clearTimeout(klok); if (!dx && Math.abs(d) < 12) return; if (!dx) b.setPointerCapture(e.pointerId); stil = true; dx = Math.max(weg ? -130 : 0, Math.min(n.dicht ? 0 : 130, d)); b.style.transform = `translateX(${dx}px)`; v.classList.add('sleep'); v.classList.toggle('ja', Math.abs(dx) > 76); v.dataset.kant = dx > 0 ? 'l' : 'r'; };
  b.onpointerup = () => { const d = dx; los(); if (d > 76) zetHierna(n); else if (d < -76 && weg) weg(); }; b.onpointercancel = los;
  b.oncontextmenu = e => { e.preventDefault(); if (e.pointerType !== 'touch' && !stil) rijMenu(b, n, weg); };
  b.onclick = () => { if (stil) { stil = false; return; } fn(b.querySelector('img')); }; return v;
}
const rijen = (r, uit = '', lijstId = '', hoes = '') => { const l = el('div', 'rijen'); r.forEach((n, i) => l.append(rij(n, van => speel([...r], i, { uit, lijstId, van, hoes })))); return l; };
const duur = r => { const m = Math.round(r.reduce((s, n) => s + n.d, 0) / 60); return m < 60 ? m + ' min' : Math.floor(m / 60) + 'u' + String(m % 60).padStart(2, '0'); };
const stil = t => el('p', 'leeg', t);
function opnieuw(e, fn) { const d = el('div', 'leeg'), r = el('div', 'k-rij'); d.append(el('p', '', e.message[0].toUpperCase() + e.message.slice(1) + '.')); r.style.marginTop = '14px'; if (e.code === 'api') r.append(knop(null, 'Aanzetten in Google Cloud', () => open(YTM.apiLink, '_blank', 'noopener'), '')); r.append(knop(null, e.code === 'login' ? 'Inloggen' : 'Opnieuw proberen', async () => { try { if (!YTM.geldig()) await YTM.inlog(); fn(); } catch (f) { meld(f.message); } }, '')); d.append(r); return d; }
const terugB = () => {
  if (st.lijst && st.omslag === st.lijst) { st.omslag = null; vulBieb(); return; }
  if (thuis() && st.kies) { st.kies = false; vulKop(); vulBieb(); return; }
  const a = st.zoek == null && st.lijst && bieb.querySelector('.lkop .vak')?.getBoundingClientRect(), l = st.lijst; if (st.zoek != null) st.zoek = null; else if (st.lijst) st.lijst = null; else st.mix = null; vulKop(); vulBieb();
  const e = a?.width && plankOp ? rek.stuk(l) : null, b = e?.getBoundingClientRect(); if (b?.width) beweeg(e, [{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width})` }, { transformOrigin: '0 0', transform: 'none' }], 280);
};
const opent = (l, a) => { st.lijst = l; laadLijst(l); vulKop(); vulBieb(); if (a) groei(a); };

function vulKop() {
  const h = el('header', 'kop'), w = el('div', 'w'), zoekt = st.zoek != null, dieper = st.lijst || st.mix || (st.kies && !zoekt) || (zoekt && !pc);
  const veld = () => { const f = el('form'), v = el('label', 'k-veld zoek'), i = el('input'), x = el('button', 'k-leeg'); f.style.cssText = pc ? 'flex:0 1 320px' : 'flex:1'; i.type = 'search'; i.placeholder = 'Zoek een nummer'; i.setAttribute('aria-label', 'Zoek een nummer'); i.value = st.zoek || ''; i.id = 'zoek'; x.type = 'button'; x.append(icoon('kruis')); x.setAttribute('aria-label', 'Wissen'); x.onclick = () => { i.value = ''; i.oninput(); i.focus(); }; i.oninput = () => { st.zoek = i.value || (pc ? null : ''); vulBieb(); }; f.onsubmit = e => { e.preventDefault(); zoekYT(); }; v.append(icoon('zoek'), i, x); f.append(v); return f; };
  if (dieper) h.append(knop('terug', 'Terug', terugB)); else if (J) h.append(knop('terug', 'Terug naar de journal', () => J.dicht())); else h.style.paddingLeft = pc ? '28px' : '16px';
  if (!pc && zoekt) h.append(veld()); else {
    const g = st.lijst ? st.lijst.r?.length ?? st.lijst.aantal : st.mix ? st.mix.van.size : bib.lijsten && inRek().filter(l => !l.graag).length;
    w.append(el('b', '', st.mix && !st.lijst ? (g === 1 ? 'lijst' : 'lijsten') : st.lijst ? (g === 1 ? 'nummer' : 'nummers') : g === 1 ? 'afspeellijst' : 'afspeellijsten'), el('span', 'k-klein', st.lijst ? st.lijst.n : st.mix ? 'Mixtape' : 'Muziek')); if (g != null) h.append(el('span', 'k-cijfer', g)); h.append(w); if (thuis() && bib.lijsten?.length) h.append(knop('steen', 'Verrassing', () => { if (st.raster) { st.raster = false; vulKop(); vulBieb(); } setTimeout(verras, 60); }), knop(st.raster ? 'rek' : 'raster', st.raster ? 'Als rek' : 'Alles naast elkaar', () => { st.raster = !st.raster; bewaar.zet('raster', st.raster); vulKop(); vulBieb(); })); h.append(pc ? veld() : knop('zoek', 'Zoeken', () => { st.zoek = ''; vulKop(); vulBieb(); app.querySelector('#zoek').focus(); }, 'rond'));
  }
  hoofd.replaceWith(h); hoofd = h; podium(); nest();
}
async function zoekYT() {
  const q = (st.zoek || '').trim(); if (!q || (bib.yt?.q === q && !bib.yt.fout)) return;
  const deze = bib.yt = { q }; vulBieb(true);
  try { deze.r = await YTM.zoek(q); } catch (e) { deze.fout = e; } if (bib.yt === deze && st.zoek != null) vulBieb(true);
}
const gekend = () => { const M = new Map(); for (const l of [...(bib.lijsten || []), bib.graag]) for (const n of l?.r || []) M.set(n.id, n); return [...M.values()]; };
function laadLijst(l) {
  if (l.graag) return Promise.resolve(bib.graag?.p).catch(() => {});
  if (l.r) return l.p; l.r = []; l.bezig = true; l.fout = null;
  return l.p = YTM.nummers(l.id, D => { l.r.push(...D); if (st.lijst === l && st.zoek == null) { vulKop(); vulBieb(true); } }).then(x => { l.meer = x.meer; }, e => { l.fout = e; if (!l.r.length) l.r = null; }).then(() => { l.bezig = false; if (st.lijst === l && st.zoek == null) { vulKop(); vulBieb(true); } });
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
    const goed = () => (l.r || []).filter(n => !n.dicht), o = { uit: l.n, lijstId: l.id, hoes: l.h }, s1 = knop('speel', 'Speel', () => speel(goed(), 0, { ...o, van: v }), st.nu ? '' : 'hoofd'), s2 = l.mix ? knop('door', 'Opnieuw mixen', () => { maakMix(); }, 'rond') : knop('door', 'Door elkaar', () => speelDoor(goed(), { ...o, van: v }), 'rond'); s1.disabled = l.bezig || !goed().length; s2.disabled = !l.mix && s1.disabled;
    if (l.mix && !l.id) { const s3 = knop(null, 'Bewaren', () => bewaarMix(l, s3), ''); r.append(s1, s2, s3); } else r.append(s1, s2, knop('uit', 'Lijst openen in YouTube Music', () => { wissel(false); naarYTM('https://music.youtube.com/playlist?list=' + encodeURIComponent(l.id)); }, 'rond')); w.append(el('h2', 'k-titel', l.n), el('span', 'k-klein', l.bezig ? 'Laden…' : l.r ? duur(l.r) + (l.meer ? ', enkel de eerste 500' : '') : ''), r); k.append(v, w); d.push(k); if (!(l.mix && !l.id)) { const s4 = knop('foto', 'Cover kiezen', () => { st.omslag = st.omslag === l ? null : l; vulBieb(); }, 'rond'); s4.setAttribute('aria-pressed', st.omslag === l); s4.dataset.aan = st.omslag === l; r.append(s4); } if (st.omslag === l) d.push(coverKeuze(l)); else if (l.r?.length) d.push(rijen(l.r, l.n, l.id, l.h)); if (l.fout) d.push(opnieuw(l.fout, () => { if (l.graag) laadGraag(); else { l.r = null; laadLijst(l); } vulBieb(); }));
  } else if (st.mix) d.push(...mixScherm()); else {
    if (bib.fout) d.push(opnieuw(bib.fout, laadAlles)); else if (!bib.lijsten) d.push(stil('Laden…')); else if (!bib.lijsten.length) d.push(stil('Je hebt nog geen eigen afspeellijsten.'));
    else if (!st.raster) { plank(); return; }
    else { const g = el('div', 'hoezen'); const uit = leesWeg(); (st.kies ? alleLijsten() : inRek()).forEach(l => { const b = el('button', 'hoes' + (st.nu && st.uit === l.n ? ' nu' : '')), v = vakje(l.h); b.append(v, el('b', '', l.n), el('span', 'k-klein', nummerWoord(l.aantal))); b.onclick = () => { const a = v.getBoundingClientRect(); opent(l, a); }; if (st.kies) { const c = el('span', 'vinkje'); c.append(icoon('vink')); v.append(c); b.setAttribute('aria-pressed', !uit.has(l.id)); b.onclick = () => { uit.has(l.id) ? uit.delete(l.id) : uit.add(l.id); b.setAttribute('aria-pressed', !uit.has(l.id)); zetWeg(uit); vulKop(); }; } g.append(b); }); if (!st.kies) g.prepend(mixTegel()); d.push(kiesBalk(), g); }
  }
  plankOp = ''; bieb.classList.remove('plank'); app.classList.remove('rekt'); bieb.replaceChildren(...d); bieb.scrollTop = houd ? y : 0;
}
// de hoes of cassette waar je op tikte, wordt de grote bovenaan de lijst; op pc schuift de plaat er dan een stuk uit
function groei(a) {
  const v = bieb.querySelector('.lkop .vak'); if (!v) return; const b = v.getBoundingClientRect(); if (!b.width) return;
  beweeg(v, [{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width})` }, { transformOrigin: '0 0', transform: 'none' }], 300);
  const p = v.querySelector('.vinyl'); if (p) beweeg(p, [{ transform: 'translateX(0)' }, { transform: 'translateX(24%) rotate(80deg)' }], 340, { delay: 180, fill: 'backwards' });
}
/* het rek: je lijsten als platen of cassettes. Slepen naar de speler of op Speel drukken = spelen, tikken = openen */
const mixItem = { id: 'mix', n: 'Mixtape', h: '', vast: true };
let gevallen = false, plankOp = '', P2 = null, legt = null;
const rek = MuziekRek({
  rustig: () => rustig.matches,
  maak: x => { const v = x === mixItem ? el('span', 'vak leegv') : vakje(x.h); if (x === mixItem) v.append(icoon('band')); if (x.graag) { const h = el('span', 'zegel'); h.append(icoon('hart')); v.append(h); } return v; },
  breed: (v, W, H) => v === 'plaat' ? Math.min(H * .9, W * .3, 320) : Math.min(W * .74, H * .86 * 1.58, 340),
  midden: x => { P2.t.textContent = x.n; plankTekst(x); const u = x.h || ''; if (P2.sfeer.dataset.u !== u) { P2.sfeer.dataset.u = u; const n = el('i'); if (BEELD.test(u)) n.style.backgroundImage = `url("${u}")`; P2.sfeer.append(n); beweeg(n, [{ opacity: 0 }, { opacity: 1 }], 500); while (P2.sfeer.children.length > 3) P2.sfeer.firstChild.remove(); setTimeout(() => { while (P2.sfeer.lastChild === n && n.previousSibling) n.previousSibling.remove(); }, 520); } navigator.userActivation?.hasBeenActive && navigator.vibrate?.(4); },
  tik: (x, e) => { if (x === mixItem) openMix(); else opent(x, e.getBoundingClientRect()); },
  lang: (x, e) => menuVast(e, [['Speel', () => speelLijst(x, false, e)], ['Door elkaar', () => speelLijst(x, true, e)], ['Nummers bekijken', () => opent(x, e.getBoundingClientRect())], ['Niet in het rek tonen', () => setTimeout(uitRek, 200, x)]]),
  laag: () => S.el.hidden ? app : S.el,
  doel: (x, y) => { const d = doelVak(); if (!d) return false; const r = d.getBoundingClientRect(), op = r.width && x > r.left - 20 && x < r.right + 20 && y > r.top - 20 && y < r.bottom + 40; d.classList.toggle('raak', op); return op; },
  neem: () => { app.classList.add('neemt'); draai(); },
  plek: () => { const e = S.el.hidden ? P2.gleuf.querySelector('.kast-vak') : S.plaat, r = e.getBoundingClientRect(); return r.width ? r : null; },
  rol: p => { if (P2?.as && !st.nu && !rustig.matches) for (const w of P2.as) w.style.transform = `rotate(${-p * 150}deg)`; },   // de lege spoelen draaien mee terwijl je bladert laat: () => klaarSlepen(),
  leg: async (x, e) => { try { await speelLijst(x, false, e); } finally { klaarSlepen(); } },
});
const doelVak = () => S.el.hidden ? P2.gleuf : S.el.classList.contains('klein') ? S.el : S.deck, klaarSlepen = () => { app.classList.remove('neemt'); for (const e of app.querySelectorAll('.raak')) e.classList.remove('raak'); draai(); };
function plankTekst(x) {
  const thuisbank = !pc && !st.nu ? P2.toets : P2.onder; if (P2.knoppen.parentNode !== thuisbank) thuisbank.append(P2.knoppen);
  P2.s.textContent = x === mixItem ? 'uit al je lijsten' : legt === x ? 'Laden…' : x.graag && x.bezig && !x.aantal ? 'Laden…' : nummerWoord(x.aantal); const m = x === mixItem, v = !m && !st.nu && legt !== x && laatst();
  if (v && v.uit === x.n) { const b = el('button', 'verder', 'Verder waar je was'); b.onclick = () => verder(x, rek.stuk(x)); P2.s.append(', ', b); }
  rek.merk(l => l !== mixItem && l.n === (st.nu ? st.uit : komt));
  P2.knoppen.replaceChildren(...(m ? [knop('band', 'Mixtape maken', openMix, 'hoofd')] : [knop('door', 'Door elkaar', () => speelLijst(x, true, rek.stuk(x)), 'rond'), knop('speel', 'Speel', () => speelLijst(x, false, rek.stuk(x)), st.nu ? '' : 'hoofd'), knop('lijst', 'Nummers bekijken', () => opent(x, rek.stuk(x).getBoundingClientRect()), 'rond')]));
}
async function speelLijst(l, door, van) {
  if (legt) return; const hier = van?.getBoundingClientRect(), img = van?.querySelector('img')?.src;
  if (!l.r || l.bezig) { legt = l; if (plankOp) plankTekst(rek.nu()); await laadLijst(l); legt = null; if (plankOp) plankTekst(rek.nu()); }
  const r = (l.r || []).filter(n => !n.dicht); if (!r.length) { if (l.fout) meldFout('Deze lijst laadt niet', l.fout); else meld('Hier staat niets in dat kan spelen'); if (l.fout && !l.graag) l.r = null; return; }
  const o = { uit: l.n, lijstId: l.id, hoes: l.h, van: hier && { getBoundingClientRect: () => hier, matches: () => false, querySelector: () => ({ src: img || l.h }) } }; if (door) speelDoor(r, o); else speel(r, 0, o);
}
// het rek draait rond en stopt bij een lijst die je niet zelf kiest, door elkaar geschud
async function verras() { const K = inRek().filter(l => l.aantal && l.n !== st.uit); if (!K.length || rek.bezig() || legt) return; const l = K[Math.floor(Math.random() * K.length)]; await rek.draai(l); if (plankOp) speelLijst(l, true, rek.stuk(l)); }
// de lege cassettespeler onderaan op gsm: luidsprekers, een vak met een open klep, en de toetsen
function bouwKast(k) {
  const vak = el('div', 'kast-vak'), as = cassette('', ''), N = as.namespaceURI, v = document.createElementNS(N, 'svg'); v.setAttribute('viewBox', '0 0 158 100'); v.setAttribute('class', 'assen'); P2.as = as.wiel; for (const w of as.wiel) v.append(w);
  vak.append(v, el('span', 'k-klein', 'Sleep een cassette hierheen'), el('div', 'glas')); const boven = el('div', 'kast-boven'); boven.append(el('i', 'rooster'), vak, el('i', 'rooster')); k.append(boven, P2.toets = el('div', 'kast-toetsen'));
}
function plank() {
  const X = [mixItem, ...inRek()], sleutel = st.vorm + X.map(x => x.id + x.h).join(); if (plankOp === sleutel) { plankTekst(rek.nu()); return; }
  if (rek.bezig() && plankOp) return;   // niet hertekenen terwijl je iets vasthoudt
  const was = plankOp && rek.nu(), hier = plankOp ? rek.index() : 2; let i = X.findIndex(x => (was ? x === was : x.n === (st.uit || laatst()?.uit))); if (i < 0) i = Math.min(hier, X.length - 1);
  P2 = { sfeer: el('div', 'sfeer'), t: el('h2', 'k-titel'), s: el('span', 'k-klein'), knoppen: el('div', 'k-rij'), gleuf: el('div', 'gleuf') }; const w = P2.onder = el('div', 'rek-onder'); w.append(P2.t, P2.s, P2.knoppen); bouwKast(P2.gleuf);
  plankOp = sleutel; bieb.classList.add('plank'); app.classList.add('rekt'); bieb.replaceChildren(P2.sfeer, rek.host, w, P2.gleuf); bieb.scrollTop = 0; rek.zet(X, st.vorm, i); plankTekst(rek.nu()); if (!gevallen) { gevallen = true; rek.val(); }
}
// het podium: op pc staat de draaitafel op het thuisscherm groot in het midden. Het beeld van YouTube verhuist enkel met CSS
function podium() {
  const wil = pc && vorm === 'groot' && thuis() && !st.raster && !!bib.lijsten?.length && innerWidth >= 1040 && innerHeight >= 600; if (wil === app.classList.contains('podium')) return;
  const E = [S.deck, S.beeld, S.wat], voor = E.map(e => e.getBoundingClientRect()); app.classList.toggle('podium', wil); S.el.classList.toggle('leeg', !st.nu); S.el.hidden = !st.nu && !wil; draai();
  E.forEach((e, i) => { const a = voor[i], b = e.getBoundingClientRect(); if (a.width && b.width) beweeg(e, [{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${i === 2 ? 1 : a.width / b.width})` }, { transformOrigin: '0 0', transform: 'none' }], 320); });
}
/* mixtape: kies hoe lang en uit welke lijsten, en neem op */
const GRAAG = 'graag';
function mixTegel() { const b = el('button', 'hoes tape'), v = el('span', 'vak leegv'); v.append(icoon('band')); b.append(v, el('b', '', 'Mixtape'), el('span', 'k-klein', 'uit al je lijsten')); b.onclick = openMix; return b; }
function openMix() { const m = bewaar.lees('mix', {}), alle = inRek().map(l => (l.graag ? GRAAG : l.id)), van = (m.van || alle).filter(x => alle.includes(x)); st.mix = { min: m.min || 60, van: new Set(van.length ? van : alle) }; vulKop(); vulBieb(); }
function mixScherm() {
  const m = st.mix, s = el('div', 'k-seg lengte'), g = el('div', 'hoezen'), k = el('div', 'mixk'), neem = knop(null, 'Opnemen', () => maakMix(neem), 'hoofd');
  [30, 60, 90].forEach(x => { const b = el('button', '', 'C' + x); b.setAttribute('aria-label', x + ' minuten'); b.setAttribute('aria-pressed', m.min === x); s.append(b); });
  const zet = () => { neem.disabled = !m.van.size; };
  for (const l of inRek().map(l => (l.graag ? { id: GRAAG, n: l.n, h: l.h } : l))) { const b = el('button', 'hoes'), v = vakje(l.h), c = el('span', 'vinkje'); c.append(icoon('vink')); v.append(c); b.setAttribute('aria-pressed', m.van.has(l.id)); b.append(v, el('b', '', l.n)); b.onclick = () => { m.van.has(l.id) ? m.van.delete(l.id) : m.van.add(l.id); b.setAttribute('aria-pressed', m.van.has(l.id)); zet(); vulKop(); }; g.append(b); }
  zet(); k.append(s, neem); requestAnimationFrame(() => K.segment(s, b => { m.min = +b.textContent.slice(1); })); return [k, g];
}
async function maakMix(b) {
  const m = st.mix; if (!m) return; if (b) { b.disabled = true; b.textContent = 'Opnemen…'; } bewaar.zet('mix', { min: m.min, van: [...m.van] });
  try {
    const delen = []; for (const l of bib.lijsten) if (m.van.has(l.id)) { if (!l.r || l.bezig) { const x = await YTM.nummers(l.id); if (!l.bezig) { l.r = x.r; l.meer = x.meer; } delen.push(...x.r); } else delen.push(...l.r); }
    if (m.van.has(GRAAG)) delen.push(...(bib.graag?.r || []));
    const r = Mix.band(delen, m.min, { gehoord }); if (!r.length) throw new Error('er past niets in deze lijsten');
    if (st.mix !== m) return; st.lijst = { mix: true, id: '', n: 'Mixtape C' + m.min, h: r[0].h, r, aantal: r.length }; vulKop(); vulBieb();
    [...bieb.querySelectorAll('.vg')].slice(0, 12).forEach((x, i) => beweeg(x, [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], 320, { delay: i * 35, fill: 'backwards' }));
  } catch (e) { meldFout('Opnemen lukt niet', e); if (b) { b.disabled = false; b.textContent = 'Opnemen'; } }
}
async function bewaarMix(l, b) {
  b.disabled = true; const d = new Date(), naam = `${l.n}, ${d.getDate()} ${['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'][d.getMonth()]}`, klaar = id => { l.id = id; l.n = naam; if (st.uit.startsWith('Mixtape') && st.bron?.[0] === l.r[0]) st.lijstId = id; bib.lijsten.unshift({ id, n: naam, h: l.h, aantal: l.r.length, r: l.r }); };
  try { klaar(await YTM.maakLijst(naam, l.r.map(n => n.id), n => { b.textContent = `${n} van ${l.r.length}`; })); if (st.lijst === l) { vulKop(); vulBieb(true); } meld('Staat in YouTube Music'); }
  catch (e) { if (e.lijst) { meld(`Maar ${e.gelukt} van ${l.r.length} nummers bewaard: ${e.message}`); l.r = l.r.slice(0, e.gelukt); l.aantal = e.gelukt; klaar(e.lijst); if (st.lijst === l) { vulKop(); vulBieb(true); } } else { meldFout('Bewaren lukt niet', e); b.disabled = false; b.textContent = 'Bewaren'; } }
}
// lijsten die je niet in het rek wil: we bewaren enkel hun code, dus een nieuwe lijst komt er vanzelf bij
const leesWeg = () => { try { return new Set(JSON.parse(J ? J.weg() : localStorage.getItem('muziek-weg')) || []); } catch { return new Set(); } };
const zetWeg = w => { const v = JSON.stringify([...w]); try { J ? J.weg(v) : localStorage.setItem('muziek-weg', v); } catch {} };
const alleLijsten = () => [graagL, ...(bib.lijsten || [])], inRek = () => { const w = leesWeg(); return alleLijsten().filter(l => !w.has(l.id)); };
function uitRek(l) { const w = leesWeg(); w.add(l.id); zetWeg(w); vulKop(); vulBieb(true); meld(`"${kort(l.n)}" staat niet meer in je rek`, 'Terug', () => { const x = leesWeg(); x.delete(l.id); zetWeg(x); vulKop(); vulBieb(true); }); }
function kiesBalk() {
  const k = el('div', 'mixk'); if (st.kies) k.append(el('span', 'k-klein', 'Tik aan wat er in je rek mag staan.'), knop('vink', 'Klaar', () => { st.kies = false; vulKop(); vulBieb(); }, 'hoofd'));
  else k.append(knop('vink', 'Kies wat in je rek staat', () => { st.kies = true; vulKop(); vulBieb(); }, '')); return k;
}
const thuis = () => !st.lijst && !st.mix && st.zoek == null;
async function laadGraag() {
  const g = bib.graag = { r: [], bezig: true }, klaar = () => { stand(); if (st.zoek == null && (st.lijst === graagL || thuis())) { vulKop(); vulBieb(true); } }; klaar();
  try { await (g.p = YTM.graag(D => { g.r.push(...D); D.forEach(n => bib.graagIds.add(n.id)); klaar(); })); } catch (e) { g.fout = e; } g.bezig = false; klaar();
}
async function laadAlles() {
  haalFotos();
  bib.fout = null; bib.lijsten = null; if (thuis()) { vulKop(); vulBieb(); }
  try { bib.lijsten = (await YTM.lijsten()).map(l => { l.h0 = l.h; Object.defineProperty(l, 'h', { get: () => omslagVan(l), enumerable: true }); return l; }); } catch (e) { bib.fout = e; } if (thuis()) { vulKop(); vulBieb(); }
  if (!bib.fout) { laadGraag(); }
}

function toon(nieuw) {
  app.classList.toggle('speelt', !!st.nu); app.classList.toggle('stilte', !st.nu);
  if (nieuw) { plankOp = ''; app.querySelector('.zicht')?.remove(); const z = el('div', 'zicht'); hoofd = el('div'); bieb = el('div', 'bieb rolt'); z.append(hoofd, bieb); app.prepend(z); vulKop(); vulBieb(); }
  else vulBieb(true);
  S.el.classList.toggle('klein', vorm === 'klein' || (!pc && !st.groot)); nest(); if (schuif) requestAnimationFrame(() => schuif.meet());
}
function maat() { const V = J ? parent : window; if (!innerWidth || vorm !== 'groot') return; const p = V.innerWidth >= 820 && V.innerHeight >= 500; if (p === pc && hoofd) { podium(); return; } pc = p; st.vorm = p ? 'plaat' : 'cassette'; app.classList.toggle('pc', p); app.classList.toggle('gsm', !p); app.classList.toggle('cassette', !p); if (S.schijf && st.nu) { st.kant = kant().nr; vulVorm(); sec = -1; draai(); } if (hoofd) toon(true); }
function ingelogd(z) { z?.remove(); toon(true); laadAlles(); herstel(); maakSpeler().then(p => { P = p; }, () => {}); YTM.klaar().catch(() => {}); }
// de journal vernieuwt de toegang als je Muziek opent; was er iets misgelopen, dan laden de lijsten nu
window.muziekToegang = t => { if (!YTM.neem(t)) return; const z = app.querySelector('.inlog'); if (z) ingelogd(z); else if (bib.fout) laadAlles(); };
function login() {
  if (YTM.hervat()) { ingelogd(); return; }
  const z = el('div', 'inlog'), b = knop(null, 'Inloggen met Google', async () => { b.disabled = true; try { await YTM.inlog(); ingelogd(z); } catch (e) { p.textContent = e.message[0].toUpperCase() + e.message.slice(1) + '.'; } b.disabled = false; }, 'hoofd');
  const p = el('p', '', 'Log in om je afspeellijsten van YouTube Music te zien.'); if (J) { const t = knop('terug', 'Terug naar de journal', () => J.dicht()); t.classList.add('weg'); z.append(t); } b.disabled = true; const beeld = pc ? el('span', 'vinyl') : el('span', 'casl'); if (!pc) beeld.append(cassette('', 'Mijn muziek')); z.append(beeld, el('h1', 'k-titel', 'Muziek'), p, b); z.querySelector('h1').style.margin = 0; app.prepend(z);
  YTM.klaar().then(() => { b.disabled = false; }, e => { p.textContent = e.message + '. Herlaad de pagina.'; });
  const wacht = J?.vernieuw?.(); if (wacht) { const zin = p.textContent; p.textContent = 'Even aanmelden bij Google…'; wacht.then(t => { if (!t && p.textContent.startsWith('Even')) p.textContent = zin; }); }
}

/* samen met de journal */
// de terugknop en Escape sluiten eerst wat hier openstaat
const open1 = () => [...document.querySelectorAll('.k-dek')].pop(), spelerOpen = () => !pc && !!st.nu && st.groot;
const diep = () => !!(open1() || spelerOpen() || st.lijst || st.mix || st.kies || (!pc && st.zoek != null));
function terug() { const d = open1(); if (d) d.click(); else if (spelerOpen() && st.open) klapLijst(false); else if (spelerOpen()) { st.groot = false; toon(); } else if (diep()) terugB(); }
let nestT = 0; function nest() { if (!J) return; clearTimeout(nestT); nestT = setTimeout(() => J.nest(diep()), 60); }
window.muziekNest = nest; window.muziekTerug = () => { terug(); setTimeout(nest, 350); };
// groot = volledig scherm, klein = het venstertje in de hoek op pc, dicht = weg (dan mag er van YouTube ook niets spelen)
let rolY = 0;
window.muziekVorm = v => {
  if (v === vorm) return; if (vorm === 'groot' && bieb) rolY = bieb.scrollTop; landen(); begin1(); vorm = v;
  if (v === 'dicht') { wissel(false); return; }
  app.classList.toggle('mini', v === 'klein'); app.classList.toggle('pc', pc && v !== 'klein'); app.classList.toggle('gsm', !pc || v === 'klein'); S.el.classList.toggle('klein', v === 'klein' || (!pc && !st.groot));
  if (v === 'groot') { maat(); if (bieb) bieb.scrollTop = rolY; if (schuif) requestAnimationFrame(() => schuif.meet()); }
  sec = -1; if (st.nu) draai();
};
const donker = matchMedia('(prefers-color-scheme: dark)'), thema = () => {
  const R = document.documentElement; if (!J) { R.dataset.theme = donker.matches ? 'antraciet' : 'creme'; return; }
  const o = parent.document.documentElement, c = parent.getComputedStyle(o); R.dataset.theme = o.hasAttribute('data-nacht') ? 'antraciet' : 'creme';   // in de journal volgen de kleuren de zon
  for (const x of ['--paper', '--put']) R.style.setProperty(x, c.getPropertyValue(x)); R.style.setProperty('--veilig-b', c.getPropertyValue('--safe-top')); R.style.setProperty('--veilig-o', c.getPropertyValue('--safe-bot'));
};
thema(); if (J) { new MutationObserver(thema).observe(parent.document.documentElement, { attributes: true, attributeFilter: ['data-nacht', 'style'] }); new MutationObserver(nest).observe(document.body, { childList: true }); } else donker.addEventListener('change', thema);
bouwSpeler(); app.append(S.el); maat(); addEventListener('resize', maat); login();
if (J) addEventListener('keydown', e => { if (e.key !== 'Escape' || e.repeat || e.defaultPrevented || open1()) return; if (e.target.tagName === 'INPUT' && e.target.value) { e.target.value = ''; e.target.oninput?.(); return; } if (diep()) terug(); else J.dicht(); }, true);
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || (e.key === ' ' && e.target.tagName === 'BUTTON') || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.k-pop')) return; if (plankOp && /Arrow(Left|Right)/.test(e.key)) { e.preventDefault(); rek.stap(e.key === 'ArrowRight' ? 1 : -1); return; } if (plankOp && e.key === 'ArrowDown' && !rek.nu().vast) { e.preventDefault(); speelLijst(rek.nu(), false, rek.stuk(rek.nu())); return; } if (plankOp && e.key === 'Enter' && e.target.tagName !== 'BUTTON') { rek.tikMidden(); return; } if (e.key === ' ') { e.preventDefault(); wissel(); } if (!st.nu || (plankOp && /Arrow(Left|Right)/.test(e.key))) return; if (e.key === 'ArrowRight') stap(1); if (e.key === 'ArrowLeft') stap(-1); if (e.key === 's') zetDoor(!st.door); if (e.key === 'h') hartje(); if (e.key === 'e') uitwerpen(); if (/Arrow(Up|Down)/.test(e.key) && P?.getVolume) { e.preventDefault(); P.setVolume(Math.max(0, Math.min(100, P.getVolume() + (e.key === 'ArrowUp' ? 5 : -5)))); } });
}
