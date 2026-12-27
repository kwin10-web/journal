/* kwintendiddens.be style guide: kleine helpers zonder bibliotheken. Elke functie werkt op gewone HTML met de k-klassen. */
window.KwintenOS = (() => {
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; if (t === 'button') e.type = 'button'; return e; };
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d.map(p => `<path d="${p}"/>`).join('')}</svg>`;
  const rustig = matchMedia('(prefers-reduced-motion: reduce)'), UIT = 'cubic-bezier(.2,.8,.2,1)', VEER = 'cubic-bezier(.3,1.32,.5,1)';
  // speelt een animatie en belooft het einde; bij "minder beweging" gebeurt er meteen niets
  const speel = (e, kf, duur = 280, meer = {}) => (rustig.matches || !e.animate ? Promise.resolve() : e.animate(kf, { duration: duur, easing: UIT, ...meer }).finished.catch(() => {}));
  const tik = () => { try { navigator.vibrate && navigator.vibrate(6); } catch {} };
  // tekst die van onder binnenrolt (of van boven, bij een lager getal)
  function rol(e, nieuw, op = 1) {
    nieuw = String(nieuw); if (e.dataset.nu === nieuw) return; const eerst = e.dataset.nu == null, oud = e.querySelector('.k-rol>span:last-child'); e.dataset.nu = nieuw;
    let r = e.querySelector('.k-rol'); if (!r) { r = el('span', 'k-rol'); e.replaceChildren(r); } const n = el('span', '', nieuw); r.append(n); if (eerst || rustig.matches) { oud && oud.remove(); return; }
    speel(n, [{ transform: `translateY(${op * 80}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], 240); if (oud) { oud.setAttribute('aria-hidden', 'true'); speel(oud, [{ opacity: 1 }, { transform: `translateY(${-op * 80}%)`, opacity: 0 }], 200, { fill: 'forwards' }).then(() => oud.remove()); }
  }
  // de knop zegt zelf even dat het gelukt is
  function bevestig(b, tekst = 'Bewaard', ms = 1400) { if (b.dataset.bezig) return; const was = b.textContent, zet = t => { const w = b.offsetWidth; rol(b, t); const n = b.offsetWidth; speel(b, [{ width: w + 'px' }, { width: n + 'px' }], 240); }; b.dataset.nu = was; b.replaceChildren(el('span', 'k-rol')); b.firstChild.append(el('span', '', was)); b.dataset.bezig = 1; zet(tekst); setTimeout(() => { zet(was); delete b.dataset.bezig; }, ms); }

  // zwevend venstertje dat uit de knop groeit; ernaast tikken of Escape sluit het
  function pop(anker, inhoud) {
    const dek = el('div', 'k-dek'), p = el('div', 'k k-pop los'); p.append(inhoud); document.body.append(dek, p);
    const a = anker.getBoundingClientRect(), onder = innerHeight - a.bottom - 14, op = p.offsetHeight > onder && a.top > onder, l = Math.max(10, Math.min(a.left, innerWidth - p.offsetWidth - 10));
    const plaats = () => { p.style.left = scrollX + l + 'px'; p.style.top = scrollY + (op ? a.top - 8 - p.offsetHeight : a.bottom + 8) + 'px'; }; plaats();
    const W = p.offsetWidth, H = p.offsetHeight, x = Math.max(0, W - a.width), klein = { clipPath: op ? `inset(${H - 44}px ${x}px 0 0 round 22px)` : `inset(0 ${x}px ${H - 44}px 0 round 22px)`, transform: `translateY(${op ? 30 : -30}px)`, opacity: 0 }, groot = { clipPath: 'inset(-50px round 60px)', transform: 'none', opacity: 1 };
    speel(p, [klein, { opacity: 1, offset: .35 }, groot], 300); [...p.querySelectorAll('.k-optie')].forEach((o, i) => speel(o, [{ opacity: 0, transform: `translateY(${op ? 6 : -6}px)` }, { opacity: 1, transform: 'none' }], 220, { delay: 50 + i * 22, fill: 'backwards' }));
    anker.setAttribute('aria-expanded', 'true'); let weg = false;
    const dicht = () => { if (weg) return; weg = true; dek.remove(); anker.setAttribute('aria-expanded', 'false'); removeEventListener('keydown', toets); anker.focus({ preventScroll: true }); p.style.pointerEvents = 'none'; speel(p, [groot, klein], 170, { fill: 'forwards' }).then(() => p.remove()); };
    const toets = e => { const k = [...p.querySelectorAll('button')], n = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (e.key === 'Escape') dicht(); else if (n && k.length) { e.preventDefault(); k[(k.indexOf(document.activeElement) + n + k.length) % k.length].focus(); } };
    dek.onclick = dicht; addEventListener('keydown', toets); return { pop: p, dicht, plaats };
  }
  // <select> wordt een knop met een keuzelijst; de select zelf blijft de waarde bijhouden
  function kies(sel) {
    const b = el('button', 'k-knop k-kies'), t = el('span'); b.append(t); b.insertAdjacentHTML('beforeend', svg(['M6 9.500l6 6 6-6'])); b.setAttribute('aria-haspopup', 'listbox'); b.setAttribute('aria-expanded', 'false');
    const zet = r => { const x = sel.selectedOptions[0]?.textContent || '', w = b.offsetWidth; rol(t, x, r); b.setAttribute('aria-label', (sel.getAttribute('aria-label') || '') + ': ' + x); if (w) speel(b, [{ width: w + 'px' }, { width: b.offsetWidth + 'px' }], 260); };
    b.onclick = () => { const l = el('div', 'k-lijst'), blok = el('span', 'k-optblok'), K = [...sel.options].map((o, i) => { const k = el('button', 'k-optie', o.textContent); k.setAttribute('role', 'option'); k.setAttribute('aria-selected', o.selected);
        k.onclick = () => { const oud = sel.selectedIndex; if (oud === i) { P.dicht(); return; } tik(); K.forEach(q => q.setAttribute('aria-selected', q === k)); blok.style.transform = `translateY(${k.offsetTop}px)`; sel.selectedIndex = i; sel.dispatchEvent(new Event('change', { bubbles: true })); setTimeout(() => { P.dicht(); zet(i > oud ? 1 : -1); }, rustig.matches ? 0 : 200); }; return k; });
      l.setAttribute('role', 'listbox'); l.append(blok, ...K); const P = pop(b, l); P.pop.style.minWidth = b.offsetWidth + 'px'; blok.style.transform = `translateY(${K[sel.selectedIndex]?.offsetTop || 0}px)`; };
    sel.hidden = true; sel.after(b); zet(); return b;
  }
  const actiemenu = (anker, acties) => { const l = el('div', 'k-lijst'); let P; for (const [t, f, wis] of acties) { const k = el('button', 'k-optie' + (wis ? ' wis' : ''), t); k.onclick = () => { tik(); P.dicht(); f && f(); }; l.append(k); } return P = pop(anker, l); };

  // kalender: vegen of pijltjes; het rondje glijdt naar de dag die je kiest
  function kalender(gekozen, bij, vandaag = new Date()) {
    let g = new Date(gekozen), m = new Date(g.getFullYear(), g.getMonth(), 1), D; const box = el('div', 'k-kal'), kop = el('div', 'k-kalkop'), titel = el('b'), week = el('div', 'k-week'), raam = el('div', 'k-raam');
    kop.append(titel); for (const [n, l, p] of [[-1, 'Vorige maand', 'M15 5l-7 7 7 7'], [1, 'Volgende maand', 'M9 5l7 7-7 7']]) { const b = el('button'); b.setAttribute('aria-label', l); b.innerHTML = svg([p]); b.onclick = () => naar(n); kop.append(b); }
    for (const w of ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo']) week.append(el('i', null, w)); box.append(kop, week, raam);
    const zelfde = (a, b) => a.toDateString() === b.toDateString(), plek = (blok, b) => { blok.style.transform = `translate(${b.offsetLeft + b.offsetWidth / 2 - 19}px,${b.offsetTop + 2}px)`; };
    function maand() { const d = el('div', 'k-dagen'), blok = el('span', 'k-dagblok'); let aan; d.append(blok); blok.hidden = true; const leeg = (m.getDay() + 6) % 7;
      for (let i = 1, n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(); i <= n; i++) { const x = new Date(m.getFullYear(), m.getMonth(), i), b = el('button', zelfde(x, vandaag) ? 'nu' : '', i); if (i === 1) b.style.gridColumnStart = leeg + 1; b.setAttribute('aria-pressed', zelfde(x, g)); if (zelfde(x, g)) aan = b;
        b.onclick = () => { g = x; tik(); for (const q of d.querySelectorAll('button')) q.setAttribute('aria-pressed', q === b); const nieuw = blok.hidden; blok.hidden = false; if (nieuw) { blok.style.transition = 'none'; plek(blok, b); blok.offsetWidth; blok.style.transition = ''; speel(blok, [{ opacity: 0 }, { opacity: 1 }], 160); } else plek(blok, b); bij && bij(x); }; d.append(b); }
      d._klaar = () => { if (aan) { blok.hidden = false; blok.style.transition = 'none'; plek(blok, aan); blok.offsetWidth; blok.style.transition = ''; } }; d._h = Math.ceil((leeg + new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate()) / 7) * 42; return d; }
    const naam = r => rol(titel, m.toLocaleDateString('nl-BE', { month: 'long', year: 'numeric' }), r);
    function naar(n) { m = new Date(m.getFullYear(), m.getMonth() + n, 1); tik(); naam(n); const oud = D; D = maand(); raam.append(D); D._klaar(); raam.style.height = D._h + 'px'; oud.style.cssText = 'position:absolute;inset:0 0 auto'; oud.inert = true;
      speel(D, [{ transform: `translateX(${n * 104}%)` }, { transform: 'none' }], 340); speel(oud, [{ transform: 'none' }, { transform: `translateX(${-n * 104}%)` }], 340, { fill: 'forwards' }).then(() => oud.remove()); }
    let x0 = null; raam.addEventListener('pointerdown', e => { x0 = e.clientX; }); addEventListener('pointerup', e => { if (x0 != null && Math.abs(e.clientX - x0) > 44) naar(e.clientX < x0 ? 1 : -1); x0 = null; });
    naam(); D = maand(); raam.append(D); raam.style.height = D._h + 'px'; requestAnimationFrame(D._klaar); return box;
  }

  // schuif: de waarde zit in het blokje dat je verschuift, met een veer aan je vinger. Weinig stappen: het blokje klikt van stap naar stap
  function schuif(inp, { toon = v => v } = {}) {
    const w = el('div', 'k-sl'), lijn = el('div', 'k-sl-lijn'), blok = el('div', 'k-sl-blok'), min = +inp.min, max = +inp.max, st = +inp.step || 1, stappen = (max - min) / st <= 12; blok.setAttribute('aria-hidden', 'true'); inp.before(w); w.append(lijn, blok, inp);
    const doel = () => (inp.value - min) / (max - min || 1); let p = doel(), v = 0, vast = false, loopt = false, t0 = 0, W = 0, B = 0, oud = inp.value;
    const meet = () => { W = w.clientWidth; blok.style.width = 'auto'; B = 0; for (let x = min; x <= max; x += stappen ? st : (max - min) || 1) { blok.textContent = toon(x); B = Math.max(B, blok.offsetWidth); } B = Math.max(52, B); blok.style.width = B + 'px'; w.style.setProperty('--b', B + 8 + 'px'); blok.textContent = toon(+inp.value); };
    const verf = () => { const x = Math.max(-2, Math.min(W - 6 - B, p * (W - 8 - B))); blok.style.transform = `translateX(${x}px)`; lijn.style.width = Math.max(0, x - 8) + 'px'; };
    const stap = t => { let dt = Math.min(.04, (t - t0) / 1000 || .016); t0 = t; const los = stappen || !vast, k = los ? 380 : 1500, c = 2 * Math.sqrt(k) * (los ? .72 : 1); while (dt > 0) { const h = Math.min(dt, .004); v += (k * (doel() - p) - c * v) * h; p += v * h; dt -= h; } if (Math.abs(doel() - p) < .0004 && Math.abs(v) < .004) { p = doel(); v = 0; loopt = false; } verf(); if (loopt) requestAnimationFrame(stap); };
    const ga = () => { const t = String(toon(+inp.value)); blok.textContent = t; inp.setAttribute('aria-valuetext', t); if (stappen && vast && inp.value !== oud) tik(); oud = inp.value; if (rustig.matches) { p = doel(); v = 0; verf(); } else if (!loopt) { loopt = true; t0 = performance.now(); requestAnimationFrame(stap); } };
    inp.addEventListener('input', ga); inp.addEventListener('pointerdown', () => { vast = true; w.classList.add('vast'); }); for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => { if (vast) { vast = false; w.classList.remove('vast'); } });
    const alles = () => { if (w.clientWidth) { meet(); verf(); } }; new ResizeObserver(() => { if (w.clientWidth !== W) alles(); }).observe(w); alles(); document.fonts && document.fonts.ready.then(alles); return { zet: n => { inp.value = n; ga(); }, meet: alles };
  }
  function segment(seg, bij) {
    const blok = el('span', 'k-segblok'); seg.prepend(blok); seg.classList.add('leeft'); const plek = () => { const b = seg.querySelector('[aria-pressed=true]'); if (b) { blok.style.width = b.offsetWidth + 'px'; blok.style.transform = `translateX(${b.offsetLeft}px)`; } };
    blok.style.transition = 'none'; plek(); blok.offsetWidth; blok.style.transition = ''; new ResizeObserver(plek).observe(seg);
    seg.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; tik(); for (const x of seg.querySelectorAll('button')) x.setAttribute('aria-pressed', x === b); plek(); bij && bij(b); });
  }
  function teller(t, min = 0, max = 99, bij) { const o = t.querySelector('output'), b = t.querySelectorAll('button'); let n = +o.textContent, w; const zet = d => { const x = Math.max(min, Math.min(max, n + d)); if (x !== n) { n = x; rol(o, n, d); bij && bij(n); } b[0].disabled = n <= min; b[1].disabled = n >= max; };
    [-1, 1].forEach((d, i) => { b[i].onclick = e => { if (e.detail === 0) zet(d); }; b[i].onpointerdown = () => { tik(); zet(d); w = setTimeout(function door() { zet(d); w = setTimeout(door, 90); }, 420); }; for (const s of ['pointerup', 'pointerleave', 'pointercancel']) b[i].addEventListener(s, () => clearTimeout(w)); }); rol(o, n); zet(0); }

  // cijferblok in een element. soort: 'geld' of 'uur'. klaar(waarde) krijgt een getal of "14u30"
  function cijferblok(host, { soort = 'geld', label = soort === 'uur' ? 'Uur' : 'Bedrag', snel = [], klaar } = {}) {
    const uur = soort === 'uur', E = (n, m = 2) => n.toLocaleString('nl-BE', { minimumFractionDigits: m, maximumFractionDigits: 2 }), som = () => t.split('+').reduce((a, x) => a + (parseFloat(x.replace(',', '.')) || 0), 0), twee = n => String(n).padStart(2, '0'), B = s => [...s].map(c => `<b>${c}</b>`).join('');
    let t = '', lang; const box = el('div', 'k-blok'), kop = el('div'), groot = el('div', 'k-groot'), toon = el('div', 'k-toon'), sn = el('div', 'k-snel'), T = el('div', 'k-toets'); groot.setAttribute('aria-live', 'polite');
    kop.append(el('span', null, label), el('span')); toon.append(kop, groot); box.append(el('div', 'k-greep'), toon); if (snel.length) box.append(sn); box.append(T); host.replaceChildren(box);
    const teken = nieuw => { if (uur) groot.innerHTML = [0, 1, 2, 3].map(i => (i === 2 ? '<u>u</u>' : '') + (i === t.length ? '<s></s>' : '') + (t[i] != null ? `<b>${t[i]}</b>` : '<i>0</i>')).join('') + (t.length === 4 ? '<s></s>' : '');
      else { const reken = t.includes('+'), [a, b] = t.split(','); kop.lastChild.textContent = reken ? t.replace(/\+/g, ' + ') : ''; groot.innerHTML = '<em>€</em>' + (reken ? B(E(som())) : t ? B(E(+a || 0, 0) + (b != null ? ',' + b : '')) : '<i>0</i>') + '<s></s>'; }
      const q = [...groot.querySelectorAll('b')]; if (nieuw) (nieuw === 'alles' ? q : q.slice(-1)).forEach((c, i) => speel(c, [{ transform: 'translateY(14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 200, { easing: VEER, delay: i * 18, fill: 'backwards' })); };
    const druk = k => { const oud = t; tik(); if (k === 'wis') t = t.slice(0, -1); else if (k === 'klaar') { klaar && klaar(uur ? t.padEnd(4, '0').replace(/^(..)/, '$1u') : som()); return; }
      else if (k === 'nu') { const d = new Date(); t = twee(d.getHours()) + twee(d.getMinutes()); } else if (k[0] === ':') t = (t.slice(0, 2) || twee(new Date().getHours())).padStart(2, '0') + k.slice(1);
      else if (uur) { if (t.length >= 4) t = ''; if (!t && k > '2') t = '0' + k; else if (!(t === '2' && k > '3') && !(t.length === 2 && k > '5')) t += k; }
      else if (k === '+') { if (t && !t.endsWith('+')) t = t.replace(/,$/, '') + '+'; } else { const d = t.split('+').pop(); if (k === ',') { if (!d.includes(',')) t += (d ? '' : '0') + ','; } else for (const c of k) { const q = t.split('+').pop(); if (!/,\d\d$/.test(q) && q.replace(',', '').length < 7) t = q === '0' ? t.slice(0, -1) + c : t + c; } }
      if (t === oud) speel(groot, [{ transform: 'none' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 180); else teken(k === 'nu' ? 'alles' : t.length > oud.length); };
    for (const s of snel) { const b = el('button', null, s); b.onclick = () => { tik(); t = uur ? s.replace('u', '').padEnd(4, '0') : s; teken('alles'); }; sn.append(b); }
    for (const k of ['1', '2', '3', 'wis', '4', '5', '6', uur ? 'nu' : '+', '7', '8', '9', 'klaar', uur ? ':00' : ',', '0', uur ? ':30' : '00']) { const b = el('button', /^\d$/.test(k) ? '' : k === 'klaar' ? 'klaar' : 'hulp', k === 'klaar' ? 'Klaar' : k); b.onclick = () => druk(k); T.append(b);
      if (k === 'wis') { b.innerHTML = svg(['M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7z', 'M11.5 9.500l5 5m0-5l-5 5']); b.setAttribute('aria-label', 'Laatste cijfer wissen'); b.onpointerdown = () => { lang = setTimeout(() => { t = ''; teken(); tik(); }, 450); }; for (const s of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(s, () => clearTimeout(lang)); } }
    teken(); return { zet: v => { t = v; teken('alles'); } };
  }

  // venster dat uit een knop groeit en er weer in verdwijnt. knoppen: [[tekst, functie, klasse], …]
  function venster(anker, { titel, tekst, knoppen }) {
    const dek = el('div', 'k-dek donker'), v = el('div', 'k k-venster'), r = el('div', 'k-rij'), h = el('h2', 'k-titel', titel); v.tabIndex = -1; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', titel); v.append(h, el('p', null, tekst), r);
    for (const [t, f, c] of knoppen) { const b = el('button', 'k-knop ' + (c || ''), t); b.onclick = () => { dicht(); f && f(); }; r.append(b); } document.body.append(dek, v); v.focus({ preventScroll: true });
    const a = anker.getBoundingClientRect(), z = v.getBoundingClientRect(), klein = { transform: `translate(${a.left + a.width / 2 - z.left - z.width / 2}px,${a.top + a.height / 2 - z.top - z.height / 2}px) scale(${a.width / z.width},${a.height / z.height})`, opacity: 0 }, groot = { transform: 'none', opacity: 1 };
    speel(dek, [{ opacity: 0 }, { opacity: 1 }], 240); speel(v, [klein, { opacity: 1, offset: .3 }, groot], 340); [...v.children].forEach((c, i) => speel(c, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], 240, { delay: 110 + i * 35, fill: 'backwards' })); let weg = false;
    const dicht = () => { if (weg) return; weg = true; removeEventListener('keydown', toets); dek.style.pointerEvents = v.style.pointerEvents = 'none'; anker.focus({ preventScroll: true }); speel(dek, [{ opacity: 1 }, { opacity: 0 }], 200, { fill: 'forwards' }).then(() => dek.remove()); speel(v, [groot, klein], 220, { fill: 'forwards' }).then(() => v.remove()); };
    const toets = e => { const k = [...v.querySelectorAll('button')]; if (e.key === 'Escape') dicht(); else if (e.key === 'Tab') { e.preventDefault(); k[(k.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1) + k.length) % k.length].focus(); } }; dek.onclick = dicht; addEventListener('keydown', toets); return { dicht };
  }
  // blad dat van onder opkomt; het streepje omlaag vegen, ernaast tikken of Escape sluit het
  function blad(anker, vul) {
    const dek = el('div', 'k-dek donker'), b = el('div', 'k k-blad'); document.body.append(dek, b); let weg = false;
    const dicht = () => { if (weg) return; weg = true; removeEventListener('keydown', toets); dek.style.pointerEvents = b.style.pointerEvents = 'none'; anker.focus({ preventScroll: true }); const nu = b.style.transform || 'none'; speel(dek, [{ opacity: 1 }, { opacity: 0 }], 200, { fill: 'forwards' }).then(() => dek.remove()); speel(b, [{ transform: nu }, { transform: 'translateY(100%)' }], 220, { fill: 'forwards' }).then(() => b.remove()); };
    const toets = e => { if (e.key === 'Escape') dicht(); }; vul(b, dicht); dek.onclick = dicht; addEventListener('keydown', toets); speel(dek, [{ opacity: 0 }, { opacity: 1 }], 240); speel(b, [{ transform: 'translateY(100%)' }, { transform: 'none' }], 340);
    const g = b.querySelector('.k-greep'); let y = null; if (g) { g.onpointerdown = e => { y = e.clientY; g.setPointerCapture(e.pointerId); }; g.onpointermove = e => { if (y != null) b.style.transform = `translateY(${Math.max(0, e.clientY - y)}px)`; }; g.onpointerup = g.onpointercancel = e => { const d = e.clientY - y; y = null; if (d > 70) dicht(); else { speel(b, [{ transform: b.style.transform || 'none' }, { transform: 'none' }], 240); b.style.transform = ''; } }; } return { dicht };
  }
  // korte melding; het lijntje loopt leeg en dan verdwijnt ze. ms = 0: blijft staan
  function melding(host, tekst, { knop, actie, ms = 5000 } = {}) {
    const m = el('div', 'k-melding'); m.setAttribute('role', 'status'); m.append(el('span', null, tekst)); let weg = false; const dicht = () => { if (weg) return; weg = true; speel(m, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(10px) scale(.97)' }], 180, { fill: 'forwards' }).then(() => m.remove()); };
    if (knop) { const b = el('button', null, knop); b.onclick = () => { dicht(); actie && actie(); }; m.append(b); } host.replaceChildren(m); speel(m, [{ opacity: 0, transform: 'translateY(22px) scale(.96)' }, { opacity: 1, transform: 'none' }], 320, { easing: VEER });
    if (ms) { if (knop && !rustig.matches) { const l = el('i', 'k-tijd'); m.append(l); const a = l.animate([{ transform: 'none' }, { transform: 'scaleX(0)' }], { duration: ms, fill: 'forwards' }); a.finished.then(dicht).catch(() => {}); m.onpointerenter = () => a.pause(); m.onpointerleave = () => a.play(); } else setTimeout(dicht, ms); } return { dicht };
  }
  // iets groeit uit zijn vakje tot het doel vult; nog eens tikken en het gaat terug
  function groei(ding, doel) {
    if (ding._terug) { ding._terug(); return; } const van = ding.getBoundingClientRect(), naar = doel.getBoundingClientRect(), k = (r, b) => ({ left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: b });
    ding.classList.add('open'); Object.assign(ding.style, { position: 'fixed', inset: 'auto' }, k(naar, '18px')); speel(ding, [k(van, '12px'), k(naar, '18px')], 380);
    const buiten = e => { if (!ding.contains(e.target)) ding._terug(); }; setTimeout(() => addEventListener('click', buiten)); ding._terug = () => { ding._terug = null; removeEventListener('click', buiten); const nu = ding.getBoundingClientRect(); speel(ding, [k(nu, '18px'), k(ding.parentElement.getBoundingClientRect(), '18px')].map((f, i) => i ? { ...k(van, '12px') } : f), 300, { fill: 'forwards' }).then(() => { ding.getAnimations().forEach(a => a.cancel()); ding.classList.remove('open'); for (const p of ['position', 'inset', 'left', 'top', 'width', 'height', 'borderRadius']) ding.style[p] = ''; }); };
  }
  // bujo-teken: elk teken bestaat uit dezelfde twee streepjes (x1 y1 x2 y2, twee keer) en een dikte, zo vloeit het ene in het andere
  const TEKENS = ['-', '•', 'x', '>', '<', 'c'], TEKENNAAM = { '-': 'notitie', '•': 'taak', x: 'klaar', '>': 'verplaatst', '<': 'gepland', c: 'geannuleerd' };
  const VORM = { '-': [8.6, 12, 12, 12, 12, 12, 15.4, 12, 2.6], '•': [12, 12, 12, 12, 12, 12, 12, 12, 6.8], x: [8.6, 8.6, 15.4, 15.4, 15.4, 8.6, 8.6, 15.4, 2.6], '>': [10, 7.8, 14.6, 12, 14.6, 12, 10, 16.2, 2.6], '<': [14, 7.8, 9.4, 12, 9.4, 12, 14, 16.2, 2.6], c: [12, 12, 12, 12, 12, 12, 12, 12, 6.8] };
  const lijntjes = q => `M${q[0]} ${q[1]}L${q[2] + .01} ${q[3]}M${q[4]} ${q[5]}L${q[6] + .01} ${q[7]}`, tekenSvg = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${lijntjes(VORM[k])}" style="stroke-width:${VORM[k][8]}"/>${k === 'c' ? '<path d="M4.5 12h15" style="stroke-width:1.6"/>' : ''}</svg>`;
  function teken(b, { k = '•', naam = '', wissel, vraag } = {}) {   // wissel(k) bij elk nieuw teken; vraag(k, knop) als je op > of < blijft staan of ze in het wieltje kiest
    b.classList.add('k-teken'); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg>';
    const p = b.querySelector('path'), rij = b.closest('.k-regel'), at = [...VORM[k]], v = Array(9).fill(0); let loopt = false, rust = 0, g = null, los = 0;
    const verf = () => { p.setAttribute('d', lijntjes(at)); p.style.strokeWidth = Math.max(.5, at[8]); }, meld = () => { if (rij) rij.dataset.k = k; b.setAttribute('aria-label', TEKENNAAM[k] + (naam ? ': ' + naam : '') + '. Tik voor het volgende teken'); };
    const stop = () => { clearTimeout(rust); const r = b.querySelector('.k-ring'); r && r.remove(); };
    const vloei = () => { if (rustig.matches) { VORM[k].forEach((n, i) => { at[i] = n; v[i] = 0; }); verf(); return; } if (loopt) return; loopt = true; let vorig = performance.now();
      const stap = nu => { const dt = Math.min(.032, Math.max(0, (nu - vorig) / 1000)); vorig = nu; let bezig = false; VORM[k].forEach((n, i) => { v[i] += ((n - at[i]) * 420 - v[i] * 26) * dt; at[i] += v[i] * dt; if (Math.abs(n - at[i]) > .03 || Math.abs(v[i]) > .3) bezig = true; }); if (!bezig) VORM[k].forEach((n, i) => { at[i] = n; }); verf(); if (bezig && b.isConnected) requestAnimationFrame(stap); else loopt = false; }; requestAnimationFrame(stap); };
    const vonken = () => { if (rustig.matches) return; const q = b.getBoundingClientRect(); for (let i = 0; i < 8; i++) { const e = el('i', 'k-vonk'), x = Math.cos(i * Math.PI / 4), y = Math.sin(i * Math.PI / 4); e.style.left = q.left + q.width / 2 + 'px'; e.style.top = q.top + q.height / 2 + 'px'; document.body.append(e); speel(e, [{ transform: `translate(${x * 8}px,${y * 8}px)` }, { transform: `translate(${x * 25}px,${y * 25}px) scale(.2)`, opacity: 0 }], 420, { easing: 'ease-out' }).then(() => e.remove()); } };
    const zet = (n, direct) => { stop(); if (n === k) return; k = n; meld(); vloei(); tik(); if (k === 'x') vonken(); wissel && wissel(k); if (vraag && (k === '>' || k === '<')) { if (direct) vraag(k, b); else { b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" class="k-ring"><circle cx="12" cy="12" r="10.4" pathLength="1"/></svg>'); rust = setTimeout(() => { stop(); vraag(k, b); }, 900); } } };
    const draai = dy => { const a = Math.max(0, Math.min(5, g.s - dy / 34)), n = Math.round(a); g.w.firstChild.style.transform = `translateY(${80 - a * 40}px)`; if (n === g.n) return; g.n = n; [...g.w.firstChild.children].forEach((e, i) => e.classList.toggle('nu', i === n)); };
    b.onpointerdown = e => { if (e.button) return; b.setPointerCapture(e.pointerId); const h = g = { y: e.clientY }; h.t = setTimeout(() => { stop(); tik(); const q = b.getBoundingClientRect(), w = h.w = el('div', 'k k-wiel'), l = el('div'); for (const t of TEKENS) { const r = el('p'); r.innerHTML = tekenSvg(t); r.append(TEKENNAAM[t]); l.append(r); } w.append(l); w.style.left = Math.max(6, Math.min(q.left + q.width / 2 - 29, innerWidth - 170)) + 'px'; w.style.top = q.top + q.height / 2 - 100 + 'px'; document.body.append(w); h.s = TEKENS.indexOf(k); draai(0); speel(w, [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], 180, { easing: VEER }); }, 260); };
    b.onpointermove = e => { if (!g) return; if (g.w) draai(e.clientY - g.y); else if (Math.abs(e.clientY - g.y) > 10) { clearTimeout(g.t); g = null; } };
    b.onpointerup = b.onpointercancel = e => { if (!g) return; const h = g; g = null; clearTimeout(h.t); if (!h.w) return; h.w.remove(); los = performance.now(); if (e.type === 'pointerup') zet(TEKENS[h.n], true); };
    b.oncontextmenu = e => e.preventDefault(); b.onclick = () => { if (los && performance.now() - los < 400) return; zet(TEKENS[(TEKENS.indexOf(k) + 1) % 6]); };
    verf(); meld(); return { zet };
  }
  return { teken, rol, bevestig, pop, kies, actiemenu, kalender, schuif, segment, teller, cijferblok, venster, blad, melding, groei };
})();
