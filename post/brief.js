/* Brieven aan jezelf: een A4-blad om te schrijven of te lezen, in drie geplooid, en de brievenbus waarin ze liggen. De gegevens blijven in index.html (blok "Brieven naar de toekomst"). */
(() => {
const E = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, kn = (c, t, fn, l) => { const b = E('button', c, t); b.type = 'button'; if (l) b.setAttribute('aria-label', l); b.onclick = fn; return b; };
const rustig = () => matchMedia('(prefers-reduced-motion: reduce)').matches, UIT = 'cubic-bezier(.2,.85,.25,1)', IN = 'cubic-bezier(.45,.05,.55,.95)', wacht = ms => new Promise(r => setTimeout(r, ms));
const anim = (e, k, o) => e.animate(k, { fill: 'forwards', easing: UIT, ...o }).finished.catch(() => {});
const ICO = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`, KRUIS = ICO('M6 6l12 12M18 6L6 18'), OP = ICO('M7 10l5 5 5-5'), PEN = ICO('M12 5v14M5 12h14');
const M = 'januari februari maart april mei juni juli augustus september oktober november december'.split(' '), DG = 'zo ma di wo do vr za'.split(' ');
const D = s => new Date(s + 'T12:00:00'), S = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, dag = s => { const d = D(s); return `${DG[d.getDay()]} ${d.getDate()} ${M[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`; }, voluit = s => { const d = D(s); return `${d.getDate()} ${M[d.getMonth()]} ${d.getFullYear()}`; };
const jaarErbij = (s, n) => { const d = D(s); d.setFullYear(d.getFullYear() + n); return S(d); };
const nog = (van, tot) => { const n = Math.round((D(tot) - D(van)) / 864e5); if (n < 1) return 'vandaag'; if (n < 60) return `nog ${n} dag${n === 1 ? '' : 'en'}`; const m = Math.round(n / 30.44); if (m < 24) return `nog ${m} maanden`; const j = Math.floor(m / 12), r = m % 12; return `nog ${j} jaar${r ? ` en ${r} maand${r > 1 ? 'en' : ''}` : ''}`; };
/* een maandblad waarmee je ook vlug naar een ander jaar gaat */
function kal(start, gekozen, kies, min, max) {
  const w = E('div', 'bv-kal'), d = D(start); let y = d.getFullYear(), m = d.getMonth();
  const teken = () => {
    const stap = (t, a, b, l) => { const r = E('div', 'bv-stap'); r.append(kn('', '‹', a, l + ' terug'), E('b', null, t), kn('', '›', b, l + ' verder')); return r; }, k = E('div', 'bv-kk'), g = E('div', 'bv-kg'), zet = n => { m += n; y += Math.floor(m / 12); m = (m + 12) % 12; teken(); };
    k.append(stap(M[m], () => zet(-1), () => zet(1), 'Maand'), stap(String(y), () => { y--; teken(); }, () => { y++; teken(); }, 'Jaar'));
    for (const x of 'mdwdvzz') g.append(E('i', null, x)); const v = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(); for (let i = 0; i < v; i++) g.append(E('span'));
    for (let i = 1; i <= n; i++) { const s = S(new Date(y, m, i, 12)), b = kn(s === gekozen ? 'aan' : '', String(i), () => { gekozen = s; teken(); kies(s); }, voluit(s)); b.disabled = (min && s < min) || (max && s > max); g.append(b); }
    w.replaceChildren(k, g);
  };
  teken(); return w;
}
/* het geplooide model: drie stukken met elk een derde van de brief erop */
function plooi(tekst, datum) {
  const w = E('div', 'bv-plooi'), P = [0, 1, 2].map(i => { const p = E('div', 'bv-p p' + i), v = E('div', 'voor'), t = E('div', 'in'); t.append(E('small', null, datum), E('div', null, tekst.slice(0, 3400))); t.style.top = -i * 100 + '%'; v.append(t); p.append(v, E('div', 'rug')); return p; });
  w.append(P[1], P[2], P[0]); const A = [['rotateX(-180deg) translateZ(-2px)', P[0]], ['rotateX(180deg) translateZ(-1px)', P[2]]];
  w.toe = () => A.forEach(([k, p]) => { p.style.transform = k; }); w.dicht = async () => { for (const [k, p] of [A[1], A[0]]) await anim(p, [{ transform: 'none' }, { transform: k }], { duration: 340, easing: IN }); }; w.open = async () => { for (const [k, p] of A) await anim(p, [{ transform: k }, { transform: 'none' }], { duration: 300, easing: IN }); };
  return w;
}
const waarde = r => r && r.width > 20 ? `translate(${r.left + r.width / 2 - innerWidth / 2}px, ${r.top + r.height / 2 - innerHeight / 2}px) scale(${Math.max(.1, r.width / Math.min(innerWidth * .8, innerHeight * .56)).toFixed(3)})` : 'translateY(60vh) scale(.6)';
/* B: { lees, tekst, datum, plek, vandaag, van, kleur, kaft, wanneer: {naar, op, naam} of null, vast (dag staat vast), jarig: {get(), zet(dag)}, nieuwjaar, envelop(w), bewaar(t, w), af(t, w), dicht(), nest(aan) } */
window.briefVel = B => {
  const d = E('dialog', 'bv' + (B.lees ? ' lees' : '')), waas = E('div', 'bv-waas'), balk = E('header', 'bv-balk'), rol = E('div', 'bv-rol'), blad = E('article', 'bv-blad'), x = kn('bv-x', '', () => B.dicht(), 'Sluiten'); x.innerHTML = KRUIS;
  let W = B.wanneer, bezig = false, weg = false, klok = 0, paneel = null; d.setAttribute('aria-label', B.lees ? 'Een brief' : 'Schrijf een brief'); balk.append(x);
  const kop = E('div', 'bv-datum', B.datum), T = B.lees ? E('div', 'bv-tekst', B.tekst) : E('textarea', 'bv-tekst'); blad.append(kop, T); rol.append(blad);
  const stuur = () => { clearTimeout(klok); klok = 0; if (!B.lees) B.bewaar(T.value.trimEnd(), W); };
  let af, pil;
  if (!B.lees) {
    T.value = B.tekst || ''; T.placeholder = B.plek; T.maxLength = 20000; T.setAttribute('aria-label', 'Je brief'); T.spellcheck = true;
    const groei = () => { const s = rol.scrollTop; T.style.height = 'auto'; T.style.height = T.scrollHeight + 'px'; rol.scrollTop = s; }; T._g = groei;
    af = kn('bv-af', 'Afgeven', () => geefAf()); af.disabled = !T.value.trim();
    T.oninput = () => { af.disabled = !T.value.trim(); groei(); clearTimeout(klok); klok = setTimeout(stuur, 900); };
    if (B.vast) { pil = E('span', 'bv-pil vast'); } else { pil = kn('bv-pil', '', () => B.nest(true)); pil.setAttribute('aria-haspopup', 'dialog'); }
    pilZet(); balk.append(pil, af); addEventListener('resize', groei);
  } else if (B.knop) balk.append(E('span', 'bv-pil vast', B.titel || ''), B.knop);
  else balk.append(E('span', 'bv-pil vast', B.titel || ''), E('span'));
  function pilZet() { const t = W.naar === 'bewaard' ? 'Bewaren' + (W.naam ? ': ' + W.naam : '') : 'Komt op ' + dag(W.op).slice(3); pil.replaceChildren(E('span', null, t)); if (!B.vast) pil.insertAdjacentHTML('beforeend', OP); if (af) af.textContent = W.naar === 'bewaard' ? 'Bewaren' : 'Afgeven'; }
  /* ---- wanneer komt hij aan ---- */
  function paneelOpen() {
    const p = paneel = E('div', 'bv-kies'), dek = E('div', 'bv-dek'), lijst = E('div'), J = B.jarig; let jaren = 30; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Wanneer komt je brief aan'); dek.onclick = () => B.nest(false);
    const eerst = nu => { const g = J.get(); if (!g) return 0; const v = jarig(nu); return v <= B.vandaag ? eerst(nu + 1) : nu; }, jarig = n => { const [y, md] = J.get(); return `${+y + n}-${md}`; };
    const teken = () => {
      const g = J.get(), rij = (k, t, op, extra) => { const r = E('div', 'bv-rij' + (W.naar === k ? ' aan' : '')), b = kn('', '', () => { if (k === 'jarig' && !g) W = { ...W, naar: k }; else W = { naar: k, op: op || W.op, naam: k === 'bewaard' ? W.naam || '' : '' }; if (k !== 'jarig' || g) wijzig(); teken(); }); b.setAttribute('aria-pressed', String(W.naar === k)); b.append(E('span', null, t)); if (op) b.append(E('em', null, dag(op))); r.append(b); if (W.naar === k && extra) r.append(extra()); return r; };
      if (g) { if (W.naar === 'jarig') { const l = +W.op.slice(0, 4) - +g[0]; if (l > 0) jaren = l; } else jaren = Math.max(eerst(1), jaren); }
      const leeftijd = () => { const r = E('div', 'bv-stap breed'), min = eerst(1), zet = n => { jaren = Math.max(min, Math.min(120, jaren + n)); W = { naar: 'jarig', op: jarig(jaren), naam: '' }; wijzig(); teken(); }, a = kn('', '−', () => zet(-1), 'Jaar jonger'); a.disabled = jaren <= min; r.append(a, E('b', null, `Als ik ${jaren} word`), kn('', '+', () => zet(1), 'Jaar ouder')); return r; };
      const geboren = () => { const r = E('div'); r.append(E('p', null, 'Wanneer ben je geboren? Dat onthoud ik voor de volgende keer.'), kal('2000-01-01', '', s => { J.zet(s); jaren = Math.max(eerst(1), 30); W = { naar: 'jarig', op: jarig(jaren), naam: '' }; wijzig(); teken(); }, '', B.vandaag)); return r; };
      const naam = () => { const i = E('input', 'bv-naam'); i.value = W.naam || ''; i.placeholder = 'Van of aan wie'; i.maxLength = 60; i.setAttribute('aria-label', i.placeholder); i.oninput = () => { W.naam = i.value.trim(); wijzig(); }; return i; };
      const morgen = S(new Date(D(B.vandaag).getTime() + 864e5));
      lijst.replaceChildren(rij('jaar', 'Met nieuwjaar', B.nieuwjaar), rij('jarig', 'Op mijn verjaardag', g ? (W.naar === 'jarig' ? W.op : jarig(jaren)) : '', g ? leeftijd : geboren),
        rij('dag', 'Op een andere dag', W.naar === 'dag' ? W.op : jaarErbij(B.vandaag, 5), () => kal(W.op, W.op, s => { W = { naar: 'dag', op: s, naam: '' }; wijzig(); teken(); }, morgen)), rij('bewaard', 'Meteen bewaren', '', naam));
      if (W.naar === 'bewaard') lijst.lastChild.append(E('p', null, 'Voor een brief die je kreeg of zelf schreef en wilt bijhouden.'));
    };
    const wijzig = () => { pilZet(); clearTimeout(klok); klok = setTimeout(stuur, 400); };
    teken(); p.append(E('h2', null, 'Wanneer komt hij aan?'), lijst, kn('bv-klaar', 'Klaar', () => B.nest(false))); d.append(dek, p); if (!rustig()) p.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: UIT });
    const b = lijst.querySelector('.aan button'); if (b) b.focus({ preventScroll: true });
  }
  function paneelDicht() { if (!paneel) return; if (W.naar === 'jarig' && !B.jarig.get()) { W = { naar: 'jaar', op: B.nieuwjaar, naam: '' }; pilZet(); } paneel.previousSibling.remove(); paneel.remove(); paneel = null; if (pil.focus) pil.focus({ preventScroll: true }); }
  /* ---- afgeven: plooien, in de envelop, dichtplakken en weg ---- */
  async function geefAf() {
    if (bezig || !T.value.trim()) return; bezig = true; clearTimeout(klok); klok = 0; const t = T.value.trimEnd(); T.blur(); B.af(t, W); d.classList.add('gaat');
    if (!rustig()) {
      const m = plooi(t, B.datum), del = window.postDelen(B.envKleur(W)), rek = blad.getBoundingClientRect(); rol.scrollTo({ top: 0 }); del.kf.style.transform = 'rotateX(180deg)'; del.klep.classList.add('op');
      d.append(m); const k = rek.width / m.offsetWidth; blad.style.opacity = 0; await anim(m, [{ transform: `scale(${k.toFixed(3)})`, opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 340 }); await m.dicht();
      const L = [del.binnen, del.zak, del.klep]; d.append(...L); const eb = del.binnen.offsetWidth, s = (eb * .9 / m.offsetWidth).toFixed(3), H = innerHeight;
      for (const e of L) anim(e, [{ transform: `translateY(${H * .8}px)` }, { transform: 'none' }], { duration: 420 });
      await anim(m, [{ transform: 'none' }, { transform: `translateY(${-eb * .56}px) scale(${s})` }], { duration: 420 }); m.style.zIndex = 20;
      await anim(m, [{ transform: `translateY(${-eb * .56}px) scale(${s})` }, { transform: `translateY(${eb * .02}px) scale(${s})` }], { duration: 360, easing: IN });
      del.klep.classList.remove('op'); await anim(del.kf, [{ transform: 'rotateX(180deg)' }, { transform: 'rotateX(0)' }], { duration: 260, easing: IN });
      const v = E('div', 'po-vlucht'), q = E('div', 'po-draai'), z = E('div', 'po-dicht'); z.innerHTML = del.heel; q.append(B.envelop(W), z); v.append(q); d.append(v); for (const e of [...L, m]) e.remove();
      await anim(q, [{ transform: 'rotateY(180deg)' }, { transform: 'rotateY(360deg)' }], { duration: 520, easing: IN }); await wacht(420);
      anim(waas, [{ opacity: 1 }, { opacity: 0 }], { duration: 420 }); await anim(v, [{ transform: 'none' }, { transform: `translateY(${H * .75}px) rotate(5deg) scale(.7)` }], { duration: 420, easing: 'cubic-bezier(.5,0,.8,.5)' });
    }
    weg = true; B.dicht(W.naar === 'bewaard' ? 'Je brief is bewaard' : 'Je brief is afgegeven');
  }
  d.append(waas, rol, balk); d.oncancel = e => { e.preventDefault(); if (bezig) return; if (paneel) B.nest(false); else B.dicht(); }; d.addEventListener('keydown', e => e.stopPropagation()); rol.onclick = e => { if (e.target === rol && B.lees) B.dicht(); };
  document.body.append(d); d.showModal(); if (T._g) T._g(); const start = () => { if (B.lees) { rol.tabIndex = -1; rol.focus({ preventScroll: true }); } else if (matchMedia('(pointer: fine)').matches) { T.focus({ preventScroll: true }); T.setSelectionRange(T.value.length, T.value.length); } };
  (async () => {
    if (rustig()) return start(); anim(waas, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 }); const m = plooi(T.value || B.tekst || '', B.datum), r = B.van && B.van.getBoundingClientRect(); m.toe(); rol.style.opacity = balk.style.opacity = 0; d.append(m);
    await anim(m, [{ transform: waarde(r) }, { transform: 'none' }], { duration: 320 }); await m.open(); if (weg) return m.remove(); rol.style.opacity = balk.style.opacity = ''; balk.animate([{ opacity: 0 }, { opacity: 1 }], 200);
    const k = blad.getBoundingClientRect().width / m.offsetWidth; blad.animate([{ opacity: 0 }, { opacity: 1 }], 220); await anim(m, [{ transform: 'none', opacity: 1 }, { transform: `scale(${k.toFixed(3)})`, opacity: 0 }], { duration: 240 }); m.remove(); start();
  })();
  return { d, paneel: aan => (aan ? paneelOpen() : paneelDicht()), bewaar: () => { if (klok) stuur(); }, sluit: na => {
    if (klok) stuur(); removeEventListener('resize', T._g); const ruim = () => { d.close(); d.remove(); if (na) na(); }; if (weg || rustig()) return ruim(); weg = true; d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }).finished.then(ruim, ruim);
  } };
};
/* ---- de brievenbus: B = { lijst(), klaar(), vandaag, envelop(x), schrijf(van), open(x, van), weg(x), over(x), nee(x), dicht() } ---- */
window.brievenBus = B => {
  const d = E('dialog', 'bb'), kop = E('header', 'bb-kop'), zk = E('div'), vlak = E('div', 'bb-vlak'), rol = E('div', 'bb-rol'), laag = E('div', 'bb-laag'), plek = E('div', 'bb-plek'), on = E('div', 'bb-on'), x = kn('bv-x', '', () => B.dicht(), 'Sluiten'), te = kn('bv-x bb-te', '', () => B.nest(false), 'Terug op de stapel'), nw = kn('bb-nieuw', '', () => B.schrijf(nw)); x.innerHTML = KRUIS; te.innerHTML = ICO('M15 5l-7 7 7 7'); nw.innerHTML = PEN; nw.append('Schrijf een brief'); d.setAttribute('aria-label', 'Brievenbus');
  const h = E('h1', null, 'Brievenbus'); h.tabIndex = -1; kop.append(te, h, nw, x); on.setAttribute('aria-live', 'polite'); rol.append(laag, plek); vlak.append(rol, on); d.append(kop, zk, vlak);
  const klem = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const titel = b => b.naam || b.titel || { jaar: b.op.slice(5) === '12-31' ? 'Einde ' + b.op.slice(0, 4) : 'Nieuwjaar', jarig: b.oud ? `Als je ${b.oud} wordt` : 'Verjaardag' }[b.naar] || voluit(b.op);
  const ligt = b => b.naar === 'bewaard' || b.op <= B.vandaag, staat = b => (b.concept ? 'concept' : ligt(b) ? 'aan' : 'dicht'), isNieuw = b => staat(b) === 'aan' && !b.open && b.naar !== 'bewaard';
  /* eerst liggen de brieven op een stapel; een stapel gaat open tot een carrousel van boven naar onder, zoals de plank met de boeken.
     q: 0 = stapel, 1 = carrousel, ertussen volgt alles je vingers. G: de stapels, met per stapel i = de brief die bovenop ligt */
  let G = [], act = null, q = 0, op = '', stap = 1, raf = 0, anim0 = 0, M = null, kast = B.vorm === 'kast';
  const nu = () => (act ? act.i : 0);
  /* in de lade liggen de volgende brieven naar achteren, dus naar boven: daar loopt het scrollen omgekeerd */
  const om = i => (kast && act ? act.r.length - 1 - i : i), waar = () => om(rol.scrollTop / stap), richt = n => (kast ? -n : n);
  const naar = (i, vlug) => { if (act) rol.scrollTo({ top: om(klem(i, 0, act.r.length - 1)) * stap, behavior: vlug || rustig() ? 'instant' : 'smooth' }); };
  const bijschrift = () => {
    const r = act && act.r[act.i]; if (!r) return on.replaceChildren(); const { b, st, env } = r, k = E('div', 'bb-k');
    const s = st === 'concept' ? 'Tik om verder te schrijven' : st === 'dicht' ? (titel(b) === voluit(b.op) ? '' : dag(b.op) + ', ') + nog(B.vandaag, b.op) : b.naar === 'bewaard' ? 'Geschreven op ' + dag(b.created.slice(0, 10)) : b.open ? 'Aangekomen op ' + dag(b.op) : 'Nog niet gelezen';
    if (st === 'dicht' && op === b.id) { if (b.verder) k.append(kn('', 'Schrijf verder', () => B.open(b, env))); else k.append(E('p', null, 'Dichtgeplakt tot dan.')); k.append(kn('stil', 'Weggooien', () => B.weg(b))); }
    const klein = st === 'concept' ? 'Nog niet afgegeven' : isNieuw(b) ? 'Nieuw' : ''; on.replaceChildren(...(klein ? [E('small', klein === 'Nieuw' ? 'nieuw' : '', klein)] : []), E('b', null, titel(b)), E('span', null, s), k);
  };
  /* alles op zijn plaats voor deze q */
  const leg = () => {
    raf = 0; if (!M) return; const { hg, br, cx, cy, ps, ks, zicht } = M, vlak0 = rustig();
    if (act && q > .5) { const n = klem(Math.round(waar()), 0, act.r.length - 1); if (n !== act.i) { act.i = n; op = ''; bijschrift(); tab(); } }
    const o = klem(q, 0, 1); rol.style.setProperty('--ond', M.breed ? '0px' : Math.round(158 * o) + 'px'); on.style.opacity = klem(q * 2 - 1, 0, 1); on.style.visibility = q > .5 ? '' : 'hidden';
    lade.forEach((l, i) => { l.style.visibility = kast && o > .02 ? 'visible' : 'hidden'; l.style.opacity = klem(o * 2 - .6, 0, 1); l.style.transform = `translate(${(cx - br * ks * .56).toFixed(1)}px, ${(M.ky + hg * ks * (i ? .42 : -.34) + (1 - o) * 70).toFixed(1)}px)`; });
    for (const g of G) {
      const mijn = g === act, y = mijn && q > 0 ? waar() : g.i, weg = act && !mijn ? o : 0; g.knop.style.opacity = klem(1 - o * 2.500, 0, 1); g.knop.style.visibility = o > .4 ? 'hidden' : '';
      g.r.forEach((r, i) => {
        const v = i - y, n = Math.abs(v), f = Math.min(1, n), D = Math.min(3, n), e = mijn ? klem(q * (1 + .15 * D) - .15 * D, 0, 1.100) : 0, uit = weg > .9 || (weg > .08 && n > .5) || (e < .05 && n > 6.500) || (e >= 1 && (kast ? v <= -1 || v > 6.500 : n > zicht)); r.t.style.visibility = uit ? 'hidden' : ''; if (uit) return;
        const val = kast && mijn && v < 0 ? Math.min(1, -v) : 0, ver = (1 - .84 ** Math.max(0, v)) / .16; r.t.style.zIndex = val && q > .98 ? 300 : (mijn ? 200 : 100) - Math.round(n); r.t.style.opacity = weg ? 1 - weg : val ? (1 - klem(val * 6 - 5, 0, 1) * klem(e * 2 - .5, 0, 1)).toFixed(3) : kast && mijn && v > 5.500 ? (1 - klem(v - 5.500, 0, 1) * klem(e, 0, 1)).toFixed(3) : '';
        const top = Math.min(1, n), sx = g.x + r.w1 * br * .07 * top, sy = g.y + r.w2 * hg * .08 * top - Math.min(6, n) * 2 + weg * Math.sign(g.y - cy || 1) * 40, kx = cx, ky = kast ? M.ky + (val * .6 - ver * .2) * hg * ks : cy + (v - Math.sign(v) * Math.max(0, n - 1) * .26) * stap, kh = kast ? (val ? -72 * val : 0) : -44 * klem(v, -1, 1), kg = kast ? ks * (1 - .035 * ver) : 1 - .1 * f - .07 * klem(n - 1, 0, 4);
        r.t.style.transform = `translate(${(mix(sx, kx, e) - br / 2).toFixed(1)}px, ${(mix(sy, ky, e) - hg / 2).toFixed(1)}px) perspective(900px) rotateX(${vlak0 ? 0 : (kh * e).toFixed(1)}deg) rotate(${((r.w3 * 9 * top + g.sch) * (1 - e)).toFixed(2)}deg) scale(${mix(ps, kg, e).toFixed(3)})`; r.tab.style.opacity = kast && mijn ? klem(e * 2 - .8, 0, 1) : 0;
        r.a.style.setProperty('--sch', ((kast ? .05 * Math.min(4, Math.max(0, v)) : .16 * f) * klem(e, 0, 1)).toFixed(3));
      });
    }
  };
  const vraag = () => { if (!raf) raf = requestAnimationFrame(leg); };
  const meet = () => {
    const H = rol.clientHeight, W = rol.clientWidth; if (!H || !G.length) { M = null; return; } const breed = W >= 760, h0 = breed ? H : H - 158, hg = Math.round(Math.min((breed ? W * .44 : W * .8) * .66, h0 * .56, 290)), br = hg * 150 / 99, n = G.length, naast = W > H * 1.050, cw = naast ? Math.min(W / n, 480) : W, ch = naast ? H : Math.min(H / n, 420);
    const ps = Math.min(1, cw * .76 / br, (ch - 104) / hg * .92); stap = Math.round(hg * (kast ? .5 : .74)); const ks = Math.min(1, h0 / hg / 2.350); M = { ks, ky: h0 / 2 + hg * ks * .2, W, H, hg, br, breed, ps, cx: breed ? W / 2 - 170 : W / 2, cy: h0 / 2, zicht: h0 / stap / 1.480 + 1 };
    G.forEach((g, i) => { const k = i - (n - 1) / 2; g.x = W / 2 + (naast ? k * cw : 0); g.y = H / 2 + (naast ? 0 : k * ch) - 34; g.knop.style.transform = `translate(${g.x}px, ${(g.y + hg * ps / 2 + 20).toFixed(1)}px) translateX(-50%)`; });
    rol.style.setProperty('--h', hg + 'px'); rol.style.setProperty('--lw', br * ks * 1.120 + 'px'); rol.style.setProperty('--lh', hg * ks * .36 + 'px'); rol.style.setProperty('--s', stap + 'px'); rol.style.setProperty('--p', (H - stap) / 2 + 'px'); rol.style.setProperty('--hh', H + 'px'); naar(nu(), 1); leg();
  };
  const lade = [E('div', 'bb-lade achter'), E('div', 'bb-lade voor')], plaat = E('span'); lade[1].append(plaat); lade.forEach(l => l.setAttribute('aria-hidden', 'true'));
  const tab = () => G.forEach(g => g.r.forEach((r, i) => { const kan = g === act && q > .5; r.a.tabIndex = kan && i === g.i ? 0 : -1; r.t.setAttribute('aria-hidden', String(!kan)); }));
  const stand = () => { const o = !!act && q > .5; d.classList.toggle('open', o); h.textContent = o ? act.n : 'Brievenbus'; rol.classList.toggle('stapel', !o); tab(); };
  const kies = g => { if (act === g) return; act = g; if (g) plaat.textContent = g.n; plek.replaceChildren(...(g ? g.r.map(() => E('i')) : [])); if (g) naar(g.i, 1); bijschrift(); };
  const naarQ = (doel, na) => {
    cancelAnimationFrame(anim0); rol.classList.add('zoom'); const van = q, t0 = performance.now(), ms = rustig() ? 1 : 240 + 300 * Math.abs(doel - van), veer = doel ? 1.300 : 0;
    const f = t => { const u = klem((t - t0) / ms, 0, 1); q = u === 1 ? doel : mix(van, doel, 1 + (veer + 1) * (u - 1) ** 3 + veer * (u - 1) ** 2); leg(); if (u < 1) anim0 = requestAnimationFrame(f); else { rol.classList.remove('zoom'); stand(); if (!doel) kies(null); if (na) na(); leg(); } }; anim0 = requestAnimationFrame(f);
  };
  const open = g => { kies(g); const toets = document.activeElement === g.knop; B.nest(true); naarQ(1, () => { if (toets && act) act.r[act.i].a.focus({ preventScroll: true }); }); };
  const stapel = () => { if (!act) return; const g = act; naarQ(0, () => { if (rol.contains(document.activeElement) || document.activeElement === te || document.activeElement === document.body) g.knop.focus({ preventScroll: true }); }); };
  const tik = r => {
    if (q < .5) return open(r.g); if (r.g !== act) return; const i = act.r.indexOf(r), b = r.b; if (i !== act.i || Math.abs(waar() - i) > .5) return naar(i);
    if (r.st !== 'dicht') return B.open(b, r.env); op = op === b.id ? '' : b.id; bijschrift(); if (!rustig()) r.env.animate([{ rotate: '0deg' }, { rotate: '1.500deg' }, { rotate: '-1.500deg' }, { rotate: '0deg' }], 260);
  };
  const teken = () => {
    const L = B.lijst(), K = B.klaar(), t = b => b.op || b.created, oud = Object.fromEntries(G.map(g => [g.k, { i: g.i, id: (g.r[g.i] || { b: {} }).b.id }])), was = act && act.k, met = rol.contains(document.activeElement);
    const los = (id, n) => { let v = 7 * n; for (const c of id) v = (v * 31 + c.charCodeAt(0)) % 9973; return v / 9973 * 2 - 1; };
    const maak = (k, n, rij) => {
      if (!rij.length) return null; const g = { k, n, i: 0, sch: k === 'aan' ? -3 : 2.500 }; g.r = rij.map(b => { const st = staat(b), t = E('article', 'bb-t ' + st), env = B.envelop(b), r = { g, b, st, t, env, w1: los(b.id, 1), w2: los(b.id, 2), w3: los(b.id, 3) }; r.a = kn('bb-e', '', () => tik(r), titel(b)); t.dataset.id = b.id; r.tab = E('span', 'bb-tab', b.naam || (b.op || b.created).slice(0, 4)); r.tab.style.left = [7, 38, 69][rij.indexOf(b) % 3] + '%'; env.append(r.tab); r.a.append(env); t.append(r.a); return r; });
      const o = oud[k], j = o ? g.r.findIndex(r => r.b.id === o.id) : g.r.findIndex(r => isNieuw(r.b)); g.i = j >= 0 ? j : o ? Math.min(o.i, rij.length - 1) : 0;
      const nieuw = rij.filter(isNieuw).length, con = rij.filter(b => b.concept).length, m = E('small', nieuw ? 'nieuw' : '', `${rij.length} brie${rij.length === 1 ? 'f' : 'ven'}${nieuw ? `, ${nieuw} nieuw` : con ? `, ${con} nog niet afgegeven` : ''}`); g.knop = kn('bb-naam ' + k, '', () => open(g)); g.knop.append(E('b', null, n), m); return g;
    };
    G = [maak('aan', 'Aangekomen', L.filter(b => staat(b) === 'aan').sort((a, b) => (t(a) < t(b) ? 1 : -1))), maak('dicht', 'Onderweg', [...L.filter(b => b.concept), ...L.filter(b => staat(b) === 'dicht').sort((a, b) => (t(a) < t(b) ? -1 : 1))])].filter(Boolean);
    zk.replaceChildren(); if (K.length) { const s = E('section', 'bb-zk'); s.append(E('h2', null, 'Uit je Zettelkasten')); for (const b of K) { const r = E('div', 'bb-r'), m = E('span'); m.append(E('b', null, b.titel), E('small', null, 'Komt aan op ' + dag(b.op))); r.append(m, kn('', 'Overnemen', () => B.over(b)), kn('stil', 'Niet nodig', () => B.nee(b))); s.append(r); } zk.append(s); }
    laag.replaceChildren(...lade, ...G.flatMap(g => [g.knop, ...g.r.map(r => r.t)])); rol.classList.toggle('leeg', !G.length); if (!G.length && !K.length) { const v = E('div', 'bb-leeg'); v.innerHTML = B.bus(); v.append(E('p', null, 'Nog geen brieven. Schrijf er een aan jezelf en kies wanneer hij aankomt.')); laag.append(v); }
    const g = was && G.find(g => g.k === was); act = null; if (g) kies(g); else if (was) { cancelAnimationFrame(anim0); q = 0; kies(null); setTimeout(() => { if (!act) B.nest(false); }, 300); }   // de laatste brief van deze stapel is weg
    stand(); meet(); if (met && act && q > .5) act.r[act.i].a.focus({ preventScroll: true });
  };
  rol.addEventListener('scroll', vraag, { passive: true }); new ResizeObserver(meet).observe(rol);
  d.addEventListener('keydown', e => { const n = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!n || !act || q < .5) return; e.preventDefault(); const i = klem(act.i + richt(n), 0, act.r.length - 1), met = rol.contains(document.activeElement); naar(i); if (met) { act.r[i].a.tabIndex = 0; act.r[i].a.focus({ preventScroll: true }); } });
  /* knijpen, of ctrl + scrollen: de stapel volgt je vingers, zoals de plank */
  const dichtst = (px, py) => { const v = rol.getBoundingClientRect(); return G.reduce((b, g) => (Math.hypot(g.x - px + v.left, g.y - py + v.top) < Math.hypot(b.x - px + v.left, b.y - py + v.top) ? g : b)); };
  const pak = (px, py) => { cancelAnimationFrame(anim0); rol.classList.add('zoom'); if (!act) kies(dichtst(px, py)); return q > .5 ? 1 : 0; }, laat = van => { const doel = Math.abs(q - van) < .1 ? van : 1 - van; if (doel === van) return naarQ(van); if (doel) { B.nest(true); naarQ(1); } else B.nest(false); };
  let kn2 = null; const afst = e => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY) || 1;
  rol.addEventListener('touchstart', e => { if (e.touches.length !== 2 || !G.length) return; if (e.cancelable) e.preventDefault(); kn2 = { d: afst(e), van: pak((e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2) }; }, { passive: false });
  rol.addEventListener('touchmove', e => { if (!kn2 || e.touches.length < 2) return; if (e.cancelable) e.preventDefault(); q = klem(kn2.van + Math.log2(afst(e) / kn2.d) * .9, 0, 1); vraag(); }, { passive: false });
  const kl = e => { if (!kn2 || e.touches.length > 1) return; const v = kn2.van; kn2 = null; laat(v); }; rol.addEventListener('touchend', kl); rol.addEventListener('touchcancel', kl);
  let wk = null, wt = 0, stil = 0;
  /* muis: één tik van het wiel is één brief, en slepen kan ook */
  let wiel = 0, doel = 0; rol.addEventListener('wheel', e => {
    if (!G.length) return; const t = performance.now();
    if (e.ctrlKey) { e.preventDefault(); if (t < stil) { stil = Math.max(stil, t + 120); return; } if (wk == null) wk = pak(e.clientX, e.clientY); q = klem(q - e.deltaY * .006, 0, 1); vraag(); clearTimeout(wt); const af = () => { const v = wk; wk = null; laat(v); }; if (Math.abs(q - wk) > .45) { stil = t + 400; af(); } else wt = setTimeout(af, 160); return; }
    if (!act || q < 1 || Math.abs(e.deltaY) < 50) return; e.preventDefault(); if (t - wiel < 110) return; doel = klem((t - wiel < 500 ? doel : nu()) + richt(Math.sign(e.deltaY)), 0, act.r.length - 1); wiel = t; naar(doel);
  }, { passive: false });
  let sl = null, sleepte = false; rol.addEventListener('pointerdown', e => { sleepte = false; if (e.pointerType === 'mouse' && !e.button && act && q === 1) sl = { y: e.clientY, s: rol.scrollTop, i: nu() }; });
  const los = e => { if (!sl) return; const w = sl, v = w.y - e.clientY; sl = null; if (!sleepte) return; const i = Math.round(waar()); naar(i === w.i && Math.abs(v) > 30 ? i + richt(Math.sign(v)) : i); setTimeout(() => rol.classList.remove('sleep'), 420); };
  d.addEventListener('pointermove', e => { if (!sl) return; if (!e.buttons) return los(e); const v = sl.y - e.clientY; if (!sleepte && Math.abs(v) < 6) return; sleepte = true; rol.classList.add('sleep'); rol.scrollTop = sl.s + v; }); d.addEventListener('pointerup', los);
  rol.addEventListener('click', e => { if (sleepte) { e.stopPropagation(); e.preventDefault(); sleepte = false; } }, true); rol.addEventListener('dragstart', e => e.preventDefault());
  if (B.keuze) {   // enkel in de testversie: twee vormen vergelijken
    const k = E('div', 'bb-keuze'); [['rol', 'Carrousel'], ['kast', 'Archieflade']].forEach(([w, n]) => { const b = kn(kast === (w === 'kast') ? 'aan' : '', n, () => { if (kast === (w === 'kast')) return; const i = nu(); kast = w === 'kast'; B.keuze(w); for (const c of k.children) c.classList.toggle('aan', c === b); if (act) act.i = i; const had = q; q = act ? .3 : 0; meet(); if (act && had > .5) naarQ(1); }); k.append(b); }); kop.after(k);
  }
  teken(); d.oncancel = e => { e.preventDefault(); if (act) B.nest(false); else B.dicht(); }; d.addEventListener('keydown', e => e.stopPropagation()); document.body.append(d); d.showModal(); meet(); h.focus({ preventScroll: true });
  if (!rustig()) d.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: UIT });
  return { d, teken, stapel, sluit: na => { const ruim = () => { d.close(); d.remove(); if (na) na(); }; if (rustig()) return ruim(); d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).finished.then(ruim, ruim); } };
};
})();
