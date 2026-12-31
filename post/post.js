/* Briefjes bij de post. De journal roept postOpen(brief) op; alles wat hier staat is enkel het scherm.
   brief: { kleur, inkt, zegel, van() = de envelop op de plank of null, kaarten: [...], kaft(naam) = adres van een tekening, dicht() = laag sluiten }
   kaart: { soort: 'brief', kop, kaft, kleur, inkt, tekst: [] } · { soort: 'citaat', kop, kaft, kleur, wanneer, tekst, knop, fn } · { soort: 'vouw' of 'schrijf', kop, kaft, kleur, tekst, open(element, opnieuw), stand(), klaar }
        · { titel, n, bij, kaft, kleur, inkt, rijen: [[tekst, rechts]], balken: [12], voet, gezichten: [{ t, r, foto, l, kleur }], fotos: [{ src, t }] }
   Geeft { sluit(klaar) } terug: de kaartjes gaan terug in de envelop en die vliegt naar de krant. */
// de envelop in lagen: binnenkant, zak en klep; heel = dezelfde dichtgeplakt
window.postDelen = kl => {
  const svg = w => `<svg viewBox="0 0 150 99" aria-hidden="true">${w}</svg>`, ton = (p, m) => `color-mix(in srgb, ${kl} ${p}%, ${m || '#3a2410'})`;
  const ZAK = `<path d="M0 3 L0 95 Q0 99 4 99 L146 99 Q150 99 150 95 L150 3 L79 57 Q75 60 71 57 Z" style="fill:${ton(93)}"/><path d="M1 98 L69 47 Q75 43 81 47 L149 98 Q148 99 146 99 L4 99 Q2 99 1 98 Z" style="fill:${kl};filter:drop-shadow(0 -1px 1.500px rgba(40,25,10,.35))"/>`;
  const KLEP = `<path d="M2 0 L148 0 Q151 1 149 3 L80 59 Q75 63 70 59 L1 3 Q-1 1 2 0 Z" style="fill:${ton(97, '#fff')};filter:drop-shadow(0 1.500px 2px rgba(40,25,10,.4))"/>`, BIN = `<rect width="150" height="99" rx="4" style="fill:${ton(72)}"/>`;
  const laag = (c, w) => { const e = document.createElement('div'); e.className = 'po-e ' + c; e.innerHTML = w; return e; }, klep = laag('po-klep', `<div>${svg(KLEP)}</div>`);
  return { binnen: laag('po-binnen', svg(BIN)), zak: laag('po-zak', svg(ZAK)), klep, kf: klep.firstChild, heel: svg(BIN + ZAK + KLEP) };
};
window.postOpen = B => {
  const E = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const d = E('dialog', 'post'), waas = E('div', 'po-waas'), stapel = E('div', 'po-stapel'), stip = E('div', 'po-stip'), x = E('button', 'po-x'), kl = B.kleur, UIT = 'cubic-bezier(.2,.85,.25,1)';
  d.setAttribute('aria-label', B.naam); x.type = 'button'; x.setAttribute('aria-label', 'Sluiten');
  x.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  // ---------- de envelop ----------
  const { binnen, zak, klep, kf, heel } = window.postDelen(kl), delen = [binnen, zak, klep];
  const vlucht = E('div', 'po-vlucht'), draai = E('div', 'po-draai'), voor = B.envelop(), dicht = E('div', 'po-dicht'); dicht.innerHTML = heel; draai.append(voor, dicht); vlucht.append(draai);
  // ---------- de kaartjes ----------
  const VEL = '<svg viewBox="0 0 100 52" preserveAspectRatio="none" aria-hidden="true"><path fill="#f6f1e7" d="M0 5 C14 1 24 6.500 40 4 S70 .8 100 5 V52 H0 Z"/></svg>';
  const kunst = (e, n) => { e.style.backgroundImage = `url(${B.kaft(n)})`; return e; };
  const kop = k => { const h = E('div', 'brk-kop'); h.style.setProperty('--b', k.kleur); if (k.inkt) h.style.setProperty('--bi', k.inkt); h.append(kunst(E('i'), k.kaft), E('b', null, k.kop)); return h; };
  const maak = k => {
    const e = E('section', 'brk' + (k.soort ? ' brief ' + k.soort : '')); e.style.setProperty('--k', k.kleur); if (k.inkt && !k.soort) e.style.setProperty('--i', k.inkt);
    if (k.soort === 'brief') { const t = E('div', 'brk-tek'); for (const r of k.tekst) t.append(E('p', null, r)); e.append(kop(k), t, E('div', 'brk-groet', 'Je journal')); return e; }
    if (k.soort === 'citaat') { const q = E('div', 'brk-quote'); q.append(E('small', null, k.wanneer), E('q', null, k.tekst)); e.append(kop(k), q); if (k.fn) { const b = E('button', 'po-knop', k.knop); b.type = 'button'; b.onclick = ev => { ev.stopPropagation(); k.fn(); }; e.append(b); } return e; }
    if (k.soort === 'mens') {
      const w = E('div', 'brk-mens'), f = E('div', 'rond', k.l), v = E('div', 'brk-vrij'), o = E('div', 'brk-onder'), kn = (t, fn, c) => { const b = E('button', c || 'po-pil', t); b.type = 'button'; b.onclick = ev => { ev.stopPropagation(); fn(b); }; return b; };
      f.style.setProperty('--t', k.tint); Promise.resolve(k.foto).then(s => { if (s) { f.textContent = ''; f.style.backgroundImage = `url("${s}")`; } }); w.append(f, E('strong', null, k.tekst)); if (k.laatst) w.append(E('p', null, k.laatst));
      for (const m of k.vrij) { const b = kn('', m.fn, 'po-pil dag'); b.append(E('b', null, m.t), E('span', null, m.u)); v.append(b); } if (k.vrij.length) w.append(E('small', null, 'Dan heb je nog niets gepland'), v);
      o.append(kn(k.vrij.length ? 'Ander moment' : 'Plan iets', k.ander, 'po-pil'), kn('Al gezien', b => { k.gezien(); b.textContent = 'Genoteerd'; b.disabled = true; setTimeout(B.dicht, 700); }, 'po-stil')); e.append(kop(k), w, o); return e;
    }
    if (k.soort === 'schrijf' || k.soort === 'vouw') {   // een geplooide brief: van jezelf om te lezen, of een leeg blad om te schrijven
      const t = E('div', 'brk-tek kort'), v = E('div', 'brk-blad'), b = E('button', 'po-knop'), p = E('p'); v.append(E('i'), E('i')); b.type = 'button'; t.append(p);
      const zet = () => { const st = k.stand ? k.stand() : 'lees'; p.textContent = st === 'dicht' ? k.klaar : k.tekst; b.textContent = { lees: 'Vouw open', nieuw: 'Schrijf je brief', concept: 'Schrijf verder', dicht: 'Nog iets toevoegen' }[st]; e.classList.toggle('klaar', st === 'dicht'); };
      const open = ev => { ev.stopPropagation(); if (!e.inert) k.open(v, zet); }; b.onclick = open; v.onclick = open; zet(); e.append(kop(k), t, v, b); return e;
    }
    const n = E('div', 'brk-n'), nb = E('b', null, String(k.n)); n.append(nb, E('span', null, k.bij)); e._n = nb; e._tot = k.n;
    e.append(kunst(E('div', 'brk-kunst'), k.kaft), E('h3', null, k.titel), n);
    if (k.fotos) { const f = E('div', 'brk-f'); for (const p of k.fotos.slice(0, 3)) { const g = E('figure'), i = E('div'); Promise.resolve(p.src).then(s => { if (s) i.style.backgroundImage = `url("${s}")`; }); g.append(i, E('figcaption', null, p.t)); f.append(g); } e.append(f); return e; }
    const v = E('div', 'brk-vel'), w = E('div', 'brk-in'); v.innerHTML = VEL; v.append(w); e.append(v);
    if (k.balken) { const m = Math.max(1, ...k.balken), g = E('div', 'brk-bal'); k.balken.forEach((a, i) => { const c = E('div', a === m ? 'top' : ''), s = E('i'); s.style.height = a / m * 78 + '%'; c.append(s, 'jfmamjjasond'[i]); g.append(c); }); w.append(g); e._bal = g; }
    if (k.gezichten) { const g = E('div', 'brk-g'); for (const p of k.gezichten.slice(0, 3)) { const f = E('figure'), r = E('div', 'rond', p.foto ? '' : p.l); r.style.setProperty('--t', p.kleur || '#529480'); if (p.foto) r.style.backgroundImage = `url("${p.foto}")`; f.append(r, p.t, E('small', null, p.r)); g.append(f); } w.append(g); }
    (k.rijen || []).slice(0, 4).forEach(([a, b], i) => { const r = E('div', 'brk-r' + (i ? '' : ' top')); r.append(E('span', null, a)); if (b) r.append(E('em', null, b)); w.append(r); });
    if (k.voet) w.append(E('p', 'brk-bij', k.voet));
    return e;
  };
  const K = B.kaarten.map(maak), gezien = new Set(); let nu = 0, klaar = false, weg = false; stapel.append(...K); if (K.length > 1) K.forEach(() => stip.append(E('i')));
  const W = () => K[0].offsetWidth, stap = () => W() * (innerWidth > 800 ? .94 : 1.03);
  const zet = (sch = 0) => K.forEach((e, i) => { const o = i - nu + sch, a = Math.abs(o); e.style.transform = `translate(${(o * stap()).toFixed(1)}px, ${(a * a * 9).toFixed(1)}px) rotate(${(Math.max(-3, Math.min(3, o)) * 3.2).toFixed(2)}deg) scale(${Math.max(.7, 1 - Math.min(a, 2) * .11).toFixed(3)})`; e.style.zIndex = 50 - Math.round(a * 4); e.style.opacity = a > 2.4 ? 0 : 1; e.classList.toggle('zij', Math.round(o) !== 0); });
  const toon = () => {
    zet(); [...stip.children].forEach((s, i) => s.classList.toggle('nu', i === nu)); K.forEach((e, i) => { e.inert = i !== nu; });
    const e = K[nu]; if (gezien.has(nu) || rustig) return; gezien.add(nu);
    if (e._bal) [...e._bal.querySelectorAll('i')].forEach((s, i) => s.animate([{ transform: 'scaleY(0)' }, { transform: 'none' }], { duration: 420, delay: 120 + i * 30, easing: UIT, fill: 'backwards' }));
    if (e._n && e._tot > 4) { const t0 = performance.now(), f = t => { const q = Math.min(1, Math.max(0, (t - t0) / 700)); e._n.textContent = Math.round(e._tot * (1 - (1 - q) ** 3)); if (q < 1 && d.isConnected) requestAnimationFrame(f); }; e._n.textContent = 0; requestAnimationFrame(f); }
  };
  const naar = i => { nu = Math.max(0, Math.min(K.length - 1, i)); toon(); K[nu].tabIndex = -1; K[nu].focus({ preventScroll: true }); };
  // ---------- vegen, tikken, toetsen ----------
  let g = null;
  d.addEventListener('pointerdown', e => { if (!klaar || weg || e.target.closest('button, .brk:not(.zij) .brk-blad')) return; g = { x: e.clientX, y: e.clientY, t: performance.now(), dx: 0, op: document.elementsFromPoint(e.clientX, e.clientY).find(q => q.classList && q.classList.contains('brk')) }; });
  addEventListener('pointermove', beweeg); addEventListener('pointerup', los); addEventListener('pointercancel', los); addEventListener('resize', her);
  function beweeg(e) { if (!g) return; g.dx = e.clientX - g.x; if (Math.abs(g.dx) < 6 && !g.sleep) return; g.sleep = true; stapel.classList.add('sleept'); let q = g.dx / stap(); if ((nu === 0 && q > 0) || (nu === K.length - 1 && q < 0)) q *= .3; zet(q); }
  function los(e) {
    if (!g) return; const h = g; g = null; stapel.classList.remove('sleept');
    if (h.sleep) { const v = h.dx / Math.max(1, performance.now() - h.t); naar(nu + (Math.abs(h.dx) > stap() * .28 || Math.abs(v) > .45 ? (h.dx < 0 ? 1 : -1) : 0)); return; }
    if (e.type === 'pointercancel') return;
    if (!h.op) { B.dicht(); return; } const i = K.indexOf(h.op); if (i !== nu) naar(i); else if (!K[nu].querySelector('button') && nu < K.length - 1) naar(nu + 1);
  }
  function her() { if (klaar) zet(); }
  d.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); if (klaar) naar(nu + (e.key === 'ArrowRight' ? 1 : -1)); } });
  d.oncancel = e => { e.preventDefault(); B.dicht(); }; x.onclick = () => B.dicht();
  // ---------- openen en sluiten ----------
  const anim = (e, k, o) => e.animate(k, { fill: 'forwards', easing: UIT, ...o }).finished.catch(() => {});
  const vanaf = () => { const v = B.van(), r = v && v.getBoundingClientRect(), eb = Math.min(innerWidth * .84, innerHeight * .62, 470); return r && r.width > 20 && r.right > 0 && r.left < innerWidth ? `translate(${r.left + r.width / 2 - innerWidth / 2}px, ${r.top + r.height / 2 - innerHeight / 2}px) rotate(-7deg) scale(${v.offsetWidth / eb})` : `translate(0, ${innerHeight * .8}px) rotate(-7deg) scale(.6)`; };
  // de kaartjes zitten dwars in de envelop
  const eb = () => binnen.offsetWidth, IN = () => `translate(0, 10px) rotate(-90deg) scale(${(eb() * .62 / W()).toFixed(3)})`, UITG = () => `translate(0, ${(-eb() * .56).toFixed(0)}px) rotate(-90deg) scale(${(eb() * .62 / W()).toFixed(3)})`;
  document.body.append(d); d.append(waas, stapel, stip, x); d.showModal(); x.style.opacity = stip.style.opacity = 0;
  const begin = async () => {
    const samen = K.map((e, i) => { e.style.transition = 'none'; e.style.transform = `rotate(${[0, 1.2, -1][i % 3]}deg)`; e.style.zIndex = 50 - i; e.style.opacity = i > 3 ? 0 : 1; return e; });
    if (!rustig) {
      stapel.style.visibility = 'hidden'; d.append(vlucht); const van = vanaf(); if (B.weg) B.weg(true);
      anim(waas, [{ opacity: 0 }, { opacity: 1 }], { duration: 420 });
      anim(draai, [{ transform: 'rotateY(0)' }, { transform: 'rotateY(180deg)' }], { duration: 720, easing: 'cubic-bezier(.45,.05,.3,1)' });
      await anim(vlucht, [{ transform: van }, { transform: 'none' }], { duration: 720, easing: 'cubic-bezier(.35,.05,.2,1)' }); if (weg) return;
      d.append(...delen); vlucht.remove(); stapel.style.visibility = ''; stapel.style.transform = IN();
      await anim(kf, [{ transform: 'rotateX(0)' }, { transform: 'rotateX(90deg)' }], { duration: 150, easing: 'ease-in' }); klep.classList.add('op'); if (weg) return;
      await anim(kf, [{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(180deg)' }], { duration: 170, easing: 'ease-out' }); if (weg) return;
      await anim(stapel, [{ transform: IN() }, { transform: UITG() }], { duration: 420, easing: 'cubic-bezier(.4,0,.3,1)' }); if (weg) return;
      stapel.style.zIndex = 35;
      for (const e of delen) anim(e, [{ transform: 'none' }, { transform: `translateY(${innerHeight}px) rotate(5deg)` }], { duration: 520, easing: 'cubic-bezier(.5,0,.8,.5)' });
      await anim(stapel, [{ transform: UITG() }, { transform: 'none' }], { duration: 560 }); if (weg) return;
      stapel.getAnimations().forEach(a => a.cancel()); stapel.style.transform = '';
    }
    samen[0].offsetWidth; samen.forEach(e => { e.style.transition = ''; }); klaar = true; toon(); for (const e of [x, stip]) { e.style.opacity = ''; if (!rustig) e.animate([{ opacity: 0 }, { opacity: 1 }], 240); } K[nu].tabIndex = -1; K[nu].focus({ preventScroll: true });
  };
  begin();
  return { d, sluit: async na => {
    if (weg) return; weg = true; removeEventListener('pointermove', beweeg); removeEventListener('pointerup', los); removeEventListener('pointercancel', los); removeEventListener('resize', her);
    x.style.opacity = stip.style.opacity = 0;
    if (!rustig && klaar) {
      K.forEach((e, i) => { const o = i - nu; e.style.transform = `rotate(${[0, 1.2, -1][Math.abs(o) % 3]}deg)`; if (Math.abs(o) > 2) e.style.opacity = 0; });
      for (const e of delen) { e.getAnimations().forEach(a => a.cancel()); anim(e, [{ transform: `translateY(${innerHeight * .8}px)` }, { transform: 'none' }], { duration: 300 }); }
      kf.getAnimations().forEach(a => a.cancel()); kf.style.transform = 'rotateX(180deg)';
      await anim(stapel, [{ transform: 'none' }, { transform: UITG() }], { duration: 300, easing: 'cubic-bezier(.4,0,.3,1)' }); stapel.style.zIndex = 20;
      await anim(stapel, [{ transform: UITG() }, { transform: IN() }], { duration: 200, easing: 'ease-in' }); klep.classList.remove('op'); await anim(kf, [{ transform: 'rotateX(180deg)' }, { transform: 'rotateX(0)' }], { duration: 150 });
      for (const e of [...delen, stapel]) e.remove(); d.append(vlucht); vlucht.getAnimations().forEach(a => a.cancel()); draai.getAnimations().forEach(a => a.cancel());
      anim(waas, [{ opacity: 1 }, { opacity: 0 }], { duration: 380 }); anim(draai, [{ transform: 'rotateY(180deg)' }, { transform: 'rotateY(360deg)' }], { duration: 400 });
      await anim(vlucht, [{ transform: 'none' }, { transform: vanaf() }], { duration: 400, easing: 'cubic-bezier(.4,0,.3,1)' });
    }
    if (B.weg) B.weg(false); d.close(); d.remove(); if (na) na();
  } };
};
