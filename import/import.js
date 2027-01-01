/* Import: bestanden die je op het homescreen laat vallen. Ze gaan meteen naar de map _Import in je Drive (dezelfde als de bijlagen uit Mail);
   in dit scherm zet je ze later op hun plek. Alles loopt via je Google-script (acties inlijst, inbegin, ... in OCR_SCRIPT).
   Wat nog moet opladen staat per bestand in kv 'imp:...', zodat het verder gaat als je de app intussen sluit. */
window.ImportMaak = ({ notesUrl, ls, homeKaart, idb, toast, ovOpen, el, dayStr, hkKort, undoBar, buzz }) => {
  const STUK = 8 * 1024 * 1024, MAX = 300e6; // een stuk is een veelvoud van 256 kB, dat vraagt Drive
  const M = { rij: new Map(), files: [], mappen: [], eigen: [], kies: new Set(), duim: new Map(), ov: null, bezig: false, klaar: false, fout: '', deel: 0 };
  const ico = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const IC = {
    foto: '<path d="M4 5h16v14H4zM4 15l5-4 4 3 3-2 4 3M15.500 9h.01"/>', blad: '<path d="M7 4h7l4 4v12H7zM14 4v4h4"/>', film: '<path d="M4 6h16v12H4zM10 9.500v5l4-2.500z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', pen: '<path d="M5 19l1-4L16 5l3 3L9 18z"/>', open: '<path d="M10 6H6v12h12v-4M13 5h6v6M19 5l-8 8"/>', weg: '<path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/>',
  };
  const soort = m => (/^image\//.test(m) ? 'foto' : /^video\//.test(m) ? 'film' : 'blad');
  const maat = n => (n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' kB');
  const kaal = n => n.replace(/^[^\p{L}\p{N}(]+/u, '') || n; // '📄 documenten' leest hier als 'documenten'
  const veel = n => (n === 1 ? '1 bestand' : n + ' bestanden');

  async function vraag(wat, body) {
    const url = notesUrl();
    if (!url) throw new Error('dit toestel is niet gekoppeld aan je Drive');
    if (!navigator.onLine) throw new Error('geen internet');
    const r = await fetch(`${url}${url.includes('?') ? '&' : '?'}bron=${wat}&t=${Date.now()}`, { method: 'POST', body: JSON.stringify(body || {}), signal: AbortSignal.timeout(180000) });
    const d = await r.json();
    if (d.error === 'onbekend') throw Object.assign(new Error('je Google-script kent Import nog niet'), { oud: true });
    if (d.error) throw new Error(d.fout || d.error);
    return d;
  }

  /* ---------- opladen ---------- */
  const aantal = n => { ls.set('journal-import-n', String(n)); homeKaart(); };
  const tel = () => aantal(M.files.filter(f => f.app).length);
  async function laadRij() {
    for (const k of await idb.keys('kv')) if (String(k).startsWith('imp:') && !M.rij.has(k)) { const x = await idb.get('kv', k); if (x) M.rij.set(k, x); }
  }
  async function neem(files) {
    const goed = [...files].filter(f => f.size), groot = goed.filter(f => f.size > MAX), L = goed.filter(f => f.size <= MAX);
    if (groot.length) toast(`${groot[0].name} is te groot voor hier (meer dan 300 MB). Zet het rechtstreeks in Drive`, 6000);
    else if (!L.length) toast('Dat bestand is leeg', 4000);
    for (const f of L) {
      const k = 'imp:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      const x = { k, naam: f.name || 'bestand', mime: f.type || 'application/octet-stream', grootte: f.size, blob: f, url: '', t: Date.now() };
      M.rij.set(k, x); await idb.set('kv', k, x);
    }
    if (L.length) { toast(`${veel(L.length)} naar Import…`, 3000); teken(); stuur(); }
  }
  async function stuur() {
    if (M.bezig) return;
    M.bezig = true; M.fout = ''; let n = 0;
    const werk = async () => {
      await laadRij();
      for (let x; (x = [...M.rij.values()].sort((a, b) => a.t - b.t)[0]); ) {
        const f = await laadOp(x);
        M.rij.delete(x.k); await idb.del('kv', x.k); n++;
        M.files = [f, ...M.files.filter(y => y.id !== f.id)]; if (M.ov) M.kies.add(f.id);
        aantal((+ls.get('journal-import-n') || 0) + 1); teken();
      }
    };
    try {
      // één venster tegelijk: twee tabbladen zouden hetzelfde bestand twee keer opladen
      if (navigator.locks) await navigator.locks.request('journal-import', { ifAvailable: true }, l => (l ? werk() : 0)); else await werk();
      if (n && M.ov) duimen(); else if (n) toast(`${veel(n)} ${n === 1 ? 'staat' : 'staan'} in Import`, 3000);
    } catch (e) {
      M.fout = e.message; toast(`Nog niet in Drive: ${e.message}. ${window.GAST ? 'Laat dit venster open' : 'Het bestand wacht op dit toestel'}`, 7000);
    } finally { M.bezig = false; teken(); homeKaart(); }
  }
  async function laadOp(x) {
    let van = 0;
    if (x.url) { // vorige keer onderbroken: Drive zegt tot waar het geraakt was
      const d = await vraag('instuk', { url: x.url, totaal: x.grootte }).catch(e => { if (e.oud || !navigator.onLine) throw e; return null; });
      if (d && d.klaar) return d.klaar;
      if (d) van = d.verder; else x.url = '';
    }
    if (!x.url) { x.url = (await vraag('inbegin', { naam: x.naam, mime: x.mime, grootte: x.grootte })).url; await idb.set('kv', x.k, x); }
    for (;;) {
      M.deel = van / x.grootte; voortgang();
      const d = await vraag('instuk', { url: x.url, totaal: x.grootte, van, b64: await b64(x.blob.slice(van, van + STUK)) });
      if (d.klaar) return d.klaar;
      if (!(d.verder > van)) throw new Error('Drive nam het bestand niet aan');
      van = d.verder;
    }
  }
  const b64 = blob => new Promise((ja, nee) => { const r = new FileReader(); r.onload = () => ja(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => nee(new Error('het bestand is niet te lezen')); r.readAsDataURL(blob); });
  window.addEventListener('online', () => { if (M.rij.size) stuur(); });
  window.addEventListener('beforeunload', e => { if (M.rij.size && (window.GAST || M.bezig)) e.preventDefault(); });

  /* ---------- het scherm ---------- */
  async function haal() {
    try {
      const d = await vraag('inlijst'); M.files = d.files; M.mappen = d.mappen; M.fout = '';
      for (const id of M.kies) if (!M.files.some(f => f.id === id)) M.kies.delete(id);
      tel();
    } catch (e) { M.fout = e.message; }
    M.klaar = true; teken(); duimen();
  }
  async function duimen() {
    const ids = M.files.filter(f => f.duim && !M.duim.has(f.id)).map(f => f.id);
    for (let i = 0; i < ids.length && M.ov; i += 12) {
      const d = await vraag('induimen', { ids: ids.slice(i, i + 12) }).catch(() => null); if (!d) return;
      for (const id in d.duimen) M.duim.set(id, d.duimen[id]);
      teken();
    }
  }
  function open() {
    if (M.ov) return;
    ovOpen('imp zacht', 'Import', ov => {
      M.ov = ov; M.kies.clear(); M.klaar = false; M.zoek = null;
      ov._onClose = () => { M.ov = null; };
      const b = el('button', 'z-knop'); b.type = 'button'; b.title = 'Bestand kiezen'; b.setAttribute('aria-label', b.title); b.innerHTML = ico(IC.plus);
      const inp = el('input'); inp.type = 'file'; inp.multiple = true; inp.hidden = true;
      b.onclick = () => { inp.value = ''; inp.click(); }; inp.onchange = () => neem(inp.files);
      ov._act.prepend(b, inp);
      const L = el('div', 'imp-lijst'), P = el('div', 'imp-plek'); ov._body.append(L, P);
    });
    (async () => { M.eigen = (await idb.get('kv', 'import-plek')) || []; await laadRij(); teken(); if (M.rij.size) stuur(); haal(); })();
  }
  function voortgang() { const i = M.ov && M.ov.querySelector('.imp-r.op i'); if (i) i.style.width = Math.round(M.deel * 100) + '%'; }
  function teken() {
    const ov = M.ov; if (!ov) return;
    const L = ov.querySelector('.imp-lijst'), top = L.scrollTop; L.replaceChildren();
    [...M.rij.values()].sort((a, b) => a.t - b.t).forEach((x, i) => {
      const r = el('div', 'imp-r op'), t = el('span', 'imp-t'), m = el('small', null, M.bezig ? (i ? 'wacht' : 'naar Drive…') : 'wacht op dit toestel');
      const d = el('span', 'imp-d'); d.innerHTML = ico(IC[soort(x.mime)]); t.append(el('b', null, x.naam), m); r.append(d, t);
      if (!i && M.bezig) { const p = el('span', 'imp-balk'); p.append(el('i')); t.append(p); }
      L.append(r);
    });
    voortgang();
    for (const f of M.files) {
      const r = el('button', 'imp-r'), d = el('span', 'imp-d'), t = el('span', 'imp-t'), u = M.duim.get(f.id);
      r.type = 'button'; r.setAttribute('aria-pressed', M.kies.has(f.id)); r.draggable = matchMedia('(pointer: fine)').matches;
      if (u) { const im = el('img'); im.alt = ''; im.draggable = false; im.src = u; d.append(im); } else d.innerHTML = ico(IC[soort(f.mime)]);
      const dag = new Date(f.t); t.append(el('b', null, f.naam), el('small', null, `${dayStr(dag) === dayStr(new Date()) ? 'vandaag' : hkKort(dayStr(dag))} · ${maat(f.grootte)}`));
      r.append(d, t);
      r.onclick = () => { if (M.kies.has(f.id)) M.kies.delete(f.id); else M.kies.add(f.id); r.setAttribute('aria-pressed', M.kies.has(f.id)); plekken(); };
      r.ondragstart = e => { if (!M.kies.has(f.id)) { M.kies.clear(); M.kies.add(f.id); L.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === r)); setTimeout(plekken); } e.dataTransfer.setData('text/x-import', '1'); e.dataTransfer.effectAllowed = 'move'; };
      L.append(r);
    }
    if (M.fout) { const p = el('p', 'imp-leeg', `Lukt nu niet: ${M.fout}.`), b = el('button', 'ov-btn ghost', 'Opnieuw'); b.type = 'button'; b.onclick = () => { stuur(); haal(); }; L.append(p, b); }
    else if (!M.files.length && !M.rij.size) L.append(el('p', 'imp-leeg', !M.klaar ? 'Even kijken in Drive…' : matchMedia('(pointer: fine)').matches ? 'Alles heeft een plek. Sleep een bestand naar het homescreen en het komt hier.' : 'Alles heeft een plek. Met het plusje zet je er een bestand bij.'));
    L.scrollTop = top; plekken();
  }
  function plekken() {
    const P = M.ov && M.ov.querySelector('.imp-plek'); if (!P) return;
    const n = M.kies.size, een = n === 1 && M.files.find(f => M.kies.has(f.id)); P.hidden = !M.files.length; P.replaceChildren();
    P.classList.toggle('uit', !n);
    const kop = el('div', 'imp-kop'); kop.append(el('b', null, n ? (een ? een.naam : veel(n)) : 'Kies een bestand'));
    const knop = (t, i, fn) => { const b = el('button', 'z-knop'); b.type = 'button'; b.title = t; b.setAttribute('aria-label', t); b.innerHTML = ico(i); b.onclick = fn; kop.append(b); };
    if (een) { knop('Naam wijzigen', IC.pen, () => naam(een, kop)); knop('Openen in Drive', IC.open, () => window.open('https://drive.google.com/file/d/' + encodeURIComponent(een.id) + '/view', '_blank', 'noopener')); }
    if (n) knop('Naar de prullenbak van Drive', IC.weg, weg);
    const vak = el('div', 'imp-vak');
    const zet = L => { vak.replaceChildren(...L.map(m => {
      const b = el('button', 'imp-m', kaal(m.naam)); b.type = 'button'; if (m.ouder) b.append(el('small', null, kaal(m.ouder))); if (m.gedeeld) b.append(el('small', null, 'gedeeld'));
      b.onclick = () => (M.kies.size ? plaats(m) : toast('Kies eerst een bestand'));
      b.ondragover = e => { if ([...e.dataTransfer.types].includes('text/x-import')) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; b.classList.add('drop'); } };
      b.ondragleave = () => b.classList.remove('drop'); b.ondrop = e => { e.preventDefault(); plaats(m); };
      return b;
    })); };
    const gewoon = () => zet([...M.mappen, ...M.eigen.filter(e => !M.mappen.some(m => m.id === e.id))]);
    const z = el('input', 'imp-zoek'); z.type = 'text'; z.placeholder = 'Zoek een andere map'; z.setAttribute('aria-label', z.placeholder); z.enterKeyHint = 'search'; let t = 0, nr = 0;
    z.oninput = () => {
      clearTimeout(t); const q = z.value.trim(), ik = ++nr; if (q.length < 2) return gewoon();
      t = setTimeout(async () => { const d = await vraag('inmap', { q }).catch(e => { toast('Zoeken lukt nu niet: ' + e.message, 4000); return null; }); if (ik !== nr || !d) return; zet(d.mappen); if (!d.mappen.length) vak.append(el('p', 'imp-leeg', 'Geen map gevonden.')); }, 350);
    };
    gewoon(); P.append(kop, vak, z);
  }
  function naam(f, kop) {
    const i = el('input', 'imp-zoek'); i.type = 'text'; i.value = f.naam; i.setAttribute('aria-label', 'Nieuwe naam'); kop.replaceChildren(i); i.focus();
    const p = f.naam.lastIndexOf('.'); i.setSelectionRange(0, p > 0 ? p : f.naam.length); let klaar = false;
    const af = async bewaar => {
      if (klaar) return; klaar = true; const n = i.value.trim(), oud = f.naam; if (!bewaar || !n || n === oud) return plekken();
      f.naam = n; teken(); try { await vraag('innaam', { id: f.id, naam: n }); } catch (e) { f.naam = oud; teken(); toast('De naam is niet gewijzigd: ' + e.message, 5000); }
    };
    i.onblur = () => af(true); i.onkeydown = e => { if (e.key === 'Enter') af(true); if (e.key === 'Escape') { e.stopPropagation(); af(false); } };
  }
  // meteen uit de lijst; lukt het niet, dan komen ze terug
  async function doe(L, wat, body, klaar, terug) {
    const ids = L.map(f => f.id); M.files = M.files.filter(f => !ids.includes(f.id)); M.kies.clear(); tel(); teken(); buzz(8);
    const her = () => { M.files = [...L, ...M.files.filter(f => !ids.includes(f.id))].sort((a, b) => (a.t < b.t ? 1 : -1)); tel(); teken(); };
    try { await vraag(wat, { ids, ...body }); } catch (e) { await haal(); if (M.fout) her(); toast('Niet gelukt: ' + e.message, 5000); return; }
    undoBar(klaar, async () => { try { await vraag(terug, { ids }); her(); } catch (e) { toast('Terugzetten lukt niet: ' + e.message, 5000); } });
  }
  const gekozen = () => M.files.filter(f => M.kies.has(f.id));
  function plaats(m) {
    const L = gekozen(); if (!L.length) return;
    if (!M.mappen.some(x => x.id === m.id)) { M.eigen = [m, ...M.eigen.filter(x => x.id !== m.id)].slice(0, 4); idb.set('kv', 'import-plek', M.eigen); }
    doe(L, 'inzet', { doel: m.id }, `${veel(L.length)} naar ${kaal(m.naam)}`, 'interug');
  }
  const weg = () => { const L = gekozen(); doe(L, 'inweg', {}, `${veel(L.length)} naar de prullenbak`, 'interug'); };
  return { open, neem, stuur };
};
