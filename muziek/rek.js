/* Het rek: door je platen of cassettes bladeren zoals door de boeken op het homescreen.
   Zijwaarts vegen, scrollen of de pijltjes = bladeren. Naar beneden trekken = eruit nemen en naar de speler slepen. Lang drukken of rechts klikken = menu.
   o: { maak(x) tekent één stuk, breed(vorm, W, H) = breedte, midden(x, i), tik(x, el), doel(x, y) = boven de speler?, laag() = waar het gesleepte stuk in ligt,
        lang(x, el) = menu, plek() = waar het stuk in de speler past, rol(pos) = het rek beweegt, leg(x, el) = losgelaten op de speler (mag een belofte teruggeven), rustig() } */
window.MuziekRek = o => {
  const el = (k, t = 'div') => { const e = document.createElement(t); e.className = k; return e; };
  const host = el('rek'), baan = el('rek-baan'), klem = (x, a, b) => Math.max(a, Math.min(b, x));
  let X = [], N = [], vorm = 'plaat', pos = 0, doel = 0, v = 0, raf = 0, t0 = 0, B = 200, hoog = 200, laatst = -1, draait = null;
  host.append(baan); host.tabIndex = -1;

  function teken() {
    const plaat = vorm === 'plaat', g1 = B * (plaat ? .98 : .8), g2 = B * (plaat ? (host.clientWidth > B * 5 ? .66 : .46) : .36), kantel = klem(v * 1.4, -14, 14);
    N.forEach((n, i) => {
      const d = i - pos, a = Math.abs(d), zie = a < 7.5; n.hidden = !zie; if (!zie) return;
      const k = Math.min(1, a), s = Math.sign(d), x = s * (k * g1 + Math.max(0, a - 1) * g2);
      n.style.transform = `translate3d(${x}px,0,${-k * B * .55 - Math.max(0, a - 1) * B * .08}px) rotateY(${-s * k * (plaat ? 52 : 46) + kantel}deg)`;
      n.style.zIndex = 100 - Math.round(a * 10); n.style.opacity = klem(7.2 - a, 0, 1); n.classList.toggle('midden', a < .5);
    });
    o.rol?.(pos);
    const m = klem(Math.round(pos), 0, X.length - 1); if (m !== laatst && X.length) { laatst = m; o.midden(X[m], m); }
  }
  function stap(nu) {
    raf = 0; const dt = Math.min(32, nu - t0) / 1000; t0 = nu;
    if (draait) {   // het rek dat vanzelf ronddraait
      const p = Math.min(1, (nu - draait.t) / draait.ms), was = pos; pos = draait.van + (draait.naar - draait.van) * (1 - (1 - p) ** 3.2); v = (pos - was) / Math.max(dt, .001);
      if (p === 1) { const k = draait.klaar; draait = null; doel = pos; v = 0; teken(); k(); return; }
    } else if (!H.sleep) {
      v += ((doel - pos) * 130 - v * 21) * dt; pos += v * dt;
      if (Math.abs(doel - pos) < .001 && Math.abs(v) < .01) { pos = doel; v = 0; teken(); return; }
    } else v *= .86;
    teken(); loop();
  }
  const loop = () => { if (!raf) raf = requestAnimationFrame(stap); };
  const start = () => { if (!raf) t0 = performance.now(); loop(); };
  function naar(i, meteen) { doel = klem(i, 0, X.length - 1); if (meteen || o.rustig()) { pos = doel; v = 0; teken(); } else start(); }
  // verandert de plaats voor het rek, dan schuift het zacht mee; stil = meteen, om te kunnen meten
  let mt = 0, mid = null;
  function meet(stil) {
    const W = host.clientWidth, h = host.clientHeight; if (!W || !h) return; const oud = B, r = host.getBoundingClientRect(), m = r.top + h / 2;
    maten(W, h); if (stil !== true && mt === W && mid != null && Math.abs(m - mid) > 2 && !o.rustig()) baan.animate([{ transform: `translateY(${mid - m}px) scale(${oud / B})` }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.8,.2,1)' });
    mt = W; mid = m;
  }
  function maten(W, h) { B = o.breed(vorm, W, h); hoog = vorm === 'plaat' ? B : B / 1.58; baan.style.setProperty('--b', B + 'px'); baan.style.setProperty('--h', hoog + 'px'); teken(); }
  new ResizeObserver(meet).observe(host);

  /* slepen: zijwaarts = bladeren, naar beneden = eruit nemen */
  const H = { sleep: false }; let p = null, druk = 0;
  const stuk = e => e.target.closest?.('.rek-stuk');
  host.addEventListener('pointerdown', e => {
    if (p || (e.button && e.pointerType === 'mouse') || draait) return; const n = stuk(e);
    p = { id: e.pointerId, x: e.clientX, y: e.clientY, pos, n, soort: '', lx: e.clientX, lt: e.timeStamp, v: 0 }; doel = pos; v = 0;
    clearTimeout(druk); if (n && !n.x.vast && e.pointerType !== 'mouse') druk = setTimeout(() => { if (p?.n === n && !p.soort) { p.soort = 'lang'; navigator.vibrate?.(8); o.lang(n.x, n.firstChild); } }, 500);
  });
  host.addEventListener('pointermove', e => {
    if (!p || e.pointerId !== p.id) return kijk(e);
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (!p.soort) {
      if (Math.hypot(dx, dy) < 9) return; clearTimeout(druk); host.setPointerCapture(p.id);
      p.soort = p.n && !p.n.x.vast && dy > Math.abs(dx) * .9 ? 'hand' : 'blad'; if (p.soort === 'hand') neem(e); else { H.sleep = true; p.x = e.clientX; start(); }
    }
    const dt = Math.max(1, e.timeStamp - p.lt), w = (e.clientX - p.lx) / dt; p.v = p.v * .6 + w * .4; p.lx = e.clientX; p.lt = e.timeStamp;
    if (p.soort === 'blad') { const r = pos, per = B * .72; let q = p.pos - (e.clientX - p.x) / per; if (q < 0) q *= .35; if (q > X.length - 1) q = X.length - 1 + (q - X.length + 1) * .35; pos = q; v = (pos - r) / dt * 1000 * .5; teken(); }
    else if (p.soort === 'hand') volg(e);
  });
  const los = e => {
    if (!p || e.pointerId !== p.id) return; const q = p; p = null; H.sleep = false; clearTimeout(druk); if (q.soort === 'lang') { naar(Math.round(pos)); return; }
    if (q.soort === 'hand') return laat(q, e.type === 'pointercancel');
    if (q.soort === 'blad') { const vaart = e.timeStamp - q.lt > 80 ? 0 : -q.v / (B * .72); doel = klem(Math.round(pos + vaart * 210), 0, X.length - 1); v = vaart * 1000; start(); return; }
    if (e.type === 'pointercancel') { naar(Math.round(pos)); return; }
    if (q.n) { const i = N.indexOf(q.n); if (i === Math.round(pos)) o.tik(q.n.x, q.n.firstChild); else naar(i); } else naar(Math.round(pos));
  };
  host.addEventListener('pointerup', los); host.addEventListener('pointercancel', los);
  host.addEventListener('contextmenu', e => { e.preventDefault(); const n = stuk(e); if (n && !n.x.vast && e.pointerType !== 'touch') o.lang(n.x, n.firstChild); });
  let wiel = 0, wt = 0; host.addEventListener('wheel', e => { if (e.ctrlKey) return; e.preventDefault(); if (draait) return; wiel += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 30 : 1); if (Math.abs(wiel) > 45) { naar(Math.round(doel) + Math.sign(wiel) * Math.max(1, Math.round(Math.abs(wiel) / 130))); wiel = 0; } clearTimeout(wt); wt = setTimeout(() => { wiel = 0; }, 160); }, { passive: false });

  // het stuk dat je vasthoudt: een kopie die je vinger volgt en meezwaait
  let hand = null;
  function neem(e) {
    const n = p.n, r = n.firstChild.getBoundingClientRect(), L = o.laag(), k = el('rek-hand'); k.append(n.firstChild.cloneNode(true)); naar(N.indexOf(n));
    k.style.width = B + 'px'; k.style.height = hoog + 'px'; L.append(k); const q = L.getBoundingClientRect(); n.classList.add('weg'); k.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`; navigator.vibrate?.(8);
    hand = { k, n, L: q, ox: (e.clientX - r.left) / r.width * B, oy: (e.clientY - r.top) / r.height * hoog, r, zwaai: 0, y0: e.clientY, plek: o.plek?.() }; document.body.classList.add('sleept'); o.neem?.(n.x); volg(e);
  }
  function volg(e) { const h = hand; h.zwaai = h.zwaai * .8 + klem(p.v * 9, -16, 16) * .2; h.x = e.clientX - h.L.left - h.ox; h.y = e.clientY - h.L.top - h.oy; const op = o.doel(e.clientX, e.clientY);
    // hoe dichter bij de speler, hoe meer het stuk al de maat van de speler krijgt en rechtop komt
    const g = h.plek, ver = g ? klem((e.clientY - h.y0) / Math.max(60, g.top + g.height / 2 - h.y0), 0, 1) : 0, s = 1.05 + ((g ? g.width / B : 1) - 1.05) * ver * ver;
    h.k.style.transform = `translate(${h.x}px,${h.y}px) rotate(${op ? h.zwaai * .3 : h.zwaai}deg) scale(${s})`; if (op && !h.op) navigator.vibrate?.(8); h.op = op; h.k.classList.toggle('raak', op); }
  async function laat(q, stop) {
    const h = hand; hand = null; document.body.classList.remove('sleept'); const klaar = () => { h.k.remove(); h.n.classList.remove('weg'); };
    if (h.op && !stop) { h.k.classList.add('wacht'); try { await o.leg(h.n.x, h.k.firstChild); } finally { klaar(); if (!o.rustig()) h.n.animate([{ opacity: 0 }, { opacity: 1 }], 500); } return; }
    o.laat?.(); const r = h.n.firstChild.getBoundingClientRect();
    if (o.rustig()) return klaar(); h.k.animate([{ transform: h.k.style.transform }, { transform: `translate(${r.left - h.L.left}px,${r.top - h.L.top}px)` }], { duration: 300, easing: 'cubic-bezier(.3,1.3,.5,1)' }).finished.then(klaar, klaar);
  }
  // met de muis: de middelste kantelt een beetje mee
  function kijk(e) { if (e.pointerType !== 'mouse' || o.rustig()) return; const r = host.getBoundingClientRect(); baan.style.setProperty('--kx', ((e.clientX - r.left) / r.width - .5).toFixed(3)); baan.style.setProperty('--ky', ((e.clientY - r.top) / r.height - .5).toFixed(3)); }

  return {
    host, meet, stap: d => { if (!draait) naar(Math.round(doel) + d); }, nu: () => X[klem(Math.round(doel), 0, X.length - 1)], bezig: () => !!(p || hand || draait),
    // de stukken waarvoor test(x) waar is, zitten in de speler: hun plaats in het rek blijft leeg
    merk(test) { N.forEach(n => n.classList.toggle('uit', test(n.x))); },
    ga: x => { const i = X.indexOf(x); if (i >= 0) naar(i); return i >= 0; },
    // het middelste vak van het rek, ook als het rek er nog naartoe schuift
    vak() { meet(true); const r = host.getBoundingClientRect(); return { left: r.left + (r.width - B) / 2, top: r.top + (r.height - hoog) / 2, width: B, height: hoog }; },
    // één voor één op hun plaats vallen
    val() { if (o.rustig()) return; N.forEach((n, i) => { const d = Math.abs(i - pos); if (d < 5) n.firstChild.animate([{ opacity: 0, transform: 'translateY(-70px) rotate(-5deg)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: d * 75, fill: 'backwards', easing: 'cubic-bezier(.25,1.35,.45,1)' }); }); },
    zet(items, v2, i) {
      vorm = v2; X = items; laatst = -1; N = X.map(x => { const n = el('rek-stuk', 'button'); n.type = 'button'; n.x = x; n.append(o.maak(x)); n.setAttribute('aria-label', x.n); n.onfocus = () => { if (n.matches(':focus-visible')) naar(N.indexOf(n)); }; n.onclick = e => { if (!e.detail) o.tik(x, n.firstChild); }; return n; });
      baan.replaceChildren(...N); pos = doel = klem(i, 0, X.length - 1); v = 0; draait = null; teken(); requestAnimationFrame(meet);
    },
    tikMidden() { const x = this.nu(); o.tik(x, this.stuk(x)); },
    index: () => klem(Math.round(doel), 0, X.length - 1),
    stuk: x => N[X.indexOf(x)]?.firstChild,
    // een paar keer langs alles en dan stoppen bij x
    draai: x => new Promise(ja => { const i = X.indexOf(x); if (o.rustig() || X.length < 3) { naar(i, true); ja(); return; } const ver = i > pos ? 0 : X.length - 1; naar(ver); setTimeout(() => { draait = { t: performance.now(), van: pos, naar: i, ms: 900 + Math.abs(i - pos) * 130, klaar: ja }; start(); }, 420); }),
  };
};
