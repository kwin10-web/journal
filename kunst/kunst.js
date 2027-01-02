/* Kunst: elke dag één werk, met een kort verhaal. Draait in een frame van de journal (parent.journalApp.kunst) of los als testversie.
   Dag 0 = START; de werken volgen elkaar op en na het laatste begint het opnieuw. Daarom nieuwe werken enkel achteraan in werken.js zetten, en vóór de ronde om is: anders verschuiven de dagen. */
(() => {
  const J = (() => { try { return parent !== window && parent.journalApp && parent.journalApp.kunst; } catch { return null; } })(), W = window.KUNST, R = document.documentElement, app = document.getElementById('app');
  const $ = (s, b = document) => b.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const IC = { x: '<path d="M6 6l12 12M18 6 6 18"/>', hart: '<path d="M12 20s-7.500-4.600-7.500-10A4.300 4.300 0 0 1 12 7.300 4.300 4.300 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z"/>', terug: '<path d="M14.500 6l-6 6 6 6"/>', verder: '<path d="M9.500 6l6 6-6 6"/>', oog: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>', zaal: '<path d="M4 5h7v9H4zM14 5h6v5h-6zM14 13h6v6h-6zM4 17h7v2H4z"/>' };
  const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
  const rm = matchMedia('(prefers-reduced-motion: reduce)'), speel = (e, kf, d) => { if (!rm.matches) e.animate(kf, { duration: d, easing: 'cubic-bezier(.2,.8,.2,1)' }); }, tril = () => { try { navigator.vibrate && navigator.vibrate(6); } catch {} };
  const beeld = (w, b) => `https://www.artic.edu/iiif/2/${w.b}/full/${b},/0/default.jpg`;
  const START = Date.UTC(2026, 11, 25) / 864e5, WD = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'], MD = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  const vandaag = () => { const d = window.KUNST_DAG ? new Date(window.KUNST_DAG + 'T12:00') : new Date(); return Math.max(0, Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 - START); };
  const werk = d => W[d % W.length], naam = d => { const n = vandaag() - d, x = new Date((d + START) * 864e5); return n === 0 ? 'Vandaag' : n === 1 ? 'Gisteren' : `${WD[x.getUTCDay()]} ${x.getUTCDate()} ${MD[x.getUTCMonth()]}`; };
  const hoofd = s => s[0].toUpperCase() + s.slice(1);

  /* bewaarde werken: logboek "kunst" van de journal; los enkel zolang de pagina open is */
  let los = []; const bewaard = () => (J ? J.lijst() : los), zet = (w, aan) => { if (J) J.zet(w, aan); else los = aan ? [w.id, ...los] : los.filter(x => x !== w.id); };

  let dag = vandaag(), heden = dag, zaal = '', uitZaal = null;   // uitZaal: een bewaard werk dat je vanuit je museum bekijkt
  const sluit = J || window.KUNST_DICHT ? `<button class="k-knop rond" id="dicht" aria-label="Sluiten">${ic('x')}</button>` : '';
  const lijst = (w, b, groot) => `<span class="lijst" style="--r:${(w.w / w.h).toFixed(4)};background-image:url(${esc(w.v)})"${groot ? ` role="button" tabindex="0" id="groot" aria-label="Van dichtbij bekijken"` : ''}><img alt="${groot ? esc(w.t + ', ' + w.m) : ''}" src="${beeld(w, b)}"${groot ? '' : ' loading="lazy"'}></span>`;
  function laden(b) { for (const i of b.querySelectorAll('.lijst img')) { const er = () => i.classList.add('er'), mis = () => { i.remove(); }; if (i.complete && i.naturalWidth) er(); else { i.onload = er; i.onerror = () => { const p = i.parentNode; mis(); if (p.id === 'groot') { p.insertAdjacentHTML('beforeend', '<span class="mis">Het beeld laadt nu niet. Heb je internet?</span>'); p.onclick = p.onkeydown = null; } }; } } }

  function toon(kant = 0) {
    const w = uitZaal || werk(dag), T = vandaag(), aan = bewaard().includes(w.id); zaal = '';
    app.innerHTML = `<header><h1 aria-live="polite">${uitZaal ? 'Je museum' : hoofd(naam(dag))}</h1><button class="k-knop rond" id="zaal" aria-label="${uitZaal ? 'Terug naar je museum' : 'Je museum'}">${ic(uitZaal ? 'terug' : 'zaal')}</button>${sluit}</header>
<main><div class="muur">${lijst(w, 843, 1)}</div><div class="tekst"><h2>${esc(w.t)}</h2><p class="wie"><b>${esc(w.m)}</b><span>${esc(w.l)}</span><span>${esc(hoofd(w.j))}, ${esc(w.s)}</span></p><p class="verhaal">${esc(w.x)}</p><p class="kijk">${ic('oog')}<span>${esc(w.k)}</span></p>
<div class="doe"><button class="k-knop" id="hart" aria-pressed="${aan}">${ic('hart')}<span>${aan ? 'Bewaard' : 'Bewaar'}</span></button>${uitZaal ? '' : `<button class="k-knop rond" id="terug" aria-label="Vorige dag"${dag > 0 ? '' : ' disabled'}>${ic('terug')}</button><button class="k-knop rond" id="verder" aria-label="Volgende dag"${dag < T ? '' : ' disabled'}>${ic('verder')}</button>`}</div>
<p class="k-klein bron"><a href="https://www.artic.edu/artworks/${w.id}" target="_blank" rel="noopener noreferrer">Beeld en bron: Art Institute of Chicago</a></p></div></main>`;
    laden(app); scrollTo(0, 0);
    if (kant) speel($('main'), [{ opacity: 0, transform: `translateX(${kant * 28}px)` }, { opacity: 1, transform: 'none' }], 300);
    const d = $('#dicht'); if (d) d.onclick = () => (J ? J.dicht() : window.KUNST_DICHT());
    $('#zaal').onclick = () => toonZaal(uitZaal ? 'bewaard' : bewaard().length ? 'bewaard' : 'dagen');
    $('#hart').onclick = e => { const b = e.currentTarget, nu = b.getAttribute('aria-pressed') !== 'true'; zet(w, nu); b.setAttribute('aria-pressed', nu); b.lastChild.textContent = nu ? 'Bewaard' : 'Bewaar'; tril(); if (nu) speel(b.firstChild, [{ transform: 'scale(.7)' }, { transform: 'scale(1.25)' }, { transform: 'none' }], 320); };
    if (!uitZaal) { $('#terug').onclick = () => ga(-1, 1); $('#verder').onclick = () => ga(1, 1); }
    const g = $('#groot'); g.onclick = () => { if (!geveegd) dichtbij(w); }; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dichtbij(w); } };
    vegen($('.muur'));
  }
  function ga(n, knop) { if (uitZaal || zaal) return; const d = dag + n; if (d < 0 || d > vandaag()) return; dag = d; tril(); toon(n); if (knop) { const b = $(n < 0 ? '#terug' : '#verder'), c = b.disabled ? $(n < 0 ? '#verder' : '#terug') : b; c.focus({ preventScroll: true }); } if (dag > 0) new Image().src = beeld(werk(dag - 1), 843); }
  let geveegd = false;
  function vegen(m) { let x = 0, y = 0; m.addEventListener('touchstart', e => { geveegd = false; x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true }); m.addEventListener('touchend', e => { const a = e.changedTouches[0], dx = a.clientX - x, dy = a.clientY - y; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { geveegd = true; setTimeout(() => { geveegd = false; }, 400); ga(dx < 0 ? 1 : -1); } }, { passive: true }); }

  /* je museum: wat je bewaarde, en de voorbije dagen */
  function toonZaal(welk) {
    const eerst = !zaal; zaal = welk; uitZaal = null; if (J) J.nest(true);
    const T = vandaag(), L = welk === 'bewaard' ? bewaard().map(id => W.find(w => w.id === id)).filter(Boolean).map(w => ({ w, o: w.m })) : Array.from({ length: Math.min(T + 1, W.length) }, (_, i) => ({ w: werk(T - i), o: hoofd(naam(T - i)), d: T - i }));
    app.innerHTML = `<header><h1>Je museum</h1><button class="k-knop rond" id="zaal" aria-label="Terug naar het werk">${ic('terug')}</button>${sluit}</header><div class="zaal"><div class="k-seg leeft" role="group" aria-label="Wat je ziet">${[['bewaard', 'Bewaard'], ['dagen', 'Voorbije dagen']].map(([k, n]) => `<button aria-pressed="${k === welk}" data-k="${k}">${n}</button>`).join('')}</div>${L.length ? `<div class="wand">${L.map((x, i) => `<button data-i="${i}">${lijst(x.w, 400)}<b>${esc(x.w.t)}</b><small>${esc(x.o)}</small></button>`).join('')}</div>` : '<p class="leeg">Nog niets bewaard. Tik op Bewaar bij een werk dat je mooi vindt.</p>'}</div>`;
    const s = $('.k-seg'), nu = $('[aria-pressed=true]', s), blok = document.createElement('span'); blok.className = 'k-segblok'; blok.style.width = nu.offsetWidth + 'px'; blok.style.transform = `translateX(${nu.offsetLeft}px)`; s.prepend(blok);
    laden(app); if (eerst) { scrollTo(0, 0); speel($('.zaal'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], 280); }
    const d = $('#dicht'); if (d) d.onclick = () => (J ? J.dicht() : window.KUNST_DICHT()); $('#zaal').onclick = zaalUit;
    for (const b of s.querySelectorAll('button')) b.onclick = () => { if (b.dataset.k !== zaal) { toonZaal(b.dataset.k); $('.k-seg [aria-pressed=true]').focus({ preventScroll: true }); } };
    for (const b of app.querySelectorAll('.wand button')) b.onclick = () => { const x = L[b.dataset.i]; if (x.d == null) uitZaal = x.w; else dag = x.d; if (J) J.nest(!!uitZaal); toon(1); };
  }
  const zaalUit = () => { uitZaal = null; if (J) J.nest(false); toon(-1); };

  /* van dichtbij: knijpen, muiswiel of dubbeltikken om in te zoomen, slepen om rond te kijken */
  let weg = null;
  function dichtbij(w) {
    const d = document.createElement('dialog'), i = new Image(); d.className = 'k dicht'; d.setAttribute('aria-label', w.t + ', van dichtbij'); i.alt = w.t + ', ' + w.m; i.draggable = false; i.src = beeld(w, 843); d.append(i);
    d.insertAdjacentHTML('beforeend', `<button class="k-knop rond" aria-label="Sluiten">${ic('x')}</button>`); document.body.append(d); d.showModal();
    const fijn = new Image(); fijn.onload = () => { i.src = fijn.src; }; fijn.src = beeld(w, 1686);
    let s = 1, x = 0, y = 0, b = 0, h = 0; const P = new Map(); let vorig = null, bewoog = 0, tik = 0;
    const plaats = () => { const B = innerWidth, H = innerHeight, sb = b * s, sh = h * s; x = sb <= B ? (B - sb) / 2 : Math.min(0, Math.max(B - sb, x)); y = sh <= H ? (H - sh) / 2 : Math.min(0, Math.max(H - sh, y)); i.style.transform = `translate(${x}px,${y}px) scale(${s})`; };
    const meet = () => { const r = w.w / w.h; b = Math.min(innerWidth, innerHeight * r); h = b / r; i.style.width = b + 'px'; i.style.height = h + 'px'; plaats(); };
    const zoom = (f, px, py) => { const n = Math.min(8, Math.max(1, s * f)); x = px - (px - x) * n / s; y = py - (py - y) * n / s; s = n; plaats(); };
    const stand = () => { const a = [...P.values()]; return a.length > 1 ? { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2, r: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) } : a.length ? { ...a[0], r: 0 } : null; };
    d.onpointerdown = e => { if (e.target.closest('button')) return; d.setPointerCapture(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (P.size === 1) bewoog = 0; vorig = stand(); };
    d.onpointermove = e => { if (!P.has(e.pointerId)) return; P.set(e.pointerId, { x: e.clientX, y: e.clientY }); const n = stand(); bewoog += Math.hypot(n.x - vorig.x, n.y - vorig.y) + Math.abs(n.r - vorig.r); x += n.x - vorig.x; y += n.y - vorig.y; if (n.r && vorig.r) zoom(n.r / vorig.r, n.x, n.y); else plaats(); vorig = n; };
    d.onpointerup = d.onpointercancel = e => { if (!P.delete(e.pointerId)) return; vorig = stand(); if (e.type === 'pointerup' && !P.size && bewoog < 8) { const t = Date.now(); if (t - tik < 350) { zoom(s > 1.2 ? 1 / s : 3, e.clientX, e.clientY); tik = 0; } else tik = t; } };
    d.onwheel = e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .002), e.clientX, e.clientY); };
    d.onkeydown = e => { const m = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key]; if (m) { x += m[0]; y += m[1]; plaats(); } else if (e.key === '+' || e.key === '=') zoom(1.4, innerWidth / 2, innerHeight / 2); else if (e.key === '-') zoom(1 / 1.4, innerWidth / 2, innerHeight / 2); else return; e.preventDefault(); e.stopPropagation(); };
    const af = () => { weg = null; fijn.onload = null; removeEventListener('resize', meet); d.close(); d.remove(); if (J) J.nest(!!uitZaal); };
    weg = af; d.oncancel = e => { e.preventDefault(); af(); }; $('button', d).onclick = af; addEventListener('resize', meet); meet(); if (J) J.nest(true);
    speel(d, [{ opacity: 0 }, { opacity: 1 }], 200);
  }

  window.kunstTerug = () => { if (weg) { weg(); return; } if (uitZaal) { toonZaal('bewaard'); return; } if (zaal) zaalUit(); };   // de terugknop van de gsm
  window.kunstNieuw = () => { if (zaal) toonZaal(zaal); else { const w = uitZaal || werk(dag), b = $('#hart'), aan = bewaard().includes(w.id); if (b) { b.setAttribute('aria-pressed', aan); b.lastChild.textContent = aan ? 'Bewaard' : 'Bewaar'; } } };   // Drive had iets nieuws
  function thema() { const o = parent.document.documentElement, c = parent.getComputedStyle(o); R.dataset.theme = o.hasAttribute('data-nacht') ? 'antraciet' : 'creme'; for (const v of ['--paper', '--put']) R.style.setProperty(v, c.getPropertyValue(v)); R.style.setProperty('--vb', c.getPropertyValue('--safe-top') || '0px'); R.style.setProperty('--vo', c.getPropertyValue('--safe-bot') || '0px'); }
  if (J) { thema(); const mo = new MutationObserver(thema); mo.observe(parent.document.documentElement, { attributes: true, attributeFilter: ['data-nacht', 'style'] }); window.kunstSluit = () => mo.disconnect(); }
  document.addEventListener('visibilitychange', () => { const T = vandaag(); if (document.hidden || T === heden) return; const mee = dag === heden; heden = T; if (mee) dag = T; if (mee && !zaal && !uitZaal && !weg) toon(); });   // een nieuwe dag
  addEventListener('keydown', e => { if (e.defaultPrevented || $('dialog[open]')) return; if (e.key === 'ArrowLeft') ga(-1); else if (e.key === 'ArrowRight') ga(1); else if (e.key === 'Escape') { if (zaal || uitZaal) kunstTerug(); else if (J) J.dicht(); } });
  toon();
})();
