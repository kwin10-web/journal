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
  const d = E('dialog', 'bb'), kop = E('header', 'bb-kop'), zk = E('div'), vlak = E('div', 'bb-vlak'), rol = E('div', 'bb-rol'), on = E('div', 'bb-on'), x = kn('bv-x', '', () => B.dicht(), 'Sluiten'), nw = kn('bb-nieuw', '', () => B.schrijf(nw)); x.innerHTML = KRUIS; nw.innerHTML = PEN; nw.append('Schrijf een brief'); d.setAttribute('aria-label', 'Brievenbus');
  const h = E('h1', null, 'Brievenbus'); h.tabIndex = -1; kop.append(h, nw, x); on.setAttribute('aria-live', 'polite'); vlak.append(rol, on); d.append(kop, zk, vlak);
  const titel = b => b.naam || b.titel || { jaar: b.op.slice(5) === '12-31' ? 'Einde ' + b.op.slice(0, 4) : 'Nieuwjaar', jarig: b.oud ? `Als je ${b.oud} wordt` : 'Verjaardag' }[b.naar] || voluit(b.op);
  const ligt = b => b.naar === 'bewaard' || b.op <= B.vandaag, staat = b => (b.concept ? 'concept' : ligt(b) ? 'aan' : 'dicht');
  /* de brieven liggen onder elkaar zoals de boeken naast elkaar: één recht in het midden, de andere kantelen weg. Boven wat nog komt, onder wat al aangekomen is */
  let R = [], id = '', op = '', stap = 1, raf = 0;
  const nu = () => Math.max(0, R.findIndex(r => r.b.id === id));
  const naar = (i, vlug) => { i = Math.max(0, Math.min(R.length - 1, i)); rol.scrollTo({ top: i * stap, behavior: vlug || rustig() ? 'instant' : 'smooth' }); };
  const bijschrift = () => {
    const r = R[nu()]; on.hidden = !r; if (!r) return; const { b, st, env } = r, nieuw = st === 'aan' && !b.open && b.naar !== 'bewaard', k = E('div', 'bb-k');
    const s = st === 'concept' ? 'Tik om verder te schrijven' : st === 'dicht' ? (titel(b) === voluit(b.op) ? '' : dag(b.op) + ', ') + nog(B.vandaag, b.op) : b.naar === 'bewaard' ? 'Geschreven op ' + dag(b.created.slice(0, 10)) : b.open ? 'Aangekomen op ' + dag(b.op) : 'Nog niet gelezen';
    if (st === 'dicht' && op === b.id) { if (b.verder) k.append(kn('', 'Schrijf verder', () => B.open(b, env))); else k.append(E('p', null, 'Dichtgeplakt tot dan.')); k.append(kn('stil', 'Weggooien', () => B.weg(b))); }
    on.replaceChildren(E('small', nieuw ? 'nieuw' : '', { concept: 'Nog niet afgegeven', dicht: 'Onderweg', aan: nieuw ? 'Nieuw' : 'Aangekomen' }[st]), E('b', null, titel(b)), E('span', null, s), k);
  };
  const leg = () => {
    raf = 0; if (!R.length) return; const y = rol.scrollTop / stap, vlak0 = rustig(), best = Math.max(0, Math.min(R.length - 1, Math.round(y))), zicht = rol.clientHeight / stap / 1.480 + 1;
    R.forEach(({ t, a }, i) => { const v = i - y, f = Math.min(1, Math.abs(v)), uit = Math.abs(v) > zicht; t.style.visibility = uit ? 'hidden' : ''; if (uit) return; t.style.zIndex = 100 - Math.round(Math.abs(v)); a.style.transform = `translateY(${(-Math.sign(v) * Math.max(0, Math.abs(v) - 1) * stap * .26).toFixed(1)}px) perspective(900px) rotateX(${vlak0 ? 0 : (-44 * Math.max(-1, Math.min(1, v))).toFixed(1)}deg) scale(${(1 - .1 * f - .07 * Math.min(4, Math.max(0, Math.abs(v) - 1))).toFixed(3)})`; a.style.setProperty('--sch', (.16 * f).toFixed(3)); });
    if (R[best].b.id !== id) { id = R[best].b.id; op = ''; bijschrift(); }
  };
  const meet = () => { const H = rol.clientHeight, W = rol.clientWidth; if (!H || !R.length) return; const i = nu(), hg = Math.round(Math.min(W * .8 * .66, H * .56, 290)); stap = Math.round(hg * .74); rol.style.setProperty('--h', hg + 'px'); rol.style.setProperty('--s', stap + 'px'); rol.style.setProperty('--p', (H - stap) / 2 + 'px'); naar(i, 1); leg(); };
  const tik = b => {
    const i = R.findIndex(r => r.b.id === b.id), r = R[i]; if (!r) return; if (b.id !== id || Math.abs(rol.scrollTop / stap - i) > .5) return naar(i);
    if (r.st !== 'dicht') return B.open(b, r.env); op = op === b.id ? '' : b.id; bijschrift(); if (!rustig()) r.env.animate([{ rotate: '0deg' }, { rotate: '1.500deg' }, { rotate: '-1.500deg' }, { rotate: '0deg' }], 260);
  };
  const teken = () => {
    const L = B.lijst(), K = B.klaar(), t = b => b.op || b.created, af = (a, b) => (t(a) < t(b) ? 1 : -1), vorig = nu(), was = R.some(r => r.b.id === id), met = R.length && rol.contains(document.activeElement);
    const rij = [...L.filter(b => staat(b) === 'dicht').sort(af), ...L.filter(b => b.concept), ...L.filter(b => staat(b) === 'aan').sort(af)];
    R = rij.map(b => { const st = staat(b), t = E('article', 'bb-t ' + st), env = B.envelop(b), a = kn('bb-e', '', () => tik(b), titel(b)); t.dataset.id = b.id; a.append(env); t.append(a); return { b, st, t, a, env }; });
    if (!rij.some(b => b.id === id)) { const r = was ? R[Math.min(vorig, R.length - 1)] : R.find(r => r.st === 'aan' && !r.b.open && r.b.naar !== 'bewaard') || R.find(r => r.st === 'concept') || R.find(r => r.st === 'aan') || R[R.length - 1]; id = r ? r.b.id : ''; op = ''; }
    zk.replaceChildren(); if (K.length) { const s = E('section', 'bb-zk'); s.append(E('h2', null, 'Uit je Zettelkasten')); for (const b of K) { const r = E('div', 'bb-r'), m = E('span'); m.append(E('b', null, b.titel), E('small', null, 'Komt aan op ' + dag(b.op))); r.append(m, kn('', 'Overnemen', () => B.over(b)), kn('stil', 'Niet nodig', () => B.nee(b))); s.append(r); } zk.append(s); }
    rol.classList.toggle('leeg', !R.length); if (R.length) rol.replaceChildren(...R.map(r => r.t)); else if (K.length) rol.replaceChildren(); else { const v = E('div', 'bb-leeg'); v.innerHTML = B.bus(); v.append(E('p', null, 'Nog geen brieven. Schrijf er een aan jezelf en kies wanneer hij aankomt.')); rol.replaceChildren(v); }
    bijschrift(); meet(); if (met && R.length) R[nu()].a.focus({ preventScroll: true });
  };
  rol.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(leg); }, { passive: true }); new ResizeObserver(meet).observe(rol);
  rol.addEventListener('focusin', e => { const i = R.findIndex(r => r.a === e.target); if (i >= 0 && e.target.matches(':focus-visible') && R[i].b.id !== id) naar(i); });
  d.addEventListener('keydown', e => { const n = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!n || !R.length) return; e.preventDefault(); const i = Math.max(0, Math.min(R.length - 1, nu() + n)); naar(i); if (rol.contains(document.activeElement)) R[i].a.focus({ preventScroll: true }); });
  /* muis: één tik van het wiel is één brief, en slepen kan ook */
  let wiel = 0, doel = 0; rol.addEventListener('wheel', e => { if (e.ctrlKey || !R.length || Math.abs(e.deltaY) < 50) return; e.preventDefault(); const t = performance.now(); if (t - wiel < 110) return; doel = Math.max(0, Math.min(R.length - 1, (t - wiel < 500 ? doel : nu()) + Math.sign(e.deltaY))); wiel = t; naar(doel); }, { passive: false });
  let sl = null, sleepte = false; rol.addEventListener('pointerdown', e => { sleepte = false; if (e.pointerType === 'mouse' && !e.button && R.length) sl = { y: e.clientY, s: rol.scrollTop, i: nu() }; });
  const los = e => { if (!sl) return; const w = sl, v = w.y - e.clientY; sl = null; if (!sleepte) return; const i = Math.round(rol.scrollTop / stap); naar(i === w.i && Math.abs(v) > 30 ? i + Math.sign(v) : i); setTimeout(() => rol.classList.remove('sleep'), 420); };
  d.addEventListener('pointermove', e => { if (!sl) return; if (!e.buttons) return los(e); const v = sl.y - e.clientY; if (!sleepte && Math.abs(v) < 6) return; sleepte = true; rol.classList.add('sleep'); rol.scrollTop = sl.s + v; }); d.addEventListener('pointerup', los);
  rol.addEventListener('click', e => { if (sleepte) { e.stopPropagation(); e.preventDefault(); sleepte = false; } }, true); rol.addEventListener('dragstart', e => e.preventDefault());
  teken(); d.oncancel = e => { e.preventDefault(); B.dicht(); }; d.addEventListener('keydown', e => e.stopPropagation()); document.body.append(d); d.showModal(); meet(); h.focus({ preventScroll: true });
  if (!rustig()) d.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: UIT });
  return { d, teken, sluit: na => { const ruim = () => { d.close(); d.remove(); if (na) na(); }; if (rustig()) return ruim(); d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).finished.then(ruim, ruim); } };
};
})();
