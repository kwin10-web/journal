/* Wallet: je tickets, reizen en klantenkaarten. Bewaard als logboek "wallet":
   { id, s: ticket|reis|kaart, n: naam, d: 'jjjj-mm-dd', u: '20:00', p: plaats, z: zitplaats, nr: nummer onder de code, x: [[label, waarde]] uit een Apple Wallet-bestand,
     k: kleur (volgnummer), codes: [raster, zie lees.js], img: [beelden van het ticket], bf: naam van het bestand in je map "tickets & reservaties", t: notitie, b: beeld als je er zelf een koos (zie beeld.js), weg: dag waarop je het afscheurde }
   Bestanden uit die map in Drive komen hier vanzelf bij; ze krijgen een vaste id uit hun naam, zodat twee toestellen er geen twee van maken. */
(() => {
  const $ = (s, o = document) => o.querySelector(s), R = document.documentElement, app = $('#app'), K = window.KwintenOS, L = window.LEES, B = window.BEELD;
  const J = window.WALLET_PROEF || (() => { try { return parent !== window && parent.journalApp?.wallet || null; } catch { return null; } })();
  const rustig = matchMedia('(prefers-reduced-motion: reduce)'), breed = matchMedia('(min-width:900px)');
  const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), nid = () => 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
  const ic = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const IC = { plus: ic('<path d="M12 5v14M5 12h14"/>'), kruis: ic('<path d="M6 6l12 12M18 6L6 18"/>'), terug: ic('<path d="M15 5l-7 7 7 7"/>'), naast: ic('<rect x="3" y="5" width="8" height="14" rx="2"/><rect x="13" y="5" width="8" height="14" rx="2"/>'), meer: ic('<path d="M12 5.5v.01M12 12v.01M12 18.5v.01" stroke-width="3.2"/>'), vink: ic('<path d="M5 12.5l4.5 4.5L19 7.5" stroke-width="2.6"/>'),
    code: ic('<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M8 9v6M11 9v6M13.500 9v6M16 9v6"/>'), schaar: ic('<circle cx="6.5" cy="7" r="2.500"/><circle cx="6.5" cy="17" r="2.500"/><path d="M8.600 8.500L20 17M8.600 15.500L20 7"/>'), blad: ic('<path d="M6 3h8l5 5v13H6zM14 3v5h5"/>'), dag: ic('<rect x="4" y="5.500" width="16" height="14.500" rx="3"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4"/>') };
  // kleuren van de kaften; de inkt haalt overal 4,5 op 1
  const KL = [['#446a93', '#fbf4e6'], ['#743650', '#fbf4e6'], ['#2d706e', '#fbf4e6'], ['#ecc25f', '#26221e'], ['#f0b49a', '#26221e'], ['#b5b8dd', '#26221e'], ['#f2a45a', '#26221e'], ['#2f3560', '#fbf4e6']];
  const kl = x => { const [a, b] = KL[(x.k ?? 0) % KL.length] || KL[0]; return `--kl:${a};--ki:${b}`; }, dk = x => (KL[(x.k ?? 0) % KL.length][1] === '#26221e' ? ' dk' : '');
  const hash = s => { let h = 5381; for (const c of String(s)) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h; }, bestandId = n => 'f' + hash(n).toString(36) + hash([...n].reverse().join('')).toString(36);

  /* ---------- datums ---------- */
  const WD = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'], MD = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, dat = s => new Date(s + 'T12:00:00'), nu = () => iso(new Date()), over = d => Math.round((dat(d) - dat(nu())) / 864e5);
  const kort = s => { const d = dat(s); return `${WD[d.getDay()].slice(0, 2)} ${d.getDate()} ${MD[d.getMonth()].slice(0, 3)}${d.getFullYear() === new Date().getFullYear() ? '' : ' ' + d.getFullYear()}`; };
  const aftel = d => { const n = over(d); return n === 0 ? 'vandaag' : n === 1 ? 'morgen' : n < 0 ? kort(d) : `nog ${n} dagen`; }, uurT = u => (u ? u.replace(/^0/, '').replace(':', 'u') : '');
  // op de dag zelf telt het af tot op het uur, het laatste uur tot op de seconde. Hoe dichter, hoe levendiger het beeld (--t)
  const rest = x => (x.d && x.u ? new Date(`${x.d}T${x.u}:00`) - Date.now() : NaN), nul = n => String(n).padStart(2, '0');
  const teller = x => { const r = rest(x); if (!x.d || over(x.d) !== 0 || isNaN(r)) return x.d ? aftel(x.d) : 'zonder datum'; const s = Math.ceil(r / 1e3); return s <= 0 ? (s > -5400 ? 'nu bezig' : 'vandaag') : s < 3600 ? `over ${Math.floor(s / 60)}:${nul(s % 60)}` : `over ${Math.floor(s / 3600)}u${nul(Math.floor(s % 3600 / 60))}`; };
  const vaart = x => { const n = x.d ? over(x.d) : 30, r = rest(x); return `;--t:${n < 0 ? 2 : n === 0 ? (r < 36e5 && r > -54e5 ? .7 : 1) : n < 8 ? 1.3 : 1.7}`; };
  const uurLees = t => { const m = String(t).trim().match(/^(\d{1,2})\s*(?:[:.uh]\s*(\d{2})?)?$|^(\d{1,2})(\d{2})$/i); if (!m) return ''; const a = +(m[1] ?? m[3]), b = +(m[2] ?? m[4] ?? 0); return a < 24 && b < 60 ? String(a).padStart(2, '0') + ':' + String(b).padStart(2, '0') : ''; };

  /* ---------- stand ---------- */
  let T = [], F = null, open = null, oudOpen = false, bezig = 0, weg = false, lagen = [], slaap = null;
  const lees = () => { T = J ? J.lijst() : []; };
  // een nieuw ticket krijgt de kleur die nu het minst in je wallet zit
  const vrijeKleur = () => { const n = KL.map(() => 0); for (const x of T) if (!voorbij(x)) n[(x.k ?? 0) % KL.length]++; return n.indexOf(Math.min(...n)); };
  const zet = x => { if (x.k == null) x.k = vrijeKleur(); const i = T.findIndex(y => y.id === x.id); if (i < 0) T.push(x); else T[i] = x; J.zet(JSON.parse(JSON.stringify(x))); };
  const voorbij = x => !!x.weg || x.s !== 'kaart' && !!x.d && x.d < nu();
  const orde = (a, b) => (a.d || '9') + (a.u || '9') < (b.d || '9') + (b.u || '9') ? -1 : 1;
  const straks = () => T.filter(x => x.s !== 'kaart' && !voorbij(x)).sort(orde), kaarten = () => T.filter(x => x.s === 'kaart' && !x.weg).sort((a, b) => a.n.localeCompare(b.n, 'nl')), geweest = () => T.filter(voorbij).sort((a, b) => ((a.weg || a.d) < (b.weg || b.d) ? 1 : -1));
  const meld = (t, o) => { let m = $('.meld'); if (!m) document.body.append(m = el('<div class="k meld"></div>')); m.replaceChildren(); return K.melding(m, t, o); };

  /* ---------- lagen: de terugknop sluit telkens het bovenste ---------- */
  const nest = () => J && J.nest && J.nest(lagen.length > 0);
  const laag = sluit => { const l = { sluit }; lagen.push(l); nest(); return () => { const i = lagen.indexOf(l); if (i >= 0) { lagen.splice(i, 1); nest(); } }; };
  window.walletTerug = () => { const l = lagen.pop(); if (l) l.sluit(); }; window.walletNest = nest; window.walletNu = () => open?.id || '';
  addEventListener('keydown', e => { if (e.key !== 'Escape' || $('.k-dek')) return; e.preventDefault(); if (lagen.length) window.walletTerug(); else if (J) J.dicht(); });

  /* ---------- de lijst ---------- */
  app.innerHTML = `<div id="links"><header><h1>Wallet</h1>${J?.naastKan?.() ? `<button class="k-knop rond" id="naast" aria-label="Een ander boek ernaast leggen" title="Een ander boek ernaast leggen">${IC.naast}</button>` : ''}<button class="k-knop rond" id="bij" aria-label="Toevoegen" title="Toevoegen">${IC.plus}</button><button class="k-knop rond" id="dicht" aria-label="Wallet sluiten" title="Sluiten">${IC.kruis}</button></header><div class="leest" role="status" hidden><i></i><span></span></div><div id="lijst"></div></div><div id="open" hidden></div><input type="file" id="best" accept="application/pdf,image/*,.pkpass,application/vnd.apple.pkpass" multiple hidden>`;
  const lijst = $('#lijst'), paneel = $('#open');
  const groot = x => `<button class="tk groot${dk(x)}" data-id="${esc(x.id)}" style="${kl(x)}${vaart(x)}"><i></i><span class="schijf">${B.svg(x)}<span class="glans"></span></span><span class="gat"></span><span class="in"><b>${esc(x.n)}</b><span class="r2"><span class="tel" data-tel>${teller(x)}</span><span class="plek">${esc(x.p || '')}</span></span></span><span class="voet"><span>${x.d ? esc(kort(x.d) + (x.u ? ', ' + uurT(x.u) : '')) : esc(x.z || '')}</span><span>${IC.code}${x.codes?.length > 1 ? x.codes.length + ' codes' : 'Tonen'}</span></span></button>`;
  const klein = (x, i) => `<button class="tk" data-id="${esc(x.id)}" style="${kl(x)};--i:${i + 1}"><i></i><span class="in"><span class="r1"><b>${esc(x.n)}</b><span class="dt">${x.d ? kort(x.d) : ''}</span></span></span></button>`;
  function teken() {
    const S = straks(), C = kaarten(), O = geweest(); let h = '';
    if (!S.length && !C.length && !bezig) h += `<div class="leeg"><div class="zak"><span class="tk" style="--kl:#446a93"><i></i></span><span class="tk" style="--kl:#ecc25f"><i></i></span></div><p>Voeg een pdf, een foto of een Apple Wallet-bestand toe. De code en de datum worden vanzelf gelezen.</p><button class="k-knop hoofd" data-bij>${IC.plus}Ticket toevoegen</button></div>`;
    if (S[0]) h += groot(S[0]);
    if (S.length > 1) h += `<div class="stapel">${S.slice(1).map(klein).join('')}</div><div class="zak">${S.length === 2 ? 'nog 1 ticket' : `nog ${S.length - 1} tickets`}</div>`;
    if (C.length) h += `<h2 class="sect">Kaarten</h2><div class="kaarten">${C.map(x => `<button class="krt" data-id="${esc(x.id)}" style="${kl(x)}"><b>${esc(x.n)}</b>${IC.code}</button>`).join('')}</div>`;
    if (O.length) h += `<div class="sect"><span>Voorbij</span><button class="k-knop stil" id="oud" aria-expanded="${oudOpen}">${oudOpen ? 'Verbergen' : O.length + ' tonen'}</button></div>${oudOpen ? `<div class="oud">${O.map(x => `<button data-id="${esc(x.id)}" style="${kl(x)}"><i></i><span>${esc(x.n)}</span><small>${x.d ? kort(x.d) : ''}</small></button>`).join('')}</div>` : ''}`;
    lijst.innerHTML = h; zicht();
    if (open) { open = T.find(x => x.id === open.id) || null; if (!open && !breed.matches) sluitOpen(true); }
    if (breed.matches) { if (!open) open = S[0] || C[0] || null; toonOpen(); }
  }
  lijst.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'oud') { oudOpen = !oudOpen; teken(); } else if (b.dataset.bij != null) $('#bij').click(); else if (b.dataset.id) openTk(b.dataset.id, b); };
  $('#dicht').onclick = () => J && J.dicht(); const nb = $('#naast'); if (nb) nb.onclick = () => J.naast(open?.id);

  /* ---------- een ticket open ---------- */
  const codeSvg = c => L.svg(c).replace('<svg ', `<svg data-f="${esc(c.f)}" `);
  let sluitLaag = null;
  function openTk(id, van) {
    const x = T.find(y => y.id === id); if (!x) return; open = x; const r = van?.getBoundingClientRect(); toonOpen(true); wakker();
    if (breed.matches) { if (!rustig.matches) $('.vel', paneel)?.animate([{ transform: 'translateX(-28px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)' }); return; }
    if (!sluitLaag) sluitLaag = laag(() => { sluitLaag = null; sluitOpen(); });
    if (r && !rustig.matches) { const v = $('.vel', paneel), t = v.getBoundingClientRect(); v.animate([{ transform: `translate(${r.left + r.width / 2 - t.left - t.width / 2}px,${r.top - t.top}px) scale(${r.width / t.width})` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.16,.5,1)' }); $('.strook', v).animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0)' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); paneel.animate([{ backgroundColor: 'transparent' }, {}], { duration: 260 }); }
  }
  function sluitOpen(meteen) {
    open = null; slaapweg(); if (sluitLaag) { const f = sluitLaag; sluitLaag = null; f(); } if (breed.matches) { teken(); return; }
    const af = () => { if (!open) { paneel.hidden = true; paneel.replaceChildren(); } }; if (meteen || rustig.matches) af(); else paneel.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(26px)' }], { duration: 170, easing: 'ease-in' }).finished.then(af, af);
  }
  // het scherm blijft aan zolang er een code te zien is
  async function wakker() { if (slaap || document.hidden) return; try { slaap = await navigator.wakeLock.request('screen'); slaap.onrelease = () => { slaap = null; }; if (!open) slaapweg(); } catch {} }
  function slaapweg() { if (slaap && !breed.matches) { slaap.release().catch(() => {}); slaap = null; } }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && open) wakker(); });
  function toonOpen(nieuw) {
    const x = open; if (!x) { paneel.hidden = !breed.matches; paneel.innerHTML = breed.matches ? '<div class="kiesiets">Hier komt je ticket te liggen.</div>' : ''; return; }
    const V = [x.p && ['Plaats', x.p, 1], x.z && ['Zitplaats', x.z, 1], ...(x.x || []).filter(([, v]) => v !== x.p && !(x.z || '').toLowerCase().includes(v.toLowerCase()))].filter(Boolean), C = x.codes || [], n = C.length || Math.min(1, (x.img || []).length), d = x.d && dat(x.d), sc = nieuw ? 0 : paneel.scrollTop;
    paneel.hidden = false;
    paneel.innerHTML = `<div class="balk"><button class="k-knop rond" data-t="terug" aria-label="Terug">${IC.terug}</button></div><div class="vel${dk(x)}${kanScheur(x) ? ' scheurbaar' : ''}" style="${kl(x)}${vaart(x)}"><div class="boven"><div class="schijf${voorbij(x) ? ' stil' : ''}">${B.svg(x)}</div><div class="glans"></div><h2>${esc(x.n)}</h2>${d ? `<div class="wn"><span class="uur">${x.u ? uurT(x.u) : d.getDate() + ' ' + MD[d.getMonth()].slice(0, 3)}</span><span class="dag"><span data-tel>${teller(x).replace(/^./, c => c.toUpperCase())}</span><small>${WD[d.getDay()]} ${d.getDate()} ${MD[d.getMonth()]}${d.getFullYear() === new Date().getFullYear() ? '' : ' ' + d.getFullYear()}</small></span></div>` : ''}${V.length ? `<dl>${V.map(([l, v, b]) => `<div${b || v.length > 18 ? ' class="breed"' : ''}><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}</div>
      <div class="strook"><div class="rol">${C.map((c, i) => `<button data-c="${i}" aria-label="Code groot tonen">${codeSvg(c)}</button>`).join('') || (n ? '<button data-c="-1" aria-label="Ticket groot tonen"><span class="wacht"></span></button>' : `<button data-t="origineel"><span>${x.bf ? 'Geen code gevonden, toon het origineel' : 'Geen code bij dit ticket'}</span></button>`)}</div>${x.nr ? `<div class="num">${esc(x.nr)}</div>` : ''}${n > 1 ? `<div class="stip"><span>1 van ${n}</span>${C.map((_, i) => `<i class="${i ? '' : 'nu'}"></i>`).join('')}</div>` : ''}</div></div>
      ${x.t ? `<p class="noot">${esc(x.t)}</p>` : ''}<div class="daden">${x.s !== 'kaart' ? (x.weg ? `<button class="k-knop" data-t="terugzet">Terugzetten</button>` : voorbij(x) ? '' : `<button class="k-knop" data-t="scheur">${IC.schaar}Afscheuren</button>`) : ''}${x.img?.length || x.bf ? `<button class="k-knop" data-t="origineel">${IC.blad}Origineel</button>` : ''}<button class="k-knop rond" data-t="meer" aria-label="Meer" aria-haspopup="menu">${IC.meer}</button></div>`;
    paneel.scrollTop = sc; zicht(); klok();
    if (!C.length && n) J.foto(x.img[0]).then(u => { const w = $('.wacht', paneel); if (u && w && open === x) { const i = new Image(); i.alt = x.n; i.src = u; w.replaceWith(i); } }).catch(() => {});
    const rol = $('.rol', paneel), st = $('.stip', paneel); if (st) rol.onscroll = () => { const i = Math.round(rol.scrollLeft / rol.clientWidth); $('span', st).textContent = `${i + 1} van ${n}`; [...st.querySelectorAll('i')].forEach((s, k) => s.classList.toggle('nu', k === i)); };
  }
  paneel.onclick = e => {
    if (gesleept) { gesleept = false; return; }
    const b = e.target.closest('button'), x = open; if (!b || !x) return; if (b.dataset.c) { wit(x, +b.dataset.c); return; }
    const w = b.dataset.t;
    if (w === 'terug') window.walletTerug(); else if (w === 'scheur') scheur(x); else if (w === 'terugzet') { delete x.weg; zet(x); teken(); toonOpen(); }
    else if (w === 'origineel') origineel(x);
    else if (w === 'meer') K.actiemenu(b, [['Aanpassen', () => vul(x)], ...(x.s === 'kaart' ? [] : [...(x.p ? [['Route', () => window.open('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(x.p), '_blank', 'noopener')]] : []), ['In mijn agenda', () => agenda(x)]]), ['Verwijderen', () => wis(x), true]]);
  };
  function wit(x, i) {
    const d = el('<div id="wit" class="k" role="dialog" aria-label="Code"></div>'); if (i >= 0) d.innerHTML = codeSvg(x.codes[i]) + (x.nr ? `<div class="num">${esc(x.nr)}</div>` : ''); else J.foto(x.img[0]).then(u => { if (u) { const m = new Image(); m.src = u; m.alt = x.n; d.append(m); } });
    document.body.append(d); const af = laag(() => d.remove()); d.onclick = () => { af(); d.remove(); }; d.tabIndex = -1; d.focus({ preventScroll: true });
  }
  async function origineel(x) {
    if (x.bf) { const f = (await bestanden() || []).find(y => y.name === x.bf); if (f) { J.toon(f); return; } if (!x.img?.length) { meld('Het bestand staat niet meer in je map, kijk in "archief" op je Drive'); return; } }
    const d = el('<div id="wit" class="k" role="dialog" aria-label="Het hele ticket" style="overflow:auto;place-content:start center"></div>'); document.body.append(d); const af = laag(() => d.remove()); d.onclick = () => { af(); d.remove(); };
    for (const id of x.img) { const u = await J.foto(id).catch(() => null); if (u) { const m = new Image(); m.src = u; m.alt = x.n; m.style.maxHeight = 'none'; d.append(m); } }
    if (!d.children.length) d.textContent = 'Het beeld laden lukt nu niet';
  }
  function agenda(x) { if (!x.d) { meld('Zet er eerst een datum bij', { knop: 'Aanpassen', actie: () => vul(x) }); return; } J.agenda({ n: x.n, d: x.d, u: x.u || '', p: x.p || '', bf: x.bf || '' }); }

  /* ---------- leven in de tickets ---------- */
  // enkel het ticket dat je ziet beweegt: niets draait in een andere tab, onder een open ticket of onder de grote code
  function zicht() {
    const stil = document.hidden || !!$('#wit') || !!$('.vul'); paneel.classList.toggle('stil', stil); lijst.classList.toggle('stil', stil || !!open && !breed.matches);
  }
  document.addEventListener('visibilitychange', () => { zicht(); klok(); });
  new MutationObserver(zicht).observe(document.body, { childList: true }); new MutationObserver(zicht).observe(app, { childList: true });
  let tik = 0;
  function klok() {
    clearTimeout(tik); if (document.hidden || weg) return; let snel = false;
    for (const [e, x] of [[$('.groot [data-tel]', lijst), straks()[0]], [$('[data-tel]', paneel), open]]) { if (!e || !x) continue; const t = teller(x), r = rest(x), h = e.closest('.boven') ? t.replace(/^./, c => c.toUpperCase()) : t; if (e.textContent !== h) e.textContent = h; if (r > 0 && r < 3.7e6) snel = true; }
    tik = setTimeout(klok, snel ? 1000 - Date.now() % 1000 + 5 : 20000);
  }
  // kantelen: met de muis, of door je gsm te bewegen. De code zelf blijft altijd recht liggen op een gsm, voor de scanner
  let doel = [0, 0], stand = [0, 0], loopt = 0, rust0 = null, doelEl = null;
  const kantel = (e, x, y) => { if (rustig.matches) return; if (doelEl && doelEl !== e) for (const k of ['--rx', '--ry', '--mx', '--gx']) doelEl.style.removeProperty(k); doelEl = e; doel = [Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y))]; if (!loopt) loopt = requestAnimationFrame(stap); };
  function stap() {
    loopt = 0; const e = doelEl; if (!e) return; stand = stand.map((v, i) => v + (doel[i] - v) * .16); const klaar = stand.every((v, i) => Math.abs(v - doel[i]) < .004); if (klaar) stand = [...doel]; const [x, y] = stand, s = e.style;
    if (!e._gsm) { s.setProperty('--ry', (x * 5).toFixed(2) + 'deg'); s.setProperty('--rx', (-y * 4).toFixed(2) + 'deg'); } s.setProperty('--mx', x.toFixed(3)); s.setProperty('--gx', (x * 1.1 || 0).toFixed(3));
    if (!klaar) loopt = requestAnimationFrame(stap);
  }
  const mik = () => (open && !breed.matches ? $('.vel', paneel) : lijst);
  for (const [vak, zoek] of [[lijst, '.groot'], [paneel, '.boven']]) {
    vak.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons) return; const t = e.target.closest?.(zoek); if (!t) { if (doel[0] || doel[1]) kantel(doelEl, 0, 0); return; } const r = t.getBoundingClientRect(); kantel(vak === lijst ? lijst : t.parentElement, (e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); });
    vak.addEventListener('pointerleave', () => { if (doelEl && (doel[0] || doel[1])) kantel(doelEl, 0, 0); });
  }
  addEventListener('deviceorientation', e => {
    if (e.gamma == null || document.hidden || lijst.classList.contains('stil') && paneel.classList.contains('stil')) return;
    // hoe je je gsm gewoonlijk vasthoudt is het nulpunt; dat schuift traag mee
    if (!rust0) rust0 = [e.gamma, e.beta]; rust0 = [rust0[0] + (e.gamma - rust0[0]) * .01, rust0[1] + (e.beta - rust0[1]) * .01];
    const m = mik(), x = (e.gamma - rust0[0]) / 22, y = (e.beta - rust0[1]) / 22; if (!m || m === doelEl && Math.abs(x - doel[0]) < .02 && Math.abs(y - doel[1]) < .02) return; m._gsm = m !== lijst; kantel(m, x, y);
  });

  // afscheuren met je vinger: de strook naar beneden trekken. Ze scheurt open vanaf de kant waar je ze vastneemt
  const kanScheur = x => x.s !== 'kaart' && !voorbij(x), GRENS = 110;
  let sleep = null, gesleept = false;
  const snippers = (x, y, n) => { if (rustig.matches) return; for (let i = 0; i < n; i++) { const s = el('<i class="snip"></i>'); s.style.cssText = `left:${x + (Math.random() - .5) * 40}px;top:${y}px`; document.body.append(s); s.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${(Math.random() - .5) * 70}px,${90 + Math.random() * 120}px) rotate(${Math.random() * 500 - 250}deg)`, opacity: 0 }], { duration: 650 + Math.random() * 350, easing: 'cubic-bezier(.3,.1,.8,.6)' }).finished.finally(() => s.remove()); } };
  function trek(dy) {
    const { s, kant, b } = sleep, w = Math.max(0, dy), g = w < GRENS ? w * .085 : GRENS * .085 + (w - GRENS) * .03; sleep.dy = dy; s.style.transformOrigin = kant > 0 ? '3% 0' : '97% 0'; s.style.transform = `translateY(${(w * .05).toFixed(1)}px) rotate(${(g * kant).toFixed(2)}deg)`; $('.vel', paneel).classList.toggle('los', w > 2); $('.vel', paneel).style.setProperty('--sh', s.offsetHeight + 'px');
    const k = Math.floor(w / 14); if (k > sleep.k && w <= GRENS + 14) { sleep.k = k; try { navigator.vibrate && navigator.vibrate(5); } catch {} snippers(kant > 0 ? b.right - k * b.width * .09 : b.left + k * b.width * .09, b.top, 1); }
  }
  const grijp = (t, x, y) => { const s = t.closest?.('.scheurbaar .strook'); if (!s || !open || paneel.scrollTop > 2) return false; const b = s.getBoundingClientRect(); s.getAnimations().forEach(a => a.cancel()); sleep = { s, b, x, y, kant: x > b.left + b.width / 2 ? 1 : -1, k: 0, dy: 0, aan: false }; return true; };
  const begin = (x, y) => { const dx = x - sleep.x, dy = y - sleep.y; if (sleep.aan) return true; if (Math.hypot(dx, dy) < 6) return null; if (dy > Math.abs(dx) * 1.1) { sleep.aan = true; sleep.y = y; return true; } sleep = null; return false; };
  function laatLos(stop) {
    const q = sleep; sleep = null; if (!q?.aan) return; gesleept = true; setTimeout(() => { gesleept = false; }, 60); if (!stop && q.dy >= GRENS) { scheur(open, q); return; }
    const van = q.s.style.transform; q.s.style.transform = ''; const na = () => { if (!sleep) $('.vel', paneel)?.classList.remove('los'); }; if (rustig.matches) na(); else q.s.animate([{ transform: van }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.5,.5,1)' }).finished.then(na, na);
  }
  paneel.addEventListener('touchstart', e => { if (e.touches.length === 1) grijp(e.target, e.touches[0].clientX, e.touches[0].clientY); else laatLos(true); }, { passive: true });
  paneel.addEventListener('touchmove', e => { if (!sleep) return; const t = e.touches[0]; if (begin(t.clientX, t.clientY)) { if (e.cancelable) e.preventDefault(); trek(t.clientY - sleep.y); } }, { passive: false });
  paneel.addEventListener('touchend', () => laatLos()); paneel.addEventListener('touchcancel', () => laatLos(true));
  paneel.addEventListener('dragstart', e => e.preventDefault());
  paneel.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button || !grijp(e.target, e.clientX, e.clientY)) return; const mv = v => { if (sleep && begin(v.clientX, v.clientY)) trek(v.clientY - sleep.y); }, op = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', op); removeEventListener('pointercancel', op); laatLos(); }; addEventListener('pointermove', mv); addEventListener('pointerup', op); addEventListener('pointercancel', op); });

  // opzij vegen over het gekleurde deel: het volgende of vorige ticket
  let veeg = null;
  const buur = n => { const r = open && voorbij(open) ? geweest() : [...straks(), ...kaarten()], i = r.findIndex(x => x.id === open?.id); return i < 0 ? null : r[i + n]; };
  const wissel = (n, van = 0) => { const y = buur(n), v = $('.vel', paneel); if (!y || !v) return; const ga = () => { open = y; toonOpen(true); if (!rustig.matches) $('.vel', paneel).animate([{ transform: `translateX(${n * 105}%) rotate(${n * 4}deg)` }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.9,.3,1)' }); }; if (rustig.matches) ga(); else v.animate([{ transform: `translateX(${van}px) rotate(${van * .015}deg)` }, { transform: `translateX(${-n * 115}%) rotate(${-n * 5}deg)` }], { duration: 170, easing: 'ease-in' }).finished.then(ga, () => {}); };
  paneel.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || !e.target.closest('.boven') || veeg) return; veeg = { id: e.pointerId, x: e.clientX, y: e.clientY, d: 0, t: performance.now(), v: $('.vel', paneel) }; });
  paneel.addEventListener('pointermove', e => { if (!veeg || e.pointerId !== veeg.id) return; const d = e.clientX - veeg.x; if (!veeg.aan) { if (Math.abs(d) < 8) return; veeg.aan = true; } veeg.d = buur(d < 0 ? 1 : -1) ? d : d * .22; veeg.v.style.transform = `translateX(${veeg.d}px) rotate(${(veeg.d * .015).toFixed(2)}deg)`; });
  const veegUit = (e, stop) => { if (!veeg || e.pointerId !== veeg.id) return; const q = veeg; veeg = null; if (!q.aan) return; const n = q.d < 0 ? 1 : -1, snel = Math.abs(q.d) / (performance.now() - q.t) > .45 && Math.abs(q.d) > 30; q.v.style.transform = ''; if (!stop && buur(n) && (snel || Math.abs(q.d) > 90)) wissel(n, q.d); else q.v.animate([{ transform: `translateX(${q.d}px) rotate(${q.d * .015}deg)` }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.3,1.3,.5,1)' }); };
  paneel.addEventListener('pointerup', e => veegUit(e)); paneel.addEventListener('pointercancel', e => veegUit(e, true));
  addEventListener('keydown', e => { if (open && !$('.vul') && !$('.k-dek') && !$('#wit') && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName) && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); wissel(e.key === 'ArrowRight' ? 1 : -1); } });

  // afscheuren: de strook met de code valt eraf. Kan nog even ongedaan gemaakt worden; daarna gaat het bestand in Drive naar "archief"
  async function scheur(x, los) {
    try { navigator.vibrate && navigator.vibrate([8, 40, 14]); } catch {}
    const s = $('.strook', paneel), b = $('.boven', paneel);
    if (!rustig.matches) { const r = s.getBoundingClientRect(), k = los?.kant || 1; $('.vel', paneel).classList.add('los'); $('.vel', paneel).style.setProperty('--sh', s.offsetHeight + 'px'); snippers(r.left + r.width / 2, r.top + 4, 7); await s.animate(los ? [{ transform: s.style.transform, easing: 'cubic-bezier(.4,0,.9,.6)' }, { transform: `translate(${k * -20}px,115vh) rotate(${k * 26}deg)` }] : [{ transform: 'none' }, { transform: 'rotate(5deg) translateY(6px)', offset: .35, easing: 'cubic-bezier(.5,0,.9,.5)' }, { transform: 'rotate(17deg) translate(24px,115vh)' }], { duration: los ? 520 : 760, fill: 'forwards' }).finished.catch(() => {}); await b.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-34px)' }], { duration: 200, fill: 'forwards', easing: 'ease-in' }).finished.catch(() => {}); }
    x.weg = nu(); zet(x); sluitOpen(true); teken(); let terug = false;
    meld('Afgescheurd', { knop: 'Ongedaan maken', actie: () => { terug = true; const y = T.find(z => z.id === x.id) || x; delete y.weg; zet(y); teken(); } });
    if (x.bf) setTimeout(() => { if (!terug && T.find(y => y.id === x.id)?.weg) opruimen(x); }, 6500);
  }
  async function opruimen(x) { try { const f = (await bestanden() || []).find(y => y.name === x.bf); if (f) { await J.archiveer(f); F = null; } } catch {} }
  function wis(x) {
    const b = $('[data-t=meer]', paneel) || $('#bij');
    K.venster(b, { titel: 'Verwijderen?', tekst: x.bf ? `"${x.n}" gaat uit je wallet. Het bestand blijft in je map op Drive staan.` : `"${x.n}" gaat uit je wallet, met de code en het beeld.`, knoppen: [['Annuleren', () => {}], ['Verwijderen', () => { T = T.filter(y => y.id !== x.id); J.wis(x.id); sluitOpen(true); teken(); }, 'wis']] });
  }

  /* ---------- bestanden lezen ---------- */
  const status = (n, t) => { bezig = n; const l = $('.leest'); l.hidden = !n; $('span', l).textContent = t || ''; };
  async function leesBestand(f) {   // geeft een voorstel terug, met de beelden nog als data
    const naam = f.name || '', uit = { s: 'ticket', n: '', codes: [], _b: [] };
    if (/\.pkpass$/i.test(naam) || /pkpass/.test(f.type)) { Object.assign(uit, await L.pkpass(f)); return uit; }
    const B = await J.blaadjes(f); try { return await uitBladen(B, uit, naam); } finally { if (B.klaar) B.klaar(); }
  }
  async function uitBladen(B, uit, naam) {
    const regels = B.flatMap(b => b.regels), al = new Set();
    for (const b of B) { let c = await L.codes(new ImageData(new Uint8ClampedArray(b.data.data), b.data.width, b.data.height)); if (!c.length && b.scherper) { const g = await b.scherper(); if (g) c = await L.codes(new ImageData(new Uint8ClampedArray(g.data), g.width, g.height)); }
      // een QR-code met een gewone link (bv. naar de app van de verkoper) is zelden je ticket
      for (const q of c) if (q.c && !al.has(q.c.b)) { al.add(q.c.b); uit.codes.push({ ...q.c, _link: /^https?:\/\/(www\.)?[^/]+\/?[^?=]{0,24}$/i.test(q.tekst) }); } }
    const echt = uit.codes.filter(c => !c._link); if (echt.length) uit.codes = echt; const vlak = uit.codes.filter(c => !L.streep(c.f)); if (vlak.length && vlak.length >= uit.codes.length / 2) uit.codes = vlak;   // staat dezelfde code er ook als streepjes bij, dan volstaat het vierkantje
    uit.codes.forEach(c => delete c._link); Object.assign(uit, L.raad(regels, naam)); uit._b = B.slice(0, 4).map(b => b.jpg); return uit;
  }
  async function beelden(x) { const b = x._b || []; delete x._b; if (b.length) x.img = await Promise.all(b.map(d => J.bewaarFoto(d))); return x; }
  async function neem(files) {
    files = [...files]; if (!files.length) return; let goed = 0, laatste = null;
    for (const [i, f] of files.entries()) {
      status(files.length - i, files.length > 1 ? `${i + 1} van ${files.length} lezen…` : 'Ticket lezen…');
      try { const x = await leesBestand(f); if (files.length === 1) { status(0); vul({ ...x, k: vrijeKleur(), nieuw: 1 }); return; } if (!x.n) x.n = f.name.replace(/\.\w+$/, '') || 'Ticket'; await beelden(x); x.id = nid(); zet(x); goed++; laatste = x; } catch (e) { console.warn('wallet', e); meld(`${f.name || 'Dit bestand'} kan ik niet lezen`); }
    }
    status(0); teken(); if (goed) meld(goed === 1 ? '1 ticket toegevoegd' : `${goed} tickets toegevoegd`);
  }
  const bestanden = async () => { if (F) return F; const r = await J.bestanden(); return (F = r); };
  // wat in je map "tickets & reservaties" op Drive ligt en hier nog niet staat, één voor één lezen
  async function uitDrive() {
    let L0 = null; try { L0 = await bestanden(); } catch {} if (!L0 || weg) return;
    const bekend = new Set(J.bekend()), nieuw = L0.filter(f => !bekend.has(bestandId(f.name)));
    for (const [i, f] of nieuw.entries()) {
      if (weg) return; status(nieuw.length - i, nieuw.length > 1 ? `${i + 1} van ${nieuw.length} uit je Drive lezen…` : 'Nieuw ticket uit je Drive lezen…');
      let x; try { x = await leesBestand(f); } catch (e) { console.warn('wallet', e); continue; } if (weg) return;   // onleesbaar (bv. geen internet): de volgende keer opnieuw
      const eigen = f.name.replace(/\.[a-z0-9]+$/i, '').replace(/_/g, ' ').trim(); x.n = /^(img|image|screenshot|scan|ticket|document|download)?[\s\d_\-().]*$/i.test(eigen) ? x.n || eigen || 'Ticket' : eigen;   // je eigen bestandsnaam wint
      if (x.codes.length) delete x._b; else await beelden(x); x.id = bestandId(f.name); x.bf = f.name; zet(x); teken(); await new Promise(r => setTimeout(r, 60));
    }
    status(0); if (nieuw.length || !T.length) teken();
    for (const f of L0) { const x = T.find(y => y.bf === f.name); if (x?.weg && over(x.weg) < 0) opruimen(x); }   // afgescheurd, maar het opruimen lukte toen niet
  }

  /* ---------- toevoegen ---------- */
  $('#bij').onclick = e => K.actiemenu(e.currentTarget, [['Pdf, foto of Wallet-bestand', () => $('#best').click()], ['Code scannen', camera], ['Zelf invullen', () => vul({ s: 'kaart', n: '', codes: [], k: vrijeKleur(), nieuw: 1 })]]);
  $('#best').onchange = e => { const f = [...e.target.files]; e.target.value = ''; neem(f); };
  addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); app.classList.add('sleep'); } }); addEventListener('dragleave', e => { if (!e.relatedTarget) app.classList.remove('sleep'); });
  addEventListener('drop', e => { e.preventDefault(); app.classList.remove('sleep'); neem(e.dataTransfer.files); }); addEventListener('paste', e => { if (e.clipboardData.files.length && !$('.vul')) neem(e.clipboardData.files); });
  async function camera() {
    let st; try { st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } }); } catch { meld('De camera openen lukt niet', { knop: 'Foto kiezen', actie: () => $('#best').click() }); return; }
    const d = el(`<div class="cam" role="dialog" aria-label="Code scannen"><video autoplay playsinline muted></video><i></i><p>Houd de code in het kader</p><button class="k-knop">Annuleren</button></div>`), v = $('video', d), c = document.createElement('canvas'); let uit = false;
    const stop = () => { uit = true; st.getTracks().forEach(t => t.stop()); d.remove(); }, af = laag(stop); $('button', d).onclick = () => { af(); stop(); }; app.append(d); v.srcObject = st;
    while (!uit) {
      await new Promise(r => setTimeout(r, 160)); if (uit || !v.videoWidth) continue; const s = Math.min(1, 900 / Math.max(v.videoWidth, v.videoHeight)); c.width = v.videoWidth * s; c.height = v.videoHeight * s; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(v, 0, 0, c.width, c.height);
      let r = []; try { r = await L.codes(x.getImageData(0, 0, c.width, c.height), true); } catch (e) { if (!uit) { af(); stop(); meld('De lezer laden lukt niet, ben je online?'); } return; }
      if (!uit && r[0]?.c) { try { navigator.vibrate && navigator.vibrate(12); } catch {} af(); stop(); const q = r[0]; vul({ s: L.streep(q.f) ? 'kaart' : 'ticket', n: '', codes: [q.c], nr: L.streep(q.f) ? q.tekst : '', k: vrijeKleur(), nieuw: 1 }); }
    }
  }

  /* ---------- invullen en nakijken ---------- */
  const eanOk = t => /^\d{13}$/.test(t) && [...t].reduce((s, c, i) => s + c * (i % 2 ? 3 : 1), 0) % 10 === 0;
  function vul(bron) {
    const x = { ...bron, codes: [...(bron.codes || [])] }, nieuw = !!x.nieuw, c0 = x.codes[0], zelf = !c0 && !(x._b || []).length && !(x.img || []).length && !x.bf; delete x.nieuw;
    const veld = (n, l, v, m = '') => `<label class="k-veld"><input name="${n}" value="${esc(v || '')}" placeholder=" " autocomplete="off" ${m}><span>${l}</span></label>`;
    const d = el(`<div class="vul"><form class="vulin" role="dialog" aria-label="${nieuw ? 'Toevoegen' : 'Aanpassen'}"><div class="vk"><h2>${nieuw ? (zelf ? 'Zelf invullen' : 'Klopt dit?') : 'Aanpassen'}</h2><button type="button" class="k-knop rond" data-x aria-label="Sluiten">${IC.kruis}</button></div>
      ${zelf ? '' : `<div class="zien"><span>${c0 ? codeSvg(c0) : x._b?.[0] ? `<img src="${x._b[0]}" alt="">` : IC.blad}</span><span>${c0 ? (x.codes.length > 1 ? x.codes.length + ' codes gelezen' : 'Code gelezen en nagekeken') : 'Geen code gevonden. Je wallet toont het ticket zelf.'}</span></div>`}
      <div class="k-seg" data-s>${[['ticket', 'Ticket'], ['reis', 'Reis'], ['kaart', 'Kaart']].map(([k, l]) => `<button type="button" data-k="${k}" aria-pressed="${x.s === k}">${l}</button>`).join('')}</div>
      ${veld('n', 'Naam', x.n, 'required maxlength="90"')}<div class="duo" data-dag><button type="button" class="k-knop" data-d>${IC.dag}<span></span></button>${veld('u', 'Uur', uurT(x.u), 'inputmode="numeric" maxlength="5"')}</div><div data-dag>${veld('p', 'Plaats', x.p)}</div><div data-dag>${veld('z', 'Zitplaats', x.z)}</div>
      ${zelf ? `${veld('nr', 'Nummer of code', x.nr)}<div class="k-seg" data-v><button type="button" data-k="streep" aria-pressed="true">Streepjescode</button><button type="button" data-k="QRCode" aria-pressed="false">QR-code</button></div>` : ''}
      <label class="k-veld hoog"><textarea name="t" placeholder=" " rows="1">${esc(x.t || '')}</textarea><span>Notitie</span></label>
      <div class="kb stil" role="group" aria-label="Beeld" data-dag>${Object.entries(B.namen).map(([k, l]) => `<button type="button" data-b="${k}" aria-label="${l}" title="${l}" aria-pressed="${B.kies(x) === k}">${B.svg({ b: k })}</button>`).join('')}</div>
      <div class="kl" role="group" aria-label="Kleur">${KL.map(([a, b], i) => `<button type="button" data-kl="${i}" style="--kl:${a};--ki:${b}" aria-label="Kleur ${i + 1}" aria-pressed="${(x.k ?? 0) % KL.length === i}">${IC.vink}</button>`).join('')}</div>
      <div class="k-rij"><button class="k-knop hoofd">${nieuw ? 'In mijn wallet' : 'Bewaar'}</button></div></form></div>`);
    app.append(d); const f = $('form', d), dagT = $('[data-d] span', d); let vorm = 'streep', bz = false;
    const stop = () => d.remove(), af = laag(stop), dicht = () => { af(); stop(); };
    const verf = () => { dagT.textContent = x.d ? kort(x.d) : 'Datum'; d.querySelectorAll('[data-dag]').forEach(e => { e.hidden = x.s === 'kaart'; }); }; verf();
    for (const s of d.querySelectorAll('.k-seg')) K.segment(s);
    // het beeld volgt de naam, tot je er zelf een kiest
    const kb = $('.kb', d), beeldNu = () => { const v = n => f.elements[n]?.value || '', k = B.kies({ ...x, n: v('n'), p: v('p') }); kb.className = 'kb stil' + dk(x); kb.style.cssText = kl(x); for (const q of kb.children) q.setAttribute('aria-pressed', q.dataset.b === k); }; beeldNu(); f.addEventListener('input', beeldNu);
    const kz = $('[aria-pressed=true]', kb); if (kz) kb.scrollLeft = kz.offsetLeft - kb.offsetLeft - 60;
    d.onclick = e => { const b = e.target.closest('button'); if (e.target === d || b?.dataset.x != null) { dicht(); return; } if (!b) return; const q = b.closest('.k-seg'); if (q) { const k = b.dataset.k; if (q.dataset.s != null) { x.s = k; verf(); beeldNu(); } else vorm = k; }
      if (b.dataset.kl) { x.k = +b.dataset.kl; d.querySelectorAll('[data-kl]').forEach(y => y.setAttribute('aria-pressed', y === b)); beeldNu(); }
      if (b.dataset.b) { x.b = b.dataset.b; beeldNu(); }
      if (b.dataset.d != null) { const w = document.createElement('div'); const P = K.pop(b, w); w.append(K.kalender(x.d ? dat(x.d) : new Date(), g => { x.d = iso(g); verf(); setTimeout(P.dicht, 220); })); if (x.d) { const l = el('<button type="button" class="k-optie">Geen datum</button>'); l.onclick = () => { x.d = ''; verf(); P.dicht(); }; w.append(l); } P.plaats(); } };
    f.onsubmit = async e => {
      e.preventDefault(); if (bz) return; const v = n => (f.elements[n]?.value || '').trim(); if (!v('n')) { f.elements.n.focus(); return; } bz = true;
      const uur = v('u') && uurLees(v('u')); if (v('u') && !uur && x.s !== 'kaart') { bz = false; meld('Schrijf het uur als 20u30'); f.elements.u.focus(); return; }
      Object.assign(x, { n: v('n'), t: v('t') }); if (x.s === 'kaart') for (const k of ['d', 'u', 'p', 'z']) delete x[k]; else Object.assign(x, { u: uur || '', p: v('p'), z: v('z') });
      if (zelf) { const t = v('nr').replace(/\s+/g, vorm === 'streep' ? '' : ' '); x.nr = v('nr'); if (t) try { x.codes = [await L.maak(vorm === 'streep' ? (eanOk(t) ? 'EAN13' : 'Code128') : 'QRCode', t)]; } catch { bz = false; meld('Van dit nummer kan ik geen code maken'); return; } }
      try { await beelden(x); } catch { bz = false; meld('Het beeld bewaren lukt niet'); return; }
      if (!x.id) x.id = nid(); zet(x); dicht(); teken(); if (nieuw) openTk(x.id, lijst.querySelector(`[data-id="${CSS.escape(x.id)}"]`)); else toonOpen();
    };
    if (!rustig.matches) f.animate([{ transform: breed.matches ? 'scale(.96)' : 'translateY(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2,.85,.25,1)' });
    if (zelf) setTimeout(() => f.elements.n.focus(), 320);
  }

  /* ---------- samen met de journal ---------- */
  window.walletNieuw = () => { if ($('.vul') || $('.k-dek')) return; lees(); teken(); if (open && !breed.matches) toonOpen(); };
  window.walletNeem = neem; window.walletDrive = () => { F = null; uitDrive(); };
  function thema() { if (!J || !J.thema) return; const t = J.thema(); R.dataset.theme = t.nacht ? 'antraciet' : 'creme'; for (const [k, v] of Object.entries(t.v)) R.style.setProperty(k, v); }
  let mo = null; if (J && J.thema) { thema(); mo = new MutationObserver(thema); mo.observe(parent.document.documentElement, { attributes: true, attributeFilter: ['data-nacht', 'style'] }); }
  window.walletSluit = () => { weg = true; if (mo) mo.disconnect(); if (slaap) slaap.release().catch(() => {}); };
  breed.addEventListener('change', () => { if (breed.matches) { if (sluitLaag) { const f = sluitLaag; sluitLaag = null; f(); } } else { open = null; paneel.hidden = true; } teken(); });
  lees(); teken();
  if (!rustig.matches) [...lijst.querySelectorAll('.tk')].slice(0, 8).forEach((b, i) => b.animate([{ transform: `translateY(${46 + i * 12}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, delay: i * 45, easing: 'cubic-bezier(.2,.85,.25,1)', fill: 'backwards' }));
  const s = J && J.start ? J.start() : ''; if (s) openTk(s);
  if (J && J.gedeeld) J.gedeeld().then(f => { if (f && f.length) neem(f); }).catch(() => {});
  if (J && J.bestanden) setTimeout(uitDrive, 350);
})();
