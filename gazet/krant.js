{
const $ = s => document.querySelector(s), root = document.documentElement, app = $('#app'), krant = $('#krant'), tafel = $('#tafel');
const rust = matchMedia('(prefers-reduced-motion:reduce)').matches;
const J = parent.journalApp.gazet;   // de journal eronder: editie, knipsels, kleur en plaats op de plank
let N, S, n; const puz = Puzzels(krant, esc, () => omWeg()); const neem = k => { N = k; S = N.stukken; n = N.bladen.length; puz.zet(N.puzzels, N.dag); }; neem(J.editie());
const RAND = J.rand(), BALK = 52 + RAND.top;
app.style.setProperty('--balk', BALK + 'px'); app.style.setProperty('--onder', RAND.onder + 'px');
let nu = 0, dubbel = null, vellen = [], bezig = 0, tp;
/* ---- bladen ---- */
const art = (id, groot, o = {}) => { const a = S[id]; return `<article class="art ${groot ? 'groot' : ''}" data-id="${id}" style="${o.stijl || ''}"><h3><button>${esc(a.kop)}</button></h3>${groot ? plaat(a) : ''}${a.cijfers && groot ? cijfers(a.cijfers) : ''}${groot ? `<p class="bron">Bron: ${esc(a.bron)}</p>` : ''}<div class="t"><p>${esc(a.tekst.join(' '))}</p></div></article>`; };
const rest = (ids, r = 1) => ids.length ? `<div class="rest" style="--r:${r}">${ids.map(i => art(i)).join('')}</div>` : '';
const kop = i => `<div class="kopje ${i % 2 ? 'links' : ''}"><span>${i + 1}</span><b>${esc(N.bladen[i][0])}</b><span>${esc(N.datum)}</span></div>`;
const kort = () => `<section class="kort minder"><h3>En ook nog</h3>${N.kort.map(k => `<a href="${esc(veilig(k[2]))}" target="_blank" rel="noopener"><b>${esc(k[0])}</b><span>${esc(k[1])}</span></a>`).join('')}</section>`;
const weer = () => { const w = N.weer; if (!w) return ''; const m = Math.max(.1, ...w.regen); return `<section class="weer"><h3>Morgen in ${esc(w.plek)}</h3><p>${esc(w.tekst)}</p><div class="minder"><div class="regen" role="img" aria-label="Regen per uur">${w.regen.map(v => `<i style="height:${v / m * 100}%"></i>`).join('')}</div><div class="uren"><span>${+w.van}u</span><span>regen per uur</span><span>${+w.van + w.regen.length - 1}u</span></div></div></section>`; };
const net = ids => `<div class="net">${ids.map(i => { const a = S[i]; return `<article class="art" data-id="${i}"><b>${esc(a.uur)}</b><h3><button>${esc(a.kop)}</button></h3><div class="t"><p>${esc(a.tekst.join(' '))}</p></div></article>`; }).join('')}</div>`;
const uit = () => `<section class="uit"><h3>Nog open</h3>${N.uit.map(u => `<a href="${esc(veilig(u[2]))}" target="_blank" rel="noopener"><b>${esc(u[0])}</b><span>${esc(u[1])}</span></a>`).join('')}</section>`;
const inh = () => { let p = 0; return `<nav class="inh" aria-label="In deze krant">${N.bladen.map((b, j) => !j || puz.is(b[2]) && p++ ? '' : `<button data-naar="${j}">${puz.is(b[2]) ? 'Puzzels' : esc(b[0])}<i>${j + 1}</i></button>`).join('')}</nav>`; };
function blad(i) { const [naam, ids, soort] = N.bladen[i], [een, ...meer] = ids, w = N.weer || {};
  if (i === 0 && N.weekend) return `<div class="vk omslag"><header class="titel"><h1>${esc(N.naam)}</h1></header><div class="datum"><span>${esc(N.lang)}</span><b>Weekendeditie</b></div><div class="vak">${art(een, 1, { stijl: '--g:2.9;--b:66%' })}${rest(meer)}</div>${inh()}</div>`;
  if (i === 0) return `<div class="vk voor"><header class="titel"><p class="oor"><b>Morgen</b><br>${esc(w.graden || '')}<br>${esc(w.kort || '')}</p><h1>${esc(N.naam)}</h1><p class="oor"><b>In deze krant</b><br>${n} bladzijden,<br>dan is het uit</p></header><div class="datum"><span>${esc(N.lang)}</span><span>${esc(N.nr)}</span></div><div class="vak">${art(een, 1, { stijl: '--b:46%' })}${rest(meer)}</div>${inh()}</div>`;
  if (soort === 'net') return `<div class="vk">${kop(i)}${net(ids)}</div>`;
  if (puz.is(soort)) return `<div class="vk">${kop(i)}${puz.html(soort)}${i === n - 1 ? `<p class="einde">${esc(N.slot)}</p>` : ''}</div>`;
  if (soort === 'recept') return `<div class="vk recept">${kop(i)}${art(een, 1, { stijl: '--b:70%' })}${kook(S[een])}</div>`;
  if (soort === 'uit') return `<div class="vk">${kop(i)}${art(een, 1, { stijl: '--b:50%' })}${uit()}</div>`;
  if (i === n - 1) return `<div class="vk">${kop(i)}${art(een, 1, { stijl: '--b:50%' })}${weer()}<p class="einde">${esc(N.slot)}</p></div>`;
  return `<div class="vk">${kop(i)}${art(een, 1, { stijl: `--g:${(meer.length > 1 ? 1.75 : meer.length ? 2.3 : 1)};--b:${meer.length ? 48 : 52}%` })}${rest(meer)}${soort === 'kort' ? kort() : ''}</div>`; }
for (const s of ['load', 'error']) app.addEventListener(s, e => { const i = e.target, f = i.closest?.('.plaat'); if (i.tagName !== 'IMG' || !f || i.closest('.om')) return; if (s === 'load') f.classList.add('ja'); else if (f.classList.contains('enkel')) f.remove(); else { i.remove(); f.querySelector('figcaption').remove(); } const bl = i.closest('.vel .blad'); if (bl) { vuil.add(bl); clearTimeout(tp); tp = setTimeout(() => { frisNu(); klaarLeg(); if (thuis && vk) vouwMaak(); }, 60); } }, true);
/* ---- vellen: op gsm één blad per vel, op pc voor- en achterkant ---- */
function bouw() { stop(); const W = tafel.clientWidth, d = W >= 900 && W > app.clientHeight; const R = .7, H0 = app.clientHeight - BALK - RAND.onder - (d ? 22 : 12), bw = Math.round(d ? Math.min((W - 72) / 2, H0 * R, 860)   : W < 560 ? W - 20 : Math.min(W - 48, H0 * R)), H = d || W >= 560 ? Math.min(H0, Math.round(bw / R)) : H0;   // R: breedte op hoogte van een krantenblad
  if (d !== dubbel) { dubbel = d; app.classList.toggle('dubbel', d); vellen = [];
    krant.innerHTML = Array.from({ length: d ? n / 2 : n }, (_, v) => d ? `<div class="vel"><div class="blad" data-b="${2 * v}">${blad(2 * v)}</div><div class="blad achter" data-b="${2 * v + 1}">${blad(2 * v + 1)}</div></div>` : `<div class="vel"><div class="blad" data-b="${v}">${blad(v)}</div><div class="blad achter"></div></div>`).join(''); vellen = [...krant.children]; }
  omWeg(); BW = bw; BH = H; for (const e of [krant, vouw]) { e.style.setProperty('--bw', bw + 'px'); e.style.setProperty('--sch', Math.max(1, bw / 700)); e.style.setProperty('--bh', H + 'px'); } krant.style.top = (H0 - H) / 2 + 'px'; app.classList.toggle('breed', bw >= 600); app.classList.toggle('klein', H < 690); pas(); leg(); if (thuis) vouwMaak(); }
/* elke tekst wordt op een woord afgebroken zodat hij juist in zijn kolommen past */
/* enkel wat je ziet wordt meteen gedaan, de andere bladen een voor een als de telefoon niets anders doet */
const vuil = new Set();
function pas() { krant.querySelectorAll('.vel .blad').forEach(b => vuil.add(b)); frisNu(); klaarLeg(); if (thuis && vk) vouwMaak(); }
const frisNu = () => { const s = stand(); fris(voor(s)); fris(achter(s - 1)); };
function fris(bl) { if (!bl || !vuil.delete(bl)) return; if (om && (om.vb === bl || om.ab === bl)) omWeg(); const T = [...bl.querySelectorAll('.t')].map(t => ({ p: t.firstChild, lh: parseFloat(getComputedStyle(t).lineHeight), h: t.clientHeight, vol: S[t.parentNode.dataset.id].tekst.join(' ') }));
  for (const { p, lh, h, vol } of T) { const r = Math.floor((h + 1) / lh); p.hidden = r < 1; if (r < 1) continue; p.style.height = r * lh + 'px'; p.classList.toggle('hoofd', r > 3); const past = () => p.scrollWidth <= p.clientWidth + 2 && p.scrollHeight <= p.clientHeight + lh * .4; p.textContent = vol; if (past()) continue; const w = vol.split(' '), zet = m => p.textContent = w.slice(0, m).join(' ') + ' …';
    let a = 0, b = w.length, m = Math.round(b * Math.min(p.clientWidth / p.scrollWidth, p.clientHeight / p.scrollHeight)), d = 3; /* eerst schatten, dan rond die plek zoeken */
    while (b - a > 1) { m = Math.max(a + 1, Math.min(b - 1, m)); zet(m); if (past()) { a = m; m = b < w.length ? a + b >> 1 : a + d; } else { b = m; m = a > 0 ? a + b >> 1 : b - d; } d *= 2; }
    p.hidden = a < 4; p.textContent = w.slice(0, a).join(' ').replace(/[,.:;]$/, '') + ' …'; }
  bl.querySelectorAll('canvas').forEach(c => { const m = c.clientWidth + 'x' + c.clientHeight; if (c._m !== m) { c._m = m; raster(c); } }); }
/* ---- omslaan: het blad buigt over een schuine lijn, de rand gaat voorop en de rug volgt ---- */
let BW = 0, BH = 0, om = null, T = null, rij = 0;
const kl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), glad = u => u * u * (3 - 2 * u), LOS = .62, KIJK = [-.42, -.24, .87];
const stof = i => dubbel ? Math.ceil(i / 2) : i, stand = () => stof(nu), max = () => dubbel ? n / 2 : n - 1;
const voor = s => vellen[s]?.children[0], achter = s => dubbel ? vellen[s]?.children[1] : null;
function omWeg() { if (T) return; om?.el.remove(); om = null; }
/* wat plat ligt: links de achterkant van vel l, rechts de voorkant van vel r */
function plat(l, r) { fris(voor(r)); fris(achter(l)); vellen.forEach((v, i) => { const R = i === r, L = dubbel && i === l; v.style.transform = L ? 'rotateY(-180deg)' : ''; v.children[0].style.visibility = R ? 'visible' : 'hidden'; v.children[1].style.visibility = L ? 'visible' : 'hidden'; v.children[0].inert = !R; v.children[1].inert = !L; }); }
const schuif = s => !dubbel ? 0 : s <= 0 ? 0 : s >= max() ? 100 : 50;
function leg() { if (T) return; const s = stand(); plat(s - 1, s); krant.style.transform = `translateX(${schuif(s)}%)`; krant.style.setProperty('--le', s > 0 ? 1 : 0); krant.style.setProperty('--re', s < max() ? 1 : 0); $('#waar').textContent = nu ? N.bladen[nu][0] : N.weekend ? 'Weekendeditie' : ''; klaarLeg(); }
/* het volgende blad ligt al klaar, zodat omslaan meteen begint */
const later = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 900 }) : f => setTimeout(f, 200); let kt;
function klaarLeg() { clearTimeout(kt); if (rust) return; kt = setTimeout(() => later(() => { const s = stand(); if (T || !BW) return; const bl = [voor(s + 1), achter(s), voor(s - 1), achter(s - 2), ...vuil].find(b => vuil.has(b)); if (bl) { fris(bl); klaarLeg(); } else if (s < max()) maak(voor(s), achter(s)); }), vuil.size ? 30 : 260); }
function maak(vb, ab) { fris(vb); fris(ab); if (om && om.vb === vb && om.ab === ab) return om; om?.el.remove(); const M = dubbel ? 12 : 9, el = document.createElement('div'); el.className = 'om'; el.setAttribute('aria-hidden', 'true'); el.inert = true; const st = [];
  const kopie = b => { const k = b.cloneNode(true); k.style.visibility = ''; k.inert = false; k.classList.add('kop'); return k; }, vk = kopie(vb), ak = ab ? kopie(ab) : null, vc = [...vb.querySelectorAll('canvas')], ac = ab ? [...ab.querySelectorAll('canvas')] : [];
  const kant = (k, bron, rug) => { const d = document.createElement('div'); d.className = 'kant' + (rug ? ' rug' : ''); let b; if (k) { b = k.cloneNode(true); b.querySelectorAll('canvas').forEach((c, i) => { if (!bron[i].width) return; c.width = bron[i].width; c.height = bron[i].height; c.getContext('2d').drawImage(bron[i], 0, 0); }); } else { b = document.createElement('div'); b.className = 'blad'; } const s = document.createElement('i'), z = document.createElement('i'); s.className = z.className = 'donk'; d.append(b, s, z); return { d, b, s, z }; };
  for (let i = 0; i < M; i++) { const e = document.createElement('div'); e.className = 'strook'; const f = kant(vk, vc), r = kant(ak, ac, 1); e.append(f.d, r.d); el.append(e); st.push({ e, f, r }); }
  const sl = ['re', 'li'].map(k => { const d = document.createElement('div'); d.className = 'slag ' + k; el.append(d); return d; }); krant.append(el); om = { el, st, sl, vb, ab, M }; knip(-.12); return om; }
/* kleurverloop evenwijdig met de vouwlijn; p = plaats op halve hoogte, in px */
const verloop = (w, t, st) => { const h = Math.atan(t), L = w * Math.cos(h) + BH * Math.abs(Math.sin(h)); return `linear-gradient(${90 - h * 180 / Math.PI}deg,${st.map(([k, p]) => `${k} ${((p - w / 2) * Math.cos(h) + L / 2).toFixed(1)}px`).join(',')})`; };
/* t: hoe schuin de vouwlijn staat, hangt af van waar je het blad vastneemt */
function knip(t) { if (om.t === t) return; om.t = t; const { st, M } = om, h = BH / 2, m = Math.abs(t) * h + 8, x = om.x = Array.from({ length: M + 1 }, (_, k) => k === 0 ? 0 : k === M ? BW : m + (BW - 2 * m) * (k - 1) / (M - 2));
  st.forEach((o, k) => { const tl = k ? t : 0, tr = k < M - 1 ? t : 0, L = [x[k] - tl * h - .4, x[k] + tl * h - .4], R = [x[k + 1] - tr * h + .4, x[k + 1] + tr * h + .4], a = Math.floor(Math.min(...L)), b = Math.ceil(Math.max(...R)), w = b - a, p = f => `polygon(${f(L[0])}px 0,${f(R[0])}px 0,${f(R[1])}px 100%,${f(L[1])}px 100%)`;
    for (const [q, f, l] of [[o.f, v => v - a, -a], [o.r, v => w - v + a, -(BW - b)]]) { q.d.style.left = a + 'px'; q.d.style.width = w + 'px'; q.d.style.clipPath = p(f); q.b.style.left = l + 'px'; }
    const D = '#2b1d0a', W0 = 'rgba(43,29,10,0)', l0 = x[k] - a, r0 = x[k + 1] - a, tm = k && k < M - 1 ? t : 0; o.f.s.style.background = verloop(w, tm, [[D, l0], [W0, r0]]); o.f.z.style.background = verloop(w, tm, [[W0, l0], [D, r0]]); o.r.s.style.background = verloop(w, -tm, [[W0, w - r0], [D, w - l0]]); o.r.z.style.background = verloop(w, -tm, [[D, w - r0], [W0, w - l0]]); }); }
const hoek = (g, dir, s) => { const u = dir > 0 ? g : 1 - g, a = 180 * glad(kl(u * (1 + LOS) - LOS * (1 - s))); return dir > 0 ? a : 180 - a; };
const rand = (g, dir) => { let x = 0; for (let k = 0; k < 12; k++) x += BW / 12 * Math.cos(hoek(g, dir, (k + .5) / 12) * Math.PI / 180); return x; };
function teken() { const { g, dir, a, b, golf } = T, { st, x, t, M, sl } = om; let c = new DOMMatrix().translate(0, 0, 1.2), v = 0, hi = 0, lo = 0; const lf = [], lr = [];
  for (let k = 0; k < M; k++) { const s = (k + .5) / M; let f = hoek(g, dir, s); if (golf) f += golf * s * Math.sin(Math.PI * g) * Math.sin(s * 7.5 - g * 9); f = kl(f, 0, 180); if (k === 0) c.rotateAxisAngleSelf(0, 1, 0, -f); else c.translateSelf(x[k], 0).rotateAxisAngleSelf(t, 1, 0, v - f).translateSelf(-x[k], 0); v = f; const o = st[k]; o.e.style.transform = c.toString();
    const l = c.m31 * KIJK[0] + c.m32 * KIJK[1] + c.m33 * KIJK[2]; lf.push(kl((KIJK[2] - l) * .36, 0, .4)); lr.push(kl((KIJK[2] + l) * .3, 0, .4)); const X = c.transformPoint({ x: x[k + 1], y: 0 }).x; hi = Math.max(hi, X); lo = Math.min(lo, X);
    if (!dubbel) { const z = kl((1 - g) / .2); o.f.d.style.opacity = o.r.d.style.opacity = z; } }
  for (const [r, q] of [[lf, 'f'], [lr, 'r']]) for (let k = 0; k < M; k++) { st[k][q].s.style.opacity = k ? (r[k - 1] + r[k]) / 2 : r[0]; st[k][q].z.style.opacity = k < M - 1 ? (r[k] + r[k + 1]) / 2 : r[k]; }
  const d = Math.sin(Math.PI * g), K = v => `rgba(36,22,6,${v})`, len = BW * (.12 + .3 * d); sl[0].style.visibility = 'visible'; sl[0].style.opacity = Math.min(1, d * 1.2) * (hi > 1 ? 1 : kl((1 - g) * 3)); sl[0].style.background = verloop(BW, t * 1.4, [[K(.32), hi], [K(.14), hi + len * .4], [K(0), hi + len]]);
  sl[1].style.visibility = dubbel && Math.min(a, b) > 0 && lo < -1 ? 'visible' : 'hidden'; sl[1].style.opacity = Math.min(1, d * 1.2); sl[1].style.background = verloop(BW, t * 1.4, [[K(0), BW + lo - len], [K(.14), BW + lo - len * .4], [K(.32), BW + lo]]);
  const p = dir > 0 ? g : 1 - g; krant.style.transform = `translateX(${schuif(a) + (schuif(b) - schuif(a)) * glad(p)}%)`; krant.style.setProperty('--le', Math.min(a, b) > 0 ? 1 : kl(g * 6 - 5)); krant.style.setProperty('--re', Math.max(a, b) < max() ? 1 : kl(1 - g * 6)); }
/* a en b zijn standen; vooruit gaat g van 0 naar 1, terug van 1 naar 0 */
function begin(a, b, t) { stop(); clearTimeout(kt); const dir = b > a ? 1 : -1; const l = Math.min(a, b), h = Math.max(a, b); puz.uit(); maak(voor(l), achter(h - 1)); knip(t); T = { a, b, dir, g: dir > 0 ? 0 : 1, golf: 0 }; plat(l - 1, h); om.sl[1].style.transform = 'translate3d(-100%,0,.6px)'; om.sl[0].style.transform = 'translateZ(.6px)'; teken(); om.el.classList.add('aan'); ritsel(); }
function stop() { if (!T) return; cancelAnimationFrame(rij); T = null; om.el.classList.remove('aan'); om.sl.forEach(s => s.style.visibility = ''); leg(); }
function loop(doel, ms, zacht) { const g0 = T.g, t0 = performance.now(), w0 = T.golf; const stap = t => { if (!T) return; const u = kl((t - t0) / ms), e = zacht ? u < .5 ? 2.6 * u * u / (1 + .3) : 1 - Math.pow(1 - u, 2.4) * (1 - 2 * .25) / Math.pow(.5, 2.4) : 1 - Math.pow(1 - u, 2.6); T.g = g0 + (doel - g0) * kl(e); T.golf = w0 + (9 - w0) * Math.min(1, u * 3); teken(); if (u < 1) rij = requestAnimationFrame(stap); else stop(); }; rij = requestAnimationFrame(stap); }
function naar(i) { i = kl(i, 0, n - 1); if (T) stop(); const a = stand(), b = stof(i); nu = i; if (a === b) return leg(); if (rust) { puz.uit(); return leg(); } begin(a, b, -.12); loop(b > a ? 1 : 0, dubbel ? 980 : 760, 1); }
const verder = d => dubbel ? naar(d > 0 ? (nu === 0 ? 1 : Math.min(n - 1, 2 * stand() + 1)) : 2 * (stand() - 1) - (stand() > 1 ? 1 : 0)) : naar(nu + d);
/* papier dat ritselt, enkel als het geluid aan staat */
let ac; function ritsel() { if (kies.geluid !== 'aan') return; try { ac ??= new AudioContext(); ac.resume(); const d = .62, r = ac.sampleRate, b = ac.createBuffer(1, r * d, r), x = b.getChannelData(0); let k = 0; for (let i = 0; i < x.length; i++) { const u = i / x.length; if (Math.random() < .0016) k = 1; k *= .9975; x[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * Math.pow(u, .6)) * (.16 + k * .75); } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.setValueAtTime(2100, ac.currentTime); f.frequency.linearRampToValueAtTime(3600, ac.currentTime + d); f.Q.value = .5; v.gain.value = .32; s.connect(f).connect(v).connect(ac.destination); s.start(); } catch { } }
let P = null, stil = 0;
tafel.addEventListener('pointerdown', e => { if (e.button || puz.neer(e)) return; P = { x: e.clientX, y: e.clientY, id: e.pointerId, t: performance.now(), d: 0, f: 0 }; });
addEventListener('pointermove', e => { if (!P || e.pointerId !== P.id) return; const dx = e.clientX - P.x, dy = e.clientY - P.y; if (!P.d) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) return P = null; if (Math.abs(dx) < 9) return; if (T) stop(); P.d = dx < 0 ? 1 : -1; const a = stand(), s = a + P.d; if (s < 0) { P = null; stil = performance.now(); return J.dicht(); } if (s > max()) return P = null; if (rust) return;
    const r = tafel.getBoundingClientRect(), y = kl((P.y - r.top) / BH), sp = r.left + r.width / 2 - BW / 2 + BW * schuif(a) / 100; P.k = dubbel ? 1 / kl(Math.abs(P.x - sp) / BW, .4, 1) : 1.9; begin(a, s, -.16 * (y < .4 ? -1 : 1) * (.55 + .45 * Math.abs(y - .4) / .6)); }
  P.f = kl(-dx * P.d / (BW * (dubbel ? 1.7 : 1))); if (!T) return; const doel = P.d * (BW - Math.max(0, -dx * P.d) * P.k); let a = 0, b = 1; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; rand(m, P.d) > doel ? a = m : b = m; } T.g = kl((a + b) / 2); teken(); });
const los = e => { if (!P || e.pointerId !== P.id) return; const p = P; P = null; if (!p.d) return; stil = performance.now(); const f = T ? T.dir > 0 ? T.g : 1 - T.g : p.f, snel = p.f / (performance.now() - p.t) > .0006, ja = e.type === 'pointerup' && (f > .4 || snel && p.f > .06); if (!T) { if (ja) verder(p.d); return; }
  const { a, b, dir } = T; if (ja) nu = !dubbel ? b : dir > 0 ? Math.min(n - 1, 2 * b - 1) : Math.max(0, 2 * b - 1); loop((ja ? dir > 0 : dir < 0) ? 1 : 0, 260 + 480 * (ja ? 1 - f : f), 0); };
addEventListener('pointerup', los); addEventListener('pointercancel', los);
tafel.addEventListener('dragstart', e => e.preventDefault());
let wiel = 0; tafel.addEventListener('wheel', e => { if (Math.abs(e.deltaX) < 12 && Math.abs(e.deltaY) < 12 || performance.now() - wiel < 650) return; wiel = performance.now(); verder(e.deltaX + e.deltaY > 0 ? 1 : -1); }, { passive: true });
tafel.addEventListener('click', e => { if (performance.now() - stil < 250) return e.preventDefault(); const g = e.target.closest('[data-naar]'), a = e.target.closest('.art'); if (puz.tik(e)) return; if (g) return naar(+g.dataset.naar); if (a) return open(a); if (e.target.closest('a')) return; const r = tafel.getBoundingClientRect(), x = (e.clientX - r.left) / r.width; if (x > .8) verder(1); else if (x < .2) verder(-1); });
/* ---- lezen: het stuk komt uit zijn plaats op het blad ---- */
const lees = $('#lees'), kn = $('.knipsel'); let bronEl = null;
const van = () => { const a = bronEl.getBoundingClientRect(), b = kn.getBoundingClientRect(); return `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`; };
let nuId = ''; const knipId = id => N.dag + '-' + id;
function open(el) { const a = S[el.dataset.id]; bronEl = el; nuId = el.dataset.id; J.nest(true); $('#lrub').textContent = a.rubriek; $('.rol').innerHTML = stuk(a, '<button class="k-knop" id="knip"></button>'); knipKnop();
  lees.hidden = false; $('.rol').scrollTop = 0; $('.rol').querySelectorAll('canvas').forEach(raster); $('.balk').inert = tafel.inert = true; if (!rust) kn.animate([{ transform: van(), opacity: .2 }, { opacity: 1, offset: .4 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }); requestAnimationFrame(() => lees.classList.add('open')); kn.focus({ preventScroll: true }); }
/* uitknippen: een kopie van het stuk gaat naar je map Knipsels, op het blad blijft een kniplijn staan */
function knipKnop() { const b = $('#knip'), ja = J.geknipt(knipId(nuId)); b.innerHTML = SCHAAR + (ja ? 'Uitgeknipt' : 'Knip uit'); b.setAttribute('aria-pressed', ja); }
const merk = () => krant.querySelectorAll('.art').forEach(a => a.classList.toggle('geknipt', J.geknipt(knipId(a.dataset.id))));
$('.rol').addEventListener('click', e => { if (!e.target.closest('#knip')) return; const id = knipId(nuId), ja = J.geknipt(id), a = S[nuId];
  if (ja) J.plak(id); else { const { rubriek, kop, bron, url, foto, beeld, cijfers: c, nodig, stappen, tekst } = a; J.knip({ id, dag: N.dag, krant: N.lang, rubriek, kop, bron, url, foto, beeld, cijfers: c, nodig, stappen, tekst }); ritsel(); if (!rust) { kn.classList.remove('knipt'); void kn.offsetWidth; kn.classList.add('knipt'); setTimeout(() => kn.classList.remove('knipt'), 700); } }
  knipKnop(); merk(); omWeg(); klaarLeg(); });
window.gazetNieuw = () => { if (!lees.hidden) knipKnop(); merk(); };   // op een ander toestel geknipt
function dicht() { if (lees.hidden || bezig) return; J.nest(false); bezig = 1; lees.classList.remove('open'); const klaar = () => { bezig = 0; lees.hidden = true; $('.balk').inert = tafel.inert = false; bronEl.querySelector('button').focus({ preventScroll: true }); if (rust) return; }; if (rust) return klaar(); const k = kn.animate([{ transform: 'none', opacity: 1 }, { transform: van(), opacity: 0 }], { duration: 210, easing: 'ease-in', fill: 'forwards' }); k.onfinish = () => { klaar(); k.cancel(); }; }
$('#ldicht').onclick = dicht; lees.querySelector('.k-dek').onclick = dicht;
/* ---- letters ---- */
const aa = $('#aa'), kies = {}; const aaZet = o => { aa.classList.toggle('dicht', !o); $('#aak').setAttribute('aria-expanded', o); $('#aadek').hidden = !o; };
$('#aak').onclick = () => aaZet(aa.classList.contains('dicht')); $('#aadek').onclick = () => aaZet(false);
const stel = (k, v) => { kies[k] = v; if (k === 'maat') root.style.setProperty('--k', v); aa.querySelectorAll(`[data-k=${k}] button`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); try { localStorage.setItem('journal-gazet-' + k, v); } catch { } };
aa.onclick = e => { const b = e.target.closest('button'); if (!b) return; stel(b.parentNode.dataset.k, b.dataset.v); document.fonts.ready.then(pas); };
for (const [k, v] of [['maat', '1'], ['geluid', 'uit']]) { let w = v; try { w = localStorage.getItem('journal-gazet-' + k) || v; } catch { } if (!aa.querySelector(`[data-k=${k}] [data-v="${CSS.escape(w)}"]`)) w = v; stel(k, w); }
addEventListener('keydown', e => { if (lees.hidden && !thuis && !e.ctrlKey && !e.metaKey && puz.toets(e.key)) return e.preventDefault(); if (e.key === 'Escape') { if (!aa.classList.contains('dicht')) aaZet(false); else if (!lees.hidden) dicht(); else J.dicht(); return e.preventDefault(); } if (!lees.hidden || thuis) return; if (e.key === 'ArrowRight') verder(1); if (e.key === 'ArrowLeft') verder(-1); });
/* ---- start ---- */
/* de krant blijft crème; de tafel eronder volgt de zon van de journal */
/* [hoogte van de zon in graden, kleur 's ochtends, kleur 's avonds] */
const TAFEL = [[-11, '#26282b', '#26282b'], [-6, '#38333c', '#403233'], [-3, '#75596a', '#6f4f4c'], [.5, '#efc3bb', '#f0b583'], [5, '#f6dcd2', '#f8d8ae'], [13, '#e6dccb', '#e6dccb']];
const meng = (a, b, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - f) + parseInt(b.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
function tafelKleur() { const { h, ochtend } = J.zon(), k = ochtend ? 1 : 2, i = TAFEL.findIndex(t => t[0] > h); root.style.setProperty('--tafel', i === 0 ? TAFEL[0][k] : i < 0 ? TAFEL.at(-1)[k] : meng(TAFEL[i - 1][k], TAFEL[i][k], (h - TAFEL[i - 1][0]) / (TAFEL[i][0] - TAFEL[i - 1][0]))); root.dataset.theme = J.nacht() ? 'dark' : 'light'; }
tafelKleur(); setInterval(tafelKleur, 60000); document.addEventListener('visibilitychange', tafelKleur);
/* ---- van de plank: de krant ligt dubbelgeplooid tussen de journals, draait een kwartslag en flapt open ---- */
const grond = $('#grond'), vouw = $('#vouw'), PLOOI = 6; let plek = null, naVouw = null, thuis = true, vraf = 0, vk = null, vt = 0;
function vouwMaak() { vouw.innerHTML = ''; vk = null; fris(voor(0)); const bron = voor(0), kop = () => { const k = bron.cloneNode(true); k.style.visibility = ''; k.inert = true; const c = [...bron.querySelectorAll('canvas')]; k.querySelectorAll('canvas').forEach((q, i) => { if (c[i].width) { q.width = c[i].width; q.height = c[i].height; q.getContext('2d').drawImage(c[i], 0, 0); } }); return k; }, maakEl = (kl, ...k) => { const e = document.createElement('div'); e.className = kl; e.append(...k); return e; }, donk = () => { const i = document.createElement('i'); i.className = 'donk'; i.style.background = '#2b1d0a'; return i; };
  const h = BH / 2, hh = h / PLOOI, st = []; const boven = maakEl('helft', kop(), maakEl('plooi')), stapel = maakEl('dik'), el = maakEl('krantje', stapel, boven); boven.style.height = h + 'px';
  for (let i = 0; i < PLOOI; i++) { const b = kop(), s = donk(), f = maakEl('flap', b, s), r = maakEl('flap om2'), e = maakEl('strook2', f, r); b.style.top = -(h + i * hh) + 'px'; e.style.height = f.style.height = r.style.height = hh + .6 + 'px'; el.append(e); st.push({ e, s }); }
  const schim = maakEl('schim'); vouw.append(schim, el); vk = { schim, el, boven, stapel, st, h, hh }; vouwTeken(vt); }
/* t van 0 (dicht op de plank) tot 1 (open voorpagina) */
function vouwTeken(t) { vt = t; if (!vk) return; vk.schim.style.opacity = 0; const u = glad(kl(t / .6)), v = kl((t - .4) / .6), { el, boven, stapel, st, h, hh } = vk, a = app.getBoundingClientRect(), p = plek, s0 = p.height / BW, hc = lerp2(Math.min(h, BW * p.width / p.height), h, kl(u * 1.6)), px = BW / 2, py = hc / 2, nx = (a.width - BW) / 2, ny = BALK + parseFloat(krant.style.top || 0), cx = p.left - a.left + p.width / 2, cy = p.top - a.top + p.height / 2, boog = Math.sin(Math.PI * u);
  const x = lerp2(cx, nx + px, u), y = lerp2(cy, ny + py, u) - boog * 14, s = lerp2(s0, 1, u) * (1 + boog * .05); el.style.width = BW + 'px'; el.style.height = BH + 'px';
  el.style.transform = new DOMMatrix().translate(x, y).rotateAxisAngle(0, 1, 0, -boog * 26).rotateAxisAngle(1, 0, 0, boog * 9).rotate(90 * (1 - u)).scale(s).translate(-px, -py).toString();
  boven.style.clipPath = stapel.style.clipPath = ''; boven.style.height = hc + 'px'; stapel.style.height = hc + 'px'; stapel.style.opacity = kl(1 - v * 2.5); boven.lastChild.style.opacity = 1 - glad(kl(v * 1.3));
  let c = new DOMMatrix().translate(0, h, -.6), o = 0; st.forEach(({ e, s }, k) => { const w = -178 * (1 - glad(kl(v * 1.5 - .5 * (k + .5) / PLOOI))); c.rotateAxisAngleSelf(1, 0, 0, w - o); o = w; e.style.visibility = v > 0 ? 'visible' : 'hidden'; e.style.transform = c.toString(); s.style.opacity = .34 * (1 - Math.cos(w * Math.PI / 180)) / 1.4; c.translateSelf(0, hh, 0); });
  grond.style.opacity = kl(t * 2); $('.balk').style.setProperty('--open', kl(t * 2 - 1)); }
/* openen: door de knieën, een kwartslag draaiend dichterbij, een zachte plof op tafel en dan zwiept de onderste helft open. Eindigt precies op vouwTeken(1) */
function vouwOpen(t) { if (t >= 1 || !vk) return vouwTeken(t); vt = t; const { el, boven, stapel, st, h, hh, schim } = vk, a = app.getBoundingClientRect(), p = plek, dip = Math.sin(Math.PI * kl(t / .14)), f = kl((t - .09) / .45), u = 1 - Math.pow(1 - Math.pow(f, 1.25), 2.3), hoog = Math.sin(Math.PI * Math.pow(f, .85)), q = kl((t - .54) / .46), na = Math.exp(-7 * q), bons = q > 0 ? na * Math.sin(20 * q) : 0;
  const hc = lerp2(Math.min(h, BW * p.width / p.height), h, kl(u * 1.6)), px = BW / 2, py = hc / 2, x1 = (a.width - BW) / 2 + px, y1 = BALK + parseFloat(krant.style.top || 0) + py, x = lerp2(p.left - a.left + p.width / 2, x1, u), y0 = lerp2(p.top - a.top + p.height / 2, y1, u), y = y0 + dip * 9 + hoog * (a.height * .44 - y0) * .4, s = lerp2(p.height / BW, 1, u) * (1 - dip * .05 + hoog * .12 - bons * .035);
  el.style.width = BW + 'px'; el.style.height = BH + 'px'; el.style.transform = new DOMMatrix().translate(x, y).rotateAxisAngle(0, 1, 0, -hoog * 28).rotateAxisAngle(1, 0, 0, hoog * 14 - bons * 6).rotate(90 + dip * 7 - 90 * u - hoog * 7 - bons * 1.6).scale(s).translate(-px, -py).toString();
  schim.style.width = BW + 'px'; schim.style.height = h + 'px'; schim.style.opacity = kl(f * 2) * (1 - hoog * .55) * (1 - q); schim.style.transform = `translate(${x - px + hoog * 60}px,${y1 - py + 12 + hoog * 90}px) scale(${s * (1 + hoog * .12)})`;
  const v = kl((t - .5) / .5); boven.style.height = stapel.style.height = hc + 'px'; stapel.style.opacity = kl(1 - v * 4); boven.lastChild.style.opacity = 1 - glad(kl(v * 2.2));
  let c = new DOMMatrix().translate(0, h, -.6), o = 0; st.forEach(({ e, s }, k) => { const z = Math.pow(kl(v * 1.3 - .3 * k / (PLOOI - 1)), 1.35), w = -178 * Math.exp(-6 * z) * Math.cos(7.5 * z) * (1 - Math.pow(v, 6)); c.rotateAxisAngleSelf(1, 0, 0, w - o); o = w; e.style.visibility = v > 0 ? 'visible' : 'hidden'; e.style.transform = c.toString(); s.style.opacity = .34 * (1 - Math.cos(w * Math.PI / 180)) / 1.4; c.translateSelf(0, hh, 0); });
  grond.style.opacity = glad(kl((t - .12) / .4)); $('.balk').style.setProperty('--open', kl(t * 2.5 - 1.5)); }
const lerp2 = (a, b, f) => a + (b - a) * f;
function toestand() { app.classList.toggle('thuis', thuis); tafel.inert = thuis; $('#terug').inert = $('#aak').inert = thuis; }
function vouwNaar(doel) { if (!BW || app.classList.contains('vouwt') || doel === 1 !== thuis) return; plekNu(); if (doel === 0) { stop(); puz.uit(); aaZet(false); if (nu) { nu = 0; leg(); } vt = 1; vouwMaak(); } else { if (!vk) vouwMaak(); if (!rust) J.duw(); } vouw.hidden = false; cancelAnimationFrame(vraf); app.classList.add('vouwt'); let t0 = 0, warm = 0; const v0 = vt, ms = rust || !doel && document.hidden ? 1 : doel ? 1550 : 1050; let plof = !doel; if (!doel) ritsel();
  const klaar = () => { thuis = !doel; app.classList.remove('vouwt'); toestand(); if (doel) { vouw.innerHTML = ''; vk = null; vouw.hidden = true; $('#waar').textContent = 'Voorpagina'; tafel.focus({ preventScroll: true }); } const f = naVouw; naVouw = null; f?.(); };
  const stap = t => { if (warm++ < 3) { if (warm > 2) t0 = t; vraf = requestAnimationFrame(stap); return; }   // eerst een paar beelden laten tekenen, dan pas vertrekken
    const f = kl((t - t0) / ms); if (doel) vouwOpen(f); else vouwTeken(v0 + (doel - v0) * f); if (!plof && f > .54) { plof = true; J.plof(); ritsel(); } if (f < 1) vraf = requestAnimationFrame(stap); else klaar(); }; vraf = requestAnimationFrame(stap); }
/* waar de krant op de plank ligt; ligt ze niet in beeld, dan komt ze van onderaan */
function plekNu() { const p = J.plek(); plek = p || { left: innerWidth / 2 - 90, top: innerHeight + 40, width: 180, height: 255 }; }
$('#terug').onclick = () => J.dicht();
window.gazetSluit = klaar => { if (!lees.hidden) { lees.hidden = true; lees.classList.remove('open'); $('.balk').inert = false; } if (thuis || app.classList.contains('vouwt')) return klaar(); naVouw = klaar; vouwNaar(0); };
window.gazetTerug = dicht;
toestand(); plekNu(); merk();
let tr; new ResizeObserver(() => { clearTimeout(tr); if (dubbel !== null) tr = setTimeout(() => { plekNu(); bouw(); merk(); }, 80); }).observe(app);
/* pas starten als letters en eerste foto er zijn, maar nooit lang wachten */
document.fonts.ready.then(() => { bouw(); merk(); const f = voor(0).querySelector('img'), wacht = f && !f.complete ? new Promise(r => { f.onload = f.onerror = r; setTimeout(r, 350); }) : null;
  Promise.resolve(wacht).then(() => requestAnimationFrame(() => { if (wacht || f) { frisNu(); vouwMaak(); } J.klaar(); vouwNaar(1); const id = J.start(); if (id) naVouw = () => { const i = N.bladen.findIndex(b => b[1].includes(id)); if (i < 0) return; nu = i; leg(); fris(voor(stand())); const el = krant.querySelector(`.vel .art[data-id="${CSS.escape(id)}"]`); if (el) open(el); }; })); });
document.fonts.addEventListener?.('loadingdone', pas);
}
