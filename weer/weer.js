/* Weer: het scherm. Gegevens komen uit bron.js, de buien uit radar.js. Draait in een frame van de journal (parent.journalApp.weer) of los als testversie. */
(() => {
  const J = (() => { try { return parent !== window && parent.journalApp && parent.journalApp.weer; } catch { return null; } })(), OS = window.KwintenOS, R = document.documentElement, app = document.getElementById('app');
  const { klem, ok, U } = BRON, $ = (s, b = document) => b.querySelector(s), $$ = (s, b = document) => [...b.querySelectorAll(s)], esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const WB = 'M7.500 14.500a4 4 0 0 1-.3-8 5 5 0 0 1 9.600-1 4.500 4.500 0 0 1-.3 9';
  const IC = {
    zon: '<circle cx="12" cy="12" r="4.200"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.400 1.400M17 17l1.400 1.400M18.400 5.600L17 7M7 17l-1.400 1.400"/>', maan: '<path d="M19 14.500A7.500 7.500 0 0 1 9.500 5 7.500 7.500 0 1 0 19 14.500z"/>',
    half: '<path d="M5.200 12.200A4.300 4.300 0 1 1 12.700 8M9 2.500v1.300M3.300 9.200H2M4.800 4.800l-.9-.9M13.200 4.800l.9-.9M9.500 20a3.300 3.300 0 0 1-.2-6.600 4.200 4.200 0 0 1 8-.8 3.700 3.700 0 0 1-.2 7.400z"/>', halfmaan: '<path d="M13.300 7.800A5.300 5.300 0 0 1 7.500 3 5.500 5.500 0 0 0 5.600 12.600M9.500 20a3.300 3.300 0 0 1-.2-6.600 4.200 4.200 0 0 1 8-.8 3.700 3.700 0 0 1-.2 7.400z"/>',
    wolk: '<path d="M7.500 18.500a4 4 0 0 1-.3-8 5 5 0 0 1 9.600-1 4.500 4.500 0 0 1-.3 9z"/>', mot: `<path d="${WB}M9 18.500v.1M13 18.500v.1M17 18.500v.1M11 21.500v.1M15 21.500v.1"/>`, regen: `<path d="${WB}M8.500 18l-1 2.500M12.500 18l-1 2.500M16.500 18l-1 2.500"/>`, stort: `<path d="${WB}M8.500 17.500l-1.800 4M12.500 17.500l-1.800 4M16.500 17.500l-1.800 4"/>`,
    bui: '<path d="M4.700 9.700A3.900 3.900 0 1 1 11.300 6M8 1.500v1M3 6.500H2M4 3l-.7-.7M12 3l.7-.7M9 16.500a3 3 0 0 1-.2-6 4 4 0 0 1 7.700-.8 3.400 3.400 0 0 1-.2 6.800zM10 19.500l-.8 2M14 19.500l-.8 2"/>', sneeuw: `<path d="${WB}M8 18.500v.1M12 18v.1M16 18.500v.1M10 21v.1M14 21v.1"/>`, onweer: `<path d="${WB}M13 13l-3 4.500h4L11 22"/>`, mist: '<path d="M4 8h11M18 8h2M4 12h3M10 12h10M4 16h12M19 16h1"/>',
    speel: '<path d="M8 5.500v13l10.500-6.500z"/>', stop: '<path d="M8.500 6v12M15.500 6v12"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', plek: '<path d="M12 21s-6.500-5.700-6.500-11a6.500 6.500 0 0 1 13 0c0 5.300-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.300"/>', pijl: '<path d="M12 20V4M6 10l6-6 6 6"/>', open: '<path d="M6 9.500l6 6 6-6"/>', weg: '<path d="M7 7l10 10M17 7L7 17"/>', zoek: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
  };
  const ic = (n, k = '') => `<svg class="${k}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
  const LUN = { zon: 'zonnig', maan: 'helder', half: 'half bewolkt', halfmaan: 'half bewolkt', wolk: 'bewolkt', mot: 'motregen', regen: 'regen', stort: 'stevige regen', bui: 'af en toe een bui', sneeuw: 'sneeuw', onweer: 'onweer', mist: 'mist' };
  const WR = ['N', 'NO', 'O', 'ZO', 'Z', 'ZW', 'W', 'NW'], WRV = ['noorden', 'noordoosten', 'oosten', 'zuidoosten', 'zuiden', 'zuidwesten', 'westen', 'noordwesten'], streek = g => Math.round(g / 45) % 8;
  const BF = [1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103, 118], bft = w => BF.findIndex(x => w < x) < 0 ? 12 : BF.findIndex(x => w < x);
  const gr = x => (Math.round(x) || 0) + '°', mmT = x => (x < .05 ? '0' : x < 10 ? x.toFixed(1).replace('.', ',') : Math.round(x)) + ' mm';
  /* tijd op de plek zelf */
  let TZ = 'Europe/Brussels', FM = null; const memo = new Map();
  const deel = t => { let d = memo.get(t); if (d) return d; FM = FM || new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }); const p = {}; for (const q of FM.formatToParts(t)) p[q.type] = q.value; d = { k: `${p.year}-${p.month}-${p.day}`, u: +p.hour, m: +p.minute }; memo.set(t, d); return d; };
  const hm = t => { const d = deel(t); return d.u + 'u' + String(d.m).padStart(2, '0'); }, hu = t => deel(t).u + 'u', WD = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'], WDV = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'], MD = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'], dow = k => new Date(k + 'T12:00Z').getUTCDay();
  const dagNaam = (k, lang) => { const n = (Date.parse(k) - Date.parse(deel(nu()).k)) / 864e5; return n === 0 ? 'Vandaag' : n === 1 ? 'Morgen' : lang ? WDV[dow(k)] : `${WD[dow(k)]} ${+k.slice(8)} ${MD[+k.slice(5, 7) - 1]}`; };
  const wanneer = t => { const d = deel(t), n = (Date.parse(d.k) - Date.parse(deel(nu()).k)) / 864e5; return (n === 0 ? '' : n === 1 ? 'morgen ' : WDV[dow(d.k)] + ' ') + 'om ' + hm(t); };
  let tab = ''; let klokje = window.WEER_KLOK || null; const nu = () => klokje || Date.now();
  const LS = () => (J ? parent : window).localStorage;   // via de journal: op een vreemd toestel bewaart die niets
  const ls = { get: (k, a) => { try { const v = LS().getItem(k); return v == null ? a : JSON.parse(v); } catch { return a; } }, set: (k, v) => { try { LS().setItem(k, JSON.stringify(v)); } catch {} } };

  /* ---- plekken: waar je bent (zelfde plek als de zon in de journal) en wat je zelf toevoegt ---- */
  const HIER0 = { n: 'Mechelen', lat: 51.03, lon: 4.48 };
  const hier = () => { const p = ls.get('kd-plek', null); return p && ok(p.lat) && ok(p.lon) ? { n: ls.get('weer-hier', {})[p.lat + ',' + p.lon] || '', lat: p.lat, lon: p.lon, hier: 1 } : HIER0; };
  let plek = (!window.WEER_PLEKKEN && ls.get('weer-plek', null)) || hier(), W = null, D = null, K = null, bezig = 0, lucht = null, kaartSl = null, speelt = 0, tik0 = 0, weg = false, tour = 0;
  const NL = { Lisbon: 'Lissabon', Paris: 'Parijs', London: 'Londen', Milan: 'Milaan', Venice: 'Venetië', Naples: 'Napels', Turin: 'Turijn', Genoa: 'Genua', Vienna: 'Wenen', Prague: 'Praag', Berlin: 'Berlijn', 'Köln': 'Keulen', Copenhagen: 'Kopenhagen', Athens: 'Athene', Warsaw: 'Warschau', Budapest: 'Boedapest', Bucharest: 'Boekarest', Lille: 'Rijsel', Strasbourg: 'Straatsburg', Dunkerque: 'Duinkerke', Brussels: 'Brussel', 'Liège': 'Luik', Namur: 'Namen', Mons: 'Bergen', Tournai: 'Doornik', Arlon: 'Aarlen', Bastogne: 'Bastenaken', Ostend: 'Oostende', Wavre: 'Waver', Nivelles: 'Nijvel', Huy: 'Hoei', Aachen: 'Aken', Luxembourg: 'Luxemburg', Seville: 'Sevilla', Moscow: 'Moskou', Cairo: 'Caïro', Tokyo: 'Tokio', Marrakesh: 'Marrakech' }, NLC = { US: 1, CA: 1, AU: 1 };   // de lijst is Engels; wij zoeken en tonen de Nederlandse naam
  /* de lijst met plaatsen staat al in de app, voor het Reisboek; zoeken gebeurt dus op je toestel */
  let PL = null; const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const plaatsen = () => PL || (PL = fetch('../reis/plaatsen.txt?v=1').then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(t => { const L = []; let c = ''; for (const l of t.split('\n')) { if (l[0] === '#') { c = l.slice(1); continue; } const a = l.split('|'); if (a.length < 4) continue; const nl = !NLC[c] && NL[a[0]]; L.push({ n: nl || a[0], k: norm(nl || a[0]), k2: nl ? norm(a[0]) : '', c, lon: parseInt(a[1], 36) / 1000 - 180, lat: parseInt(a[2], 36) / 1000 - 90, g: parseInt(a[3], 36) }); } return L; }).catch(e => { PL = null; throw e; }));
  const km = (a, b) => Math.hypot((a.lat - b.lat) * 111.2, (a.lon - b.lon) * 111.2 * Math.cos(a.lat * Math.PI / 180));
  async function naamHier() { const p = hier(); if (p.n || !p.hier) return; try { let b = null, d = 40; for (const q of await plaatsen()) { if (Math.abs(q.lat - p.lat) > .4) continue; const k = km(q, p); if (k < d) { d = k; b = q; } } if (b) { const m = ls.get('weer-hier', {}); m[p.lat + ',' + p.lon] = b.n; ls.set('weer-hier', m); if (plek.hier) { plek = hier(); const e = $('#plek span'); if (e) e.textContent = plek.n; } } } catch {} }

  /* ---- zinnen ---- */
  const natte = r => ok(r.mm) && r.mm >= .1;
  function zin() {   // wat je wil weten voor je buitengaat
    const rg = W.regen, t = nu();
    if (rg) {
      const L = rg.filter(r => r.t >= t - 3e5), nat = L[0] && natte(L[0]), i = L.findIndex(r => natte(r) !== nat);
      const hard = Math.max(0, ...L.map(r => r.mm || 0)), hoe = hard < .5 ? 'lichte regen' : hard < 4 ? 'regen' : 'stevige regen';
      if (nat) { if (i > 0) { const e = L.slice(i).findIndex(natte); return `Het regent. Droog rond ${hm(L[i].t)}${e > 0 && e < 5 ? ', maar niet voor lang' : ''}.`; } return 'Het blijft zeker twee uur nat.'; }
      if (i > 0) { const e = L.slice(i).findIndex(r => !natte(r)); return `Droog tot ${hm(L[i].t)}, dan ${hoe}${e > 0 ? ' tot ' + hm(L[i + e].t) : ''}.`; }
    }
    const U2 = W.uren.slice(rg ? 2 : 0, 36), nat = u => u.mm >= .1 && u.kans >= 40, n = U2.findIndex(nat), s = rg ? 'De komende twee uur droog' : '';
    if (n < 0) return rg ? 'Droog, ook de hele dag hierna.' : 'Droog, de komende anderhalve dag.';
    if (n === 0 && !rg) { const e = U2.findIndex(u => !nat(u)); return e > 0 ? `Nat tot ${wanneer(U2[e].t).replace(/^om /, '').replace(' om ', ' ')}.` : 'Nat, voorlopig zonder einde.'; }
    return `Droog tot ${wanneer(U2[n].t).replace(/^om /, 'rond ').replace(' om ', ' rond ')}.`;
  }
  function letOp() {   // onze eigen drempels, geen officiele waarschuwing
    const L = W.uren.slice(0, 24), mx = f => L.reduce((a, b) => (f(b) > f(a) ? b : a)), s = mx(u => u.stoot), o = L.find(u => u.w === 'onweer'), sn = L.find(u => u.w === 'sneeuw'), v = L.reduce((a, b) => (b.temp < a.temp ? b : a)), n = L.reduce((q, u) => q + u.mm, 0), h = mx(u => u.temp);
    return s.stoot >= 70 ? `Rukwinden tot ${Math.round(s.stoot / 5) * 5} km/u, het hevigst ${wanneer(s.t)}.` : o ? `Kans op onweer vanaf ${wanneer(o.t).replace(/^om /, '')}.` : sn ? `Kans op sneeuw vanaf ${wanneer(sn.t).replace(/^om /, '')}.` : n >= 25 ? `Veel regen: ongeveer ${Math.round(n)} mm in 24 uur.` : v.temp <= 0 ? `Vorst: tot ${gr(v.temp)}, het koudst ${wanneer(v.t)}.` : h.temp >= 30 ? `Hitte: tot ${gr(h.temp)} ${wanneer(h.t)}.` : '';
  }

  /* ---- officiele waarschuwingen van het KMI: de provincie van het dichtste stadje. Grensplaatsen in het buitenland tellen mee, zodat je daar geen Belgische krijgt ---- */
  const PROV = 'BE10 50.85,4.35|BE21 51.22,4.40 51.32,4.95 51.03,4.48 51.19,5.11 51.46,4.75 51.08,4.72 51.13,4.57 51.40,4.42 51.36,4.86 51.05,4.36|BE22 50.93,5.34 50.97,5.50 51.21,5.43 51.14,5.59 51.10,5.79 50.78,5.46 50.81,5.19 51.05,5.22 51.26,5.55 50.74,5.77 50.91,5.66|BE23 51.05,3.73 50.94,4.04 51.16,4.14 51.10,3.99 51.03,4.10 50.75,3.60 51.18,3.57 50.77,3.88 51.21,3.80 50.98,3.52|BE24 50.88,4.70 50.73,4.24 50.98,4.83 50.81,4.94 50.93,4.43 50.91,4.20 50.98,4.97 50.77,4.54 50.74,4.35 50.90,4.53|BE25 51.21,3.22 51.23,2.92 50.83,3.26 50.95,3.12 50.85,2.89 51.07,2.66 51.33,3.25 50.85,2.72 50.97,3.33 51.10,2.60|BE31 50.72,4.61 50.60,4.33 50.67,4.57 50.72,4.87 50.63,4.72 50.72,4.40|BE32 50.45,3.95 50.41,4.44 50.61,3.39 50.63,3.78 50.48,4.19 50.06,4.50 50.74,3.21 50.31,4.29 50.70,4.01|BE33 50.63,5.57 50.59,5.86 50.52,5.24 50.43,6.03 50.63,6.03 50.28,6.13 50.66,5.25 50.49,5.86 50.39,5.69|BE34 49.68,5.82 50.00,5.72 49.92,5.38 50.23,5.34 50.35,5.46 49.57,5.53 50.18,5.58 50.28,5.79 49.80,5.07 50.04,5.25|BE35 50.47,4.87 50.26,4.91 50.23,5.09 50.05,4.49 50.19,4.55 50.56,4.69 50.49,5.09 50.11,4.96 49.87,4.87 50.33,5.17|- 51.59,4.78 51.50,4.29 51.44,5.47 51.25,5.71 50.85,5.69 50.89,6.02 50.78,6.08 50.24,6.42 50.50,6.48 49.61,6.13 49.86,6.15 50.06,6.03 49.52,5.76 49.70,4.94 49.77,4.72 50.01,4.09 50.28,3.97 50.36,3.52 50.63,3.06 50.72,3.16 50.75,2.25 51.03,2.38 50.80,2.53 51.33,3.83 51.38,3.47 51.23,3.95 51.44,3.57 51.57,5.08 51.40,5.55 51.03,5.87 50.98,5.84 49.63,5.16'.split('|').map(r => { const a = r.split(' '); return [a[0], a.slice(1).map(q => q.split(',').map(Number))]; });
  const provVan = new Map(), provincie = () => { const k = plek.lat + ',' + plek.lon; if (!provVan.has(k)) { let b = '-', m = 45; for (const [c, L] of PROV) for (const [lat, lon] of L) { const q = km({ lat, lon }, plek); if (q < m) { m = q; b = c; } } provVan.set(k, b); } return provVan.get(k); }, inBelgie = () => provincie() !== '-';
  const aanKust = () => provincie() === 'BE25' && [[51.09, 2.55], [51.13, 2.70], [51.19, 2.82], [51.23, 2.91], [51.28, 3.05], [51.32, 3.16], [51.35, 3.29]].some(([lat, lon]) => km({ lat, lon }, plek) < 7);
  function officieel() {
    if (!inBelgie()) return []; const t = nu(), p = provincie(), K = { 2: 'geel', 3: 'oranje', 4: 'rood' };
    return (D.waarschuwingen || []).filter(w => w.niveau > 1 && w.tot > t && w.van < t + 36 * U && w.code.some(c => c === p || (c === 'BE801' && aanKust()))).sort((a, b) => b.niveau - a.niveau || a.van - b.van).slice(0, 2).map(w => ({ niveau: w.niveau, kop: `KMI, code ${K[w.niveau] || 'geel'}: ${w.wat.toLowerCase().replace(/^.*waarschuwing voor /, '').replace('sneeuw ijzel', 'sneeuw en ijzel')}`, sub: w.van > t ? `van ${wanneer(w.van).replace(/^om /, '')} tot ${wanneer(w.tot).replace(/^om /, '')}` : `nog tot ${wanneer(w.tot).replace(/^om /, '')}` }));
  }

  /* ---- elke dag iets anders: wat er vandaag opvalt, uit de echte cijfers. Zeldzame dingen eerst, en de rest wisselt per dag ---- */
  const MDV = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  const hemelOp = t => { const u = uurOp(t), r = regenOp(Math.floor(t / 9e5) * 9e5), nat = r.mm >= .1, droog = ['regen', 'stort', 'mot', 'bui', 'sneeuw', 'onweer'].includes(u.w) && !nat; return { ...u, t, mm: nat ? r.mm : 0, w: droog ? 'wolk' : u.w }; };
  const zonOp = t => LUCHT.zon(t, plek.lat, plek.lon), azimut = t => { const z = zonOp(t), r = Math.PI / 180; return (Math.atan2(Math.sin(z.H * r), Math.cos(z.H * r) * Math.sin(plek.lat * r) - Math.tan(z.dec * r) * Math.cos(plek.lat * r)) / r + 540) % 360; };
  function weetjes() {
    const t = nu(), vd = deel(t).k, L = [], V = W.uren.slice(0, 24), zet = (id, s, i, tx) => L.push({ id, s, i, t: tx }), k2 = n => new Date(Date.parse(vd) + n * 864e5).toISOString().slice(0, 10), lengte = k => { const z = zon(k); return z ? (z[1] - z[0]) / 6e4 : null; };
    const rb = V.slice(0, 12).find(u => { const h = zonOp(u.t + U / 2).h; return h > 3 && h < 42 && u.mm >= .1 && u.kans >= 30 && u.wolk < 88; }); if (rb) zet('boog', 90, 'bui', `Kans op een regenboog rond ${hu(rb.t)}. Kijk dan naar het ${WRV[streek((azimut(rb.t + U / 2) + 180) % 360)]}.`);
    const st = V.filter(u => zonOp(u.t).h < -9 && u.wolk < 35 && u.mm < .05 && u.w !== 'mist'); if (st.length >= 2) { const o = LUCHT.maan(st[0].t) / LUCHT.MAAND, li = (1 - Math.cos(o * 2 * Math.PI)) / 2; zet('ster', 80, 'maan', `Heldere hemel vanaf ${wanneer(st[0].t).replace(/^om /, '')}${li < .3 ? ', met weinig maanlicht. Ideaal voor sterren.' : '. Goed om sterren te kijken.'}`); }
    const zn = zon(vd) || zon(k2(1)), on = zn && (zn[1] > t ? zn[1] : (zon(k2(1)) || zn)[1]), uo = on && W.uren.find(u => on >= u.t && on < u.t + U); if (uo && on - t < 14 * U && uo.wolk > 20 && uo.wolk < 72 && uo.mm < .1) zet('rood', 70, 'half', `Kans op een mooie lucht bij zonsondergang, om ${hm(on)}.`);
    const ij = W.uren.slice(0, 30).filter(u => { const h = deel(u.t).u; return h >= 5 && h <= 9 && u.temp <= .5; }); if (ij.length) zet('ijs', 75, 'sneeuw', `Reken ${deel(ij[0].t).k === vd ? 'vanochtend' : 'morgenochtend'} op ijs krabben: het is dan ${gr(Math.min(...ij.map(u => u.temp)))}.`);
    const sn = W.uren.slice(0, 72).find(u => u.w === 'sneeuw'); if (sn && W.uren[0].w !== 'sneeuw') zet('sn', 88, 'sneeuw', `Sneeuw op komst ${wanneer(sn.t).replace('om ', 'rond ')}.`);
    let g = null; if (W.station && W.station.reeks) { const r = W.station.reeks.reduce((a, b) => (Math.abs(b[0] - t + 24 * U) < Math.abs(a[0] - t + 24 * U) ? b : a)); if (Math.abs(r[0] - t + 24 * U) < 1.6 * U && ok(W.station.temp)) g = W.station.temp - r[1]; } if (g == null) { const i = D.T.findIndex(x => x > t - 25 * U && x <= t - 24 * U), q = Object.values(D.M).map(m => m.temp[i]).filter(ok); if (i >= 0 && q.length) g = uurOp(t).temp - q.reduce((a, b) => a + b, 0) / q.length; }
    if (g != null) { const a = Math.round(Math.abs(g)); zet('gis', 40 + a * 5, g > 0 ? 'zon' : 'wolk', a < 1 ? 'Even warm als gisteren om deze tijd.' : `${a}° ${g > 0 ? 'warmer' : 'kouder'} dan gisteren om deze tijd.`); }
    const la = lengte(vd), lb = lengte(k2(-7)); if (la && lb) { const d = Math.round(la - lb); zet('licht', 42 + Math.min(20, Math.abs(d)), 'zon', Math.abs(d) < 1 ? 'De dagen veranderen nu bijna niet van lengte.' : `${Math.abs(d)} ${Math.abs(d) === 1 ? 'minuut' : 'minuten'} ${d > 0 ? 'langer' : 'korter'} licht dan een week geleden.`); }
    const o = LUCHT.maan(t), tv = (LUCHT.MAAND * 1.5 - o) % LUCHT.MAAND, tn = LUCHT.MAAND - o, pr = Math.round((1 - Math.cos(o / LUCHT.MAAND * 2 * Math.PI)) * 50); zet('maan', tv < 1 || tv > 28.9 ? 78 : 44, 'maan', tv < 1 || tv > 28.9 ? 'Het is volle maan.' : tn < 1 || o < 1 ? 'Nieuwe maan: de donkerste nachten van de maand.' : `De maan is voor ${pr}% verlicht. ${tv < tn ? `Volle maan over ongeveer ${Math.round(tv)} ${Math.round(tv) === 1 ? 'dag' : 'dagen'}` : `Nieuwe maan over ongeveer ${Math.round(tn)} ${Math.round(tn) === 1 ? 'dag' : 'dagen'}`}.`);
    const DG = W.dagen.filter(d => d.vol && d.k > vd).slice(0, 6), wm = DG.length && DG.reduce((a, b) => (b.hi > a.hi ? b : a)), kd = DG.length && DG.reduce((a, b) => (b.lo < a.lo ? b : a)), rs = DG.filter(d => d.mm < .5); if (wm && wm.hi - Math.min(...DG.map(d => d.hi)) >= 3) zet('warm', 50, 'zon', `${dagNaam(wm.k, 1)[0].toUpperCase() + dagNaam(wm.k, 1).slice(1)} wordt de zachtste dag van de komende week: ${gr(wm.hi)}.`); if (kd && kd.lo < 0) zet('kou', 52, 'sneeuw', `De koudste nacht van de week komt ${dagNaam(kd.k, 1).toLowerCase()}: ${gr(kd.lo)}.`);
    if (DG.length > 3) zet('droog', rs.length < 2 ? 56 : 38, rs.length ? 'half' : 'regen', rs.length === DG.length ? 'De komende dagen blijft het droog.' : rs.length ? `Van de komende ${DG.length} dagen ${rs.length === 1 ? `blijft enkel ${dagNaam(rs[0].k, 1).toLowerCase()} droog` : `blijven er ${rs.length} droog`}.` : `De komende ${DG.length} dagen valt er elke dag iets.`);
    const was = V.slice(0, 14).filter(u => u.dag && u.mm < .05 && u.kans < 25 && u.vocht < 75 && u.wind > 8 && u.wind < 40 && u.temp > 8); if (was.length >= 4) zet('was', 48, 'zon', `Goed weer om de was buiten te hangen vanaf ${hu(was[0].t)}.`);
    const dob = id => { let h = 7; for (const c of vd + id) h = (h * 31 + c.charCodeAt(0)) % 9973; return h % 26; };
    return L.sort((a, b) => b.s + dob(b.id) - a.s - dob(a.id)).slice(0, 3);
  }
  /* ---- jouw gok: hoe warm wordt het morgen? De dag nadien zie je wie er het dichtst bij zat ---- */
  const zelfdePlek = g => g && Math.abs(g.lat - plek.lat) < .15 && Math.abs(g.lon - plek.lon) < .15;
  function echtMax(k) { let hi = -99, n = 0; D.T.forEach((t, i) => { if (deel(t).k !== k || t > nu()) return; const s = W.station && W.station.reeks && W.station.reeks.find(r => r[0] === t), q = Object.values(D.M).map(m => m.temp[i]).filter(ok), v = s ? s[1] : q.length ? q.reduce((a, b) => a + b, 0) / q.length : null; if (v != null) { hi = Math.max(hi, v); n++; } }); return n >= 18 ? Math.round(hi) : null; }
  function gok() {
    const e = $('#gok'); if (!e) return; const vd = deel(nu()).k, mg = W.dagen.find(d => d.k > vd); let L = ls.get('weer-gok', []), st = ls.get('weer-stand', { jij: 0, wij: 0 }), uitslag = '';
    L = L.filter(g => { if (g.k >= vd) return true; if (!zelfdePlek(g)) return (Date.parse(vd) - Date.parse(g.k)) / 864e5 < 2; if (g.echt == null) { const x = echtMax(g.k); if (x == null) return false; g.echt = x; const a = Math.abs(g.jij - x), b = Math.abs(g.wij - x); if (a < b) st.jij++; else if (b < a) st.wij++; } return (Date.parse(vd) - Date.parse(g.k)) / 864e5 < 2; }); ls.set('weer-gok', L); ls.set('weer-stand', st);
    const af = L.find(g => g.echt != null && zelfdePlek(g)); if (af) { const a = Math.abs(af.jij - af.echt), b = Math.abs(af.wij - af.echt); uitslag = `<p class="uit">Gisteren werd het ${gr(af.echt)}. Jij gokte ${gr(af.jij)}, de app zei ${gr(af.wij)}: ${a < b ? '<b>jij wint</b>' : a > b ? 'de app wint' : 'gelijk'}. Stand: jij ${st.jij}, de app ${st.wij}.</p>`; }
    if (!mg) { e.innerHTML = uitslag; return; } const nuG = L.find(g => g.k === mg.k && zelfdePlek(g));
    if (nuG) { e.innerHTML = `${uitslag}<p class="gk">Jouw gok voor morgen: <b>${gr(nuG.jij)}</b>. De app zegt ${gr(nuG.wij)}. Morgen wordt er gemeten, overmorgen zie je wie wint.</p>`; return; }
    let v = Math.round(uurOp(nu()).temp); e.innerHTML = `${uitslag}<div class="gk"><span id="gl">Hoe warm wordt het morgen?</span><div class="tel" role="group" aria-labelledby="gl"><button class="k-knop rond" data-d="-1" aria-label="Een graad minder">−</button><output>${gr(v)}</output><button class="k-knop rond" data-d="1" aria-label="Een graad meer">+</button></div><button class="k-knop" id="gz">Gok vastleggen</button></div>`;
    $$('[data-d]', e).forEach(b => { b.onclick = () => { v = klem(v + +b.dataset.d, -30, 50); $('output', e).textContent = gr(v); }; }); $('#gz').onclick = () => { ls.set('weer-gok', [...L.filter(g => !(g.k === mg.k && zelfdePlek(g))), { k: mg.k, lat: plek.lat, lon: plek.lon, jij: v, wij: Math.round(mg.hi) }]); gok(); };
  }

  /* ---- de komende 48 uur: draai aan het wiel of sleep over het landschap, en de dag loopt voorbij ---- */
  const STAP = 18e5, NS = 96;
  function regenOp(t) { const r = W.regen && W.regen.filter(x => x.t >= t && x.t < t + 9e5 && ok(x.mm)); if (r && r.length) return { mm: r.reduce((s, x) => s + x.mm, 0) / r.length, kans: Math.max(...r.map(x => x.kans)) * 100 }; const u = W.uren.find(x => t >= x.t && t < x.t + U); return u || { mm: 0, kans: 0 }; }
  const uurOp = t => { const i = W.uren.findIndex(u => t < u.t + U); if (i < 0) return W.uren[W.uren.length - 1]; const a = W.uren[i], b = W.uren[i + 1] || a, f = klem((t - a.t) / U, 0, 1); return { ...a, temp: a.temp + (b.temp - a.temp) * f, voelt: ok(a.voelt) && ok(b.voelt) ? a.voelt + (b.voelt - a.voelt) * f : a.voelt }; };
  const t0 = () => Math.floor(nu() / STAP) * STAP;
  /* het tijdwiel: een trommel die je van opzij ziet. Het merkje in het midden staat stil, de uren draaien eronder door en lopen uit.
     Hoe hoger het streepje, hoe harder het regent. op(pos, gebruiker) = bij elke beweging */
  function wiel(el, op) {
    const c = $('canvas', el), x = c.getContext('2d'), n = R.dataset.theme === 'antraciet', cs = getComputedStyle(R), kl = k => cs.getPropertyValue(k).trim(), INK = kl('--ink'), MUT = kl('--mut'), ACC = kl('--accent-vlak'), HA = .062, b0 = t0();
    const T = Array.from({ length: NS }, (_, i) => { const t = b0 + i * STAP, r = regenOp(t), q = regenOp(t + 9e5), mm = (r.mm + q.mm) / 2, d = deel(t); return { h: mm >= .06 ? klem(6 + Math.sqrt(mm) * 13, 8, 30) : 0, k: RADAR.kleur(Math.max(.4, mm), n), a: klem(.5 + Math.max(r.kans, q.kans) / 180, .5, 1), l: i === 0 ? 'nu' : i < 4 || d.m || d.u % 3 ? '' : d.u ? d.u + 'u' : WD[dow(d.k)], dag: !d.u }; });
    let B = 0, H = 0, RA = 1, pos = 0, v = 0, raf = 0, doel = null, vorig = 0, laatst = 0, sleep = false;
    const teken = () => {
      if (!B) return; const d = Math.min(2, devicePixelRatio || 1); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, B, H); x.textAlign = 'center'; x.lineCap = 'round';
      const max = 1.42, van = Math.ceil(pos - max / HA), tot = Math.floor(pos + max / HA);
      for (let i = van; i <= tot; i++) { const h = (i - pos) * HA, cX = Math.cos(h), px = B / 2 + Math.sin(h) * RA, q = T[i]; x.globalAlpha = klem(cX * 1.25 - .15, 0, 1) * (q ? 1 : .35);
        // de ribbels van de trommel, en daarop de regen
        x.strokeStyle = MUT; x.lineWidth = Math.max(.6, 1.3 * cX); const ga = x.globalAlpha; x.globalAlpha = ga * .45; x.beginPath(); x.moveTo(px, H - 12); x.lineTo(px, H - 12 - (i % 2 ? 4 : 8)); x.stroke(); x.globalAlpha = ga;
        if (q && q.h) { x.globalAlpha = ga * q.a; x.strokeStyle = q.k; x.lineWidth = Math.max(1, 5.5 * cX); x.beginPath(); x.moveTo(px, H - 14); x.lineTo(px, H - 11 - q.h); x.stroke(); x.globalAlpha = ga; }
        if (q && q.l && cX > .3) { x.save(); x.translate(px, 21); x.scale(Math.max(.35, cX), 1); const mid = Math.abs(i - pos) < 1; x.font = `${mid || q.dag ? 600 : 500} 13px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`; x.fillStyle = mid || q.dag ? INK : MUT; x.fillText(q.l, 0, 0); x.restore(); } }
      x.globalAlpha = 1; x.strokeStyle = ACC; x.lineWidth = 3; x.beginPath(); x.moveTo(B / 2, 30); x.lineTo(B / 2, H - 9); x.stroke();
    };
    const meld = () => { const i = Math.round(klem(pos, 0, NS - 1)); if (i !== vorig) { if (sleep && i % 2 === 0 && navigator.vibrate) try { navigator.vibrate(4); } catch {} vorig = i; } op(klem(pos, 0, NS - 1)); teken(); };
    const stap = nu => { raf = 0; if (!el.isConnected) return; const dt = Math.min(.04, (nu - laatst) / 1000 || .016); laatst = nu;
      if (doel != null) { const a = doel - pos; pos += a * Math.min(1, dt * 9); if (Math.abs(a) < .01) { pos = doel; doel = null; } }
      else { pos += v * dt; v *= Math.exp(-dt * 2.6); if (pos < 0 || pos > NS - 1) { doel = klem(pos, 0, NS - 1); v = 0; } else if (Math.abs(v) < 2.2) { doel = Math.round(pos); v = 0; } }
      meld(); if (doel != null || v) gaan(); };
    const gaan = () => { if (!raf) { laatst = performance.now(); raf = requestAnimationFrame(stap); } };
    const maat = () => { B = el.clientWidth; H = el.clientHeight; if (!B) return; const d = Math.min(2, devicePixelRatio || 1); c.width = B * d; c.height = H * d; RA = B / 2 / Math.sin(1.42); teken(); }, ro = new ResizeObserver(maat); ro.observe(el); maat();
    const W1 = { get pos() { return pos; }, naar(p) { v = 0; doel = klem(p, 0, NS - 1); if (stilte()) { pos = doel; doel = null; meld(); } else gaan(); }, zet(p) { v = 0; doel = null; pos = p; meld(); },
      // vastnemen: het wiel volgt je vinger een op een; loslaten geeft de vaart mee
      pak(e) { v = 0; doel = null; sleep = true; let px = e.clientX, tt = e.timeStamp, s = 0; return { ga(q) { const dx = q.clientX - px, dt = Math.max(4, q.timeStamp - tt); px = q.clientX; tt = q.timeStamp; const dp = -dx / (RA * HA), buiten = pos + dp < 0 || pos + dp > NS - 1; pos += buiten ? dp * .25 : dp; s = s * .6 + dp / dt * 1000 * .4; meld(); }, los(q) { v = stilte() || q.timeStamp - tt > 70 ? 0 : klem(s, -90, 90); gaan(); setTimeout(() => { sleep = false; }, 1500); } }; } };
    return W1;
  }
  function midden(t) {
    const live = !t, tt = t || nu(), u = uurOp(tt), te = live && W.station && ok(W.station.temp) && nu() - W.station.t < 45 * 6e4 ? W.station.temp : u.temp, h = hemelOp(tt), w = h.mm >= .1 && !['regen', 'stort', 'bui', 'mot', 'sneeuw', 'onweer'].includes(h.w) ? 'mot' : h.w;
    return `<span class="wk">${live ? 'nu' : (deel(tt).k !== deel(nu()).k ? 'morgen ' : '') + hm(tt)}</span><span class="gr">${gr(te)}</span><span class="lu">${LUN[w]}${ok(u.voelt) && Math.abs(u.voelt - te) >= 2 ? `, voelt als ${gr(u.voelt)}` : ''}</span>`;
  }

  /* ---- grafiek van de komende 48 uur ---- */
  function lijn(L) {
    const X = 30, H = 196, n = L.length, b = n * X, lo = Math.min(...L.map(u => u.lo)) - .5, hi = Math.max(...L.map(u => u.hi)) + .5, y = v => 46 + (1 - (v - lo) / Math.max(4, hi - lo)) * 78, x = i => i * X + X / 2, donker = R.dataset.theme === 'antraciet';
    const glad = A => A.map(([px, py], i) => { if (!i) return `M${px} ${py.toFixed(1)}`; const [qx, qy] = A[i - 1], m = (px + qx) / 2; return `C${m} ${qy.toFixed(1)} ${m} ${py.toFixed(1)} ${px} ${py.toFixed(1)}`; }).join('');
    const band = glad(L.map((u, i) => [x(i), y(u.hi)])) + 'L' + glad(L.map((u, i) => [x(i), y(u.lo)]).reverse()).slice(1) + 'Z'; let s = '', nacht = null;
    L.forEach((u, i) => { if (!u.dag && nacht == null) nacht = i; if ((u.dag || i === n - 1) && nacht != null) { s += `<rect class="na" x="${nacht * X}" y="0" width="${(i - nacht + (u.dag ? 0 : 1)) * X}" height="${H}"/>`; nacht = null; } });
    L.forEach((u, i) => { const d = deel(u.t); if (u.mm >= .05) { const h = klem(Math.sqrt(u.mm) * 19, 3, 46); s += `<rect x="${i * X + 6}" y="${H - 22 - h}" width="${X - 12}" height="${h}" rx="4" style="fill:${RADAR.kleur(Math.max(.4, u.mm), donker)};opacity:${klem(.4 + u.kans / 150, .45, 1)}"/>`; }
      if (d.u % 3 === 0) s += `<text x="${x(i)}" y="${H - 5}"${d.u === 0 ? ' class="dg"' : ''}>${d.u === 0 ? WD[dow(d.k)] : d.u + 'u'}</text><svg x="${x(i) - 10}" y="3" width="20" height="20" viewBox="0 0 24 24" class="ki">${IC[u.w]}</svg><text class="te" x="${x(i)}" y="${y(u.temp) - 9}">${gr(u.temp)}</text>`; });
    return `<svg class="lijn" width="${b}" height="${H}" viewBox="0 0 ${b} ${H}" aria-hidden="true">${s}<path class="band" d="${band}"/><path class="tl" d="${glad(L.map((u, i) => [x(i), y(u.temp)]))}"/>${nu() >= L[0].t && nu() < L[0].t + U ? `<circle class="nu" cx="${x(0) + klem((nu() - L[0].t) / U, 0, 1) * X}" cy="${y(uurOp(nu()).temp)}" r="5"/>` : ''}</svg>`;
  }

  /* ---- buiten: wanneer ga je best? ---- */
  const SPORT = { wandelen: { n: 'Wandelen', d: 1.5, t: 17, wf: .5 }, lopen: { n: 'Lopen', d: 1, t: 10, wf: .7 }, fietsen: { n: 'Fietsen', d: 2, t: 19, wf: 1.5 } }; let sport = ls.get('weer-sport', 'wandelen'); if (!SPORT[sport]) sport = 'wandelen';
  function momenten() {
    const S = SPORT[sport], uit = [], t0 = Math.ceil(nu() / 18e5) * 18e5;
    for (let i = 0; i < 72; i++) { const a = t0 + i * 18e5, e = a + S.d * U, d = deel(a), ed = deel(e); if (d.u < 7 || ed.u >= 22 || ed.k !== d.k) continue; let mm = 0, ka = 0, te = 0, wi = 0, st = 0, licht = 0, n = 0, sx = 0, sy = 0; for (let t = a; t < e; t += 9e5) { const r = regenOp(t), u = uurOp(t); mm += r.mm / 4; ka = Math.max(ka, r.kans); te += ok(u.voelt) ? u.voelt : u.temp; wi += u.wind; st = Math.max(st, u.stoot); licht += u.dag ? 1 : 0; sx += Math.sin(u.ri * Math.PI / 180); sy += Math.cos(u.ri * Math.PI / 180); n++; }
      te /= n; wi /= n; licht /= n; const straf = mm * 26 + ka * .32 + Math.abs(te - S.t) * 1.3 + Math.max(0, wi - 12) * S.wf + Math.max(0, st - 45) * .6 * S.wf + (1 - licht) * 30 + i * .12; uit.push({ a, e, mm, ka, te, wi, st, licht, straf, ri: (Math.atan2(sx, sy) * 180 / Math.PI + 360) % 360 }); }
    const B = []; for (const m of uit.sort((a, b) => a.straf - b.straf)) { if (B.every(q => Math.abs(q.a - m.a) >= (S.d + 1) * U)) B.push(m); if (B.length === 3) break; }
    return B.sort((a, b) => a.a - b.a).map(m => ({ ...m, top: m.straf === Math.min(...B.map(q => q.straf)) }));
  }
  const buiten = () => momenten().map(m => { const d = deel(m.a).k; return `<div class="mo${m.top ? ' top' : ''}"><b>${dagNaam(d) === 'Vandaag' ? 'Vandaag' : dagNaam(d)}, ${hm(m.a)} tot ${hm(m.e)}</b><span>${[m.mm >= .1 ? `${mmT(m.mm)} regen` : m.ka >= 35 ? `${m.ka}% kans op regen`.replace(/\d+/, Math.round(m.ka / 5) * 5) : 'droog', `voelt als ${gr(m.te)}`, `${WR[streek(m.ri)]} ${bft(m.wi)} Bft`, m.licht < .5 ? 'in het donker' : ''].filter(Boolean).join(', ')}</span></div>`; }).join('') + (sport === 'fietsen' && W.uren[0] ? `<p class="k-klein tip">Vertrek richting ${WRV[streek(momenten().find(m => m.top)?.ri || 0)]}, dan heb je op de terugweg de wind mee.</p>` : '');

  /* ---- opbouw ---- */
  const zonuren = () => { const u = W.dagen[0].k, a = zon(u); return a; };
  function zon(k) {   // op- en ondergang, zelfde rekening als de rest van de app
    const r = Math.PI / 180, d0 = Date.parse(k + 'T00:00Z'), n = Math.round((d0 - Date.parse(k.slice(0, 4) + '-01-01T00:00Z')) / 864e5) + 1, B = 2 * Math.PI * (n - 81) / 364, eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B), dec = 23.45 * r * Math.sin(B), c = (Math.sin(-.833 * r) - Math.sin(plek.lat * r) * Math.sin(dec)) / (Math.cos(plek.lat * r) * Math.cos(dec)); if (Math.abs(c) > 1) return null;
    const H = Math.acos(c) / r / 15, m = 12 - plek.lon / 15 - eot / 60; return [d0 + (m - H) * U, d0 + (m + H) * U];
  }
  const feit = (n, v, s = '') => `<div><dt>${n}</dt><dd>${v}</dd>${s ? `<span class="k-klein">${s}</span>` : ''}</div>`;
  function feiten() {
    const u = uurOp(nu()), s = W.station || {}, z = zonuren(), wind = ok(s.wind) ? s.wind : u.wind, stoot = ok(s.stoot) ? s.stoot : u.stoot, ri = ok(s.ri) ? s.ri : u.ri, uv = W.dagen[0].uv;
    return feit('Wind', `<svg viewBox="0 0 24 24" class="wp" style="rotate:${Math.round(ri + 180)}deg" aria-hidden="true">${IC.pijl}</svg>${WR[streek(ri)]} ${bft(wind)} Bft`, `${Math.round(wind)} km/u, stoten ${Math.round(stoot)}`) + feit('Vochtigheid', `${Math.round(ok(s.vocht) ? s.vocht : u.vocht || 0)}%`) + (ok(s.druk) || ok(u.druk) ? feit('Luchtdruk', `${Math.round(ok(s.druk) ? s.druk : u.druk)} hPa`, (() => { const v = W.uren[3], d = v && ok(v.druk) && ok(u.druk) ? v.druk - u.druk : 0; return d > 1 ? 'stijgt' : d < -1 ? 'daalt' : 'blijft gelijk'; })()) : '') + feit('Uv-index', String(Math.round(uv)), uv < 3 ? 'niet smeren' : uv < 6 ? 'smeren' : 'smeren, zoek schaduw') + (z ? feit('Zon', `${hm(z[0])}`, `onder om ${hm(z[1])}`) : '');
  }
  function dagRij(d, i, lo, hi) {
    const a = (d.lo - lo) / (hi - lo) * 100, b = (d.hi - lo) / (hi - lo) * 100, z = d.spreiding < 2 ? 'zeker' : d.spreiding < 4.5 ? 'redelijk zeker' : 'onzeker';
    return `<div class="dag"><button aria-expanded="false" data-dag="${i}"><span class="dn">${dagNaam(d.k)}</span>${ic(d.w)}<span class="ka${d.kans >= 30 ? '' : ' laag'}">${d.kans >= 15 ? d.kans + '%' : ''}</span><span class="t1">${gr(d.lo)}</span><span class="bk"><i style="left:${a}%;right:${100 - b}%"></i></span><span class="t2">${gr(d.hi)}</span></button><div class="meer" inert><div><div class="rol" tabindex="0" role="region" aria-label="Temperatuur en regen per uur"></div><p class="k-klein">${d.mm >= .3 ? `Ongeveer ${mmT(d.mm)} regen. ` : 'Geen regen van betekenis. '}Wind tot ${bft(d.wind)} Bft. De temperatuur is ${z}.</p></div></div></div>`;
  }
  function bronnen() {
    const i = D.T.findIndex(t => t > nu()), L = Object.keys(D.M).map(m => { const q = D.M[m], t = q.temp[i]; if (!ok(t)) return ''; let s = 0; for (let j = i; j < i + 24; j++) s += q.mm[j] || 0; const f = W.fout[m]; return `<tr><th scope="row">${BRON.MODEL[m].n}<small>${BRON.MODEL[m].s}</small></th><td>${gr(t)}</td><td>${mmT(s)}</td><td>${f != null ? f.toFixed(1).replace('.', ',') + '°' : '–'}</td></tr>`; }).join('');
    return `<table><thead><tr><th>Model</th><td>over een uur</td><td>regen 24 uur</td><td>fout gisteren</td></tr></thead><tbody>${L}</tbody></table><p class="k-klein">${W.station ? `Nu: gemeten om ${hm(W.station.t)} door het KMI in ${esc(W.station.naam)}, op ${Math.round(W.station.km)} km. ` : ''}${!W.regen ? 'Hier is nu geen radar; de regen komt dus uit de modellen. ' : `Regen tot twee uur vooruit: de radarbeelden van RainViewer (het KMI geeft de zijne niet vrij), verder geschoven in de richting waarin de buien trekken. `}Daarna een gewogen gemiddelde van de modellen; wie het de voorbije dag het best had, telt zwaarder.</p><p class="k-klein">Gegevens: ${inBelgie() ? 'KMI (opendata.meteo.be), ' : ''}${D.M.met ? 'MET Norway' : 'Open-Meteo'}, CC BY 4.0, bewerkt. Radar: <a href="https://www.rainviewer.com/" target="_blank" rel="noopener">RainViewer</a>. ${inBelgie() ? 'Alle waarschuwingen staan op <a href="https://www.meteo.be/nl/weer/waarschuwingen" target="_blank" rel="noopener">meteo.be</a>.' : ''}</p>`;
  }
  const kop = () => `<header><button class="k-knop" id="plek" aria-label="Plek kiezen" aria-haspopup="dialog">${ic('plek')}<span>${esc(plek.n || 'Hier')}</span></button><p class="k-klein" id="stand" role="status"></p>${J || window.WEER_DICHT ? `<button class="k-knop rond" id="dicht" aria-label="Weer sluiten">${ic('x')}</button>` : ''}</header>`;
  function bouw() {
    stopSpeel(); K && K.weg(); K = null; lucht && lucht.weg(); lucht = null; const rad = W && W.regen;
    if (!W) { app.innerHTML = `<div class="onder">` + kop() + `<div class="leeg">${bezig ? '<p class="k-klein">Het weer wordt opgehaald</p>' : '<p>Het weer ophalen lukt nu niet.</p><button class="k-knop" id="nog">Opnieuw proberen</button>'}</div></div>`; knoppen(); return; }
    const DG = W.dagen.filter((d, i) => !i || d.vol).slice(0, 8), lo = Math.min(...DG.map(d => d.lo)), hi = Math.max(...DG.map(d => d.hi)), lw = letOp(), off = officieel()[0], wz = weetjes(), T = [rad && ['rad', 'Radar'], ['dgn', 'Dagen'], ['bui', 'Buiten']].filter(Boolean); if (!T.some(q => q[0] === tab)) tab = rad && W.uren.slice(0, 12).some(u => u.mm >= .1 && u.kans >= 40) ? 'rad' : 'dgn';
    app.innerHTML = `<section class="held" id="held"><canvas id="lucht" aria-hidden="true"></canvas>${kop()}<div class="mid" id="mid">${midden()}</div><h1 id="zin">${zin()}</h1></section>
<div class="onder"><div class="wielvak"><div class="wiel" id="klok" tabindex="0" role="slider" aria-label="De komende 48 uur" aria-valuemin="0" aria-valuemax="${NS - 1}" aria-valuenow="0"><canvas></canvas></div><button class="terug" id="terug" inert>Terug naar nu</button></div>
${off ? `<a class="let of n${off.niveau}" href="https://www.meteo.be/nl/weer/waarschuwingen" target="_blank" rel="noopener"><b>${esc(off.kop)}</b><span>${esc(off.sub)}</span></a>` : lw ? `<p class="let eigen">${lw}</p>` : ''}
<button class="weetje" id="weetje" aria-label="Volgend weetje">${ic(wz[0].i)}<span aria-live="polite">${wz[0].t}</span></button>
<div class="k-seg" id="tabs">${T.map(([k, n]) => `<button data-t="${k}" aria-pressed="${k === tab}">${n}</button>`).join('')}</div>
<section class="rad" data-p="rad"><div class="kaart" id="kaart" role="img" aria-label="Kaart met de buien"><canvas></canvas><span class="ktijd" id="ktijd"></span><button class="k-knop" id="zoom" aria-pressed="false">${RADAR.inBE(plek.lat, plek.lon) ? 'Heel België' : 'Ruimer'}</button></div><div class="sp"><button class="k-knop rond" id="speel" aria-label="Afspelen">${ic('speel')}</button><div class="spoor"><input type="range" id="tijd" min="-60" max="120" step="5" value="0" aria-label="Tijd op de radar"></div></div></section>
<section class="dgn" data-p="dgn">${DG.map((d, i) => dagRij(d, i, lo, hi)).join('')}<div id="gok"></div></section>
<section class="bui" data-p="bui"><div class="k-seg klein" id="sport">${Object.keys(SPORT).map(s => `<button data-s="${s}" aria-pressed="${s === sport}">${SPORT[s].n}</button>`).join('')}</div><div id="mom">${buiten()}</div></section>
<section class="brn"><button class="uitk" id="brk" aria-expanded="false"><span>Cijfers en bronnen</span>${ic('open')}</button><div class="meer" inert><div><dl>${feiten()}</dl>${bronnen()}</div></div></section></div>`;
    let wi = 0; $('#weetje').onclick = e => { const w = wz[wi = (wi + 1) % wz.length], b = e.currentTarget; b.innerHTML = `${ic(w.i)}<span aria-live="polite">${w.t}</span>`; if (!stilte()) b.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' }); };
    knoppen(); stand(); gok(); paneel();
  }
  const stilte = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function paneel() { $$('[data-p]').forEach(p => { p.hidden = p.dataset.p !== tab; }); if (tab === 'rad') { if (!K) radar(); } else stopSpeel(); if (tab === 'bui' && !$('#sport').dataset.klaar) { $('#sport').dataset.klaar = 1; OS.segment($('#sport'), () => { sport = $('#sport [aria-pressed=true]').dataset.s; ls.set('weer-sport', sport); $('#mom').innerHTML = buiten(); }); } }
  const stand = () => { const e = $('#stand'); if (!e) return; const oud = W && nu() - D.op > 45 * 6e4; e.textContent = bezig && W ? 'bijwerken' : D && (oud || D.fouten.length) ? (oud ? 'van ' + hm(D.op) : D.fouten[0]) : ''; };
  function radar() {
    K = RADAR.kaart($('#kaart'), plek, plaatsen); const inp = $('#tijd'), t0 = Math.floor(nu() / 3e5) * 3e5, toon = v => (+v === 0 ? 'nu' : hm(t0 + v * 6e4));
    const s = kaartSl = OS.schuif(inp, { toon }), zet = () => { const v = +inp.value, t = t0 + v * 6e4; K.op(t); $('#ktijd').textContent = t > RADAR.beelden[RADAR.beelden.length - 1].t + 3e5 ? 'verwachting' : 'gemeten'; };
    inp.addEventListener('input', () => { stopSpeel(); zet(); }); zet();
    $('#zoom').onclick = e => { const b = e.currentTarget, a = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', a); b.textContent = a ? 'Dichtbij' : RADAR.inBE(plek.lat, plek.lon) ? 'Heel België' : 'Ruimer'; K.naar(a ? 'land' : 'dicht'); };
    $('#speel').onclick = () => { if (speelt) { stopSpeel(); return; } $('#speel').innerHTML = ic('stop'); $('#speel').setAttribute('aria-label', 'Stoppen'); let v = +inp.value >= 120 ? -60 : +inp.value; speelt = setInterval(() => { if (document.hidden) return; v += 5; if (v > 120) { v = 0; s.zet(0); zet(); stopSpeel(); return; } s.zet(v); zet(); }, 190); };
  }
  function stopSpeel() { if (!speelt) return; clearInterval(speelt); speelt = 0; const b = $('#speel'); if (b) { b.innerHTML = ic('speel'); b.setAttribute('aria-label', 'Afspelen'); } }
  const vouw = (b, m) => { const a = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', a); m.classList.toggle('open', a); m.inert = !a; };
  function knoppen() {
    const d = $('#dicht'); if (d) d.onclick = () => (J ? J.dicht() : window.WEER_DICHT()); $('#plek').onclick = kiesPlek; const n = $('#nog'); if (n) n.onclick = () => laad(true); if (!W) return;
    $('#brk').onclick = e => vouw(e.currentTarget, e.currentTarget.nextElementSibling);
    $$('[data-dag]').forEach(b => { b.onclick = () => { const m = b.nextElementSibling, r = $('.rol', m); if (!r.firstChild) r.innerHTML = lijn(W.dagen.filter((d, i) => !i || d.vol)[+b.dataset.dag].uren); $$('[data-dag][aria-expanded=true]').forEach(q => { if (q !== b) vouw(q, q.nextElementSibling); }); vouw(b, m); }; });
    OS.segment($('#tabs'), () => { tab = $('#tabs [aria-pressed=true]').dataset.t; paneel(); });
    // draai aan het wiel of sleep over het landschap; het blijft staan waar je het laat. Een tik op de lucht geeft een windstoot
    const k = $('#klok'), held = $('#held'), tb = $('#terug'); let st = 0; lucht = LUCHT.maak($('#lucht'), plek); lucht.zet(hemelOp(nu()));
    const w = wiel(k, p => { const i = Math.round(p), t = p > .5 ? t0() + p * STAP : 0; lucht.zet(hemelOp(t || nu())); if (i === st) return; st = i; $('#mid').innerHTML = midden(i ? t0() + i * STAP : 0); held.classList.toggle('straks', !!i); tb.classList.toggle('aan', !!i && !tour); tb.inert = !i; k.setAttribute('aria-valuenow', i); k.setAttribute('aria-valuetext', $('#mid').innerText.replace(/\n+/g, ', ')); });
    const stop = () => { if (!tour) return; tour = 0; tb.classList.toggle('aan', !!st); };
    tb.onclick = () => { stop(); w.naar(0); k.focus({ preventScroll: true }); };
    const pak = (el, tik) => { el.onpointerdown = e => { if (e.button || e.target.closest('button')) return; stop(); const x0 = e.clientX; let h = el === k ? w.pak(e) : null; if (h) el.setPointerCapture(e.pointerId); let ver = 0; el.onpointermove = q => { if (!ver && Math.abs(q.clientX - x0) < 6) return; if (!ver) { ver = 1; if (!h) { h = w.pak(q); el.setPointerCapture(e.pointerId); } } h.ga(q); }; el.onpointerup = el.onpointercancel = q => { el.onpointermove = el.onpointerup = el.onpointercancel = null; if (ver) h.los(q); else if (q.type === 'pointerup') tik(q); else if (h) h.los(q); }; }; };
    pak(k, q => { const b = k.getBoundingClientRect(), R2 = b.width / 2 / Math.sin(1.42); w.naar(Math.round(w.pos + Math.asin(klem((q.clientX - b.left - b.width / 2) / R2, -1, 1)) / .062)); }); pak(held, () => lucht.blaas());
    k.addEventListener('wheel', e => { const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX; if (Math.abs(dx) < Math.abs(e.deltaY) && !e.shiftKey) return; e.preventDefault(); stop(); w.zet(klem(w.pos + dx / 14, 0, NS - 1)); clearTimeout(k.rust); k.rust = setTimeout(() => w.naar(Math.round(w.pos)), 160); }, { passive: false });
    k.onkeydown = e => { const q = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 6, PageDown: -6 }[e.key]; if (q) { e.preventDefault(); stop(); w.naar(st + q); } else if (e.key === 'Home' || (e.key === 'Escape' && st)) { e.stopPropagation(); e.preventDefault(); stop(); w.naar(0); } };
    // de eerste keer op een dag draait het wiel een etmaal vooruit en terug, tot je iets aanraakt
    const vd = deel(nu()).k; if (!bezig && !stilte() && ls.get('weer-getoond', '') !== vd) { ls.set('weer-getoond', vd); const b = performance.now() + 900, stap = n => { if (!k.isConnected || weg || tour !== stap) return; const f = (n - b) / 5200; if (f >= 1) { w.naar(0); setTimeout(() => { if (tour === stap) tour = 0; }, 900); return; } if (f > 0) w.zet((1 - Math.cos(f * Math.PI)) / 2 * 48); requestAnimationFrame(stap); }; tour = stap; requestAnimationFrame(stap); } else tour = 0;
  }

  /* ---- een andere plek kiezen ---- */
  function kiesPlek() {
    const d = document.createElement('dialog'); d.className = 'k kp'; d.setAttribute('aria-label', 'Plek kiezen'); const eigen = () => window.WEER_PLEKKEN || ls.get('weer-plekken', []); const h = hier();
    d.innerHTML = `<div class="sk"><h2>Plek</h2><button class="k-knop stil rond" id="kx" aria-label="Sluiten">${ic('x')}</button></div><label class="k-veld zoek">${ic('zoek')}<input type="search" id="kq" placeholder="Zoek een plaats" aria-label="Zoek een plaats" autocomplete="off"></label><div id="kl"></div>`; document.body.append(d);
    let L = null, uit = []; const zelfde = (a, b) => km(a, b) < .5, dicht = () => { if (J) J.nest(false); d.close(); d.remove(); }, kies = p => { plek = p; if (p.hier || zelfde(p, h)) { plek = p.hier ? p : h; ls.set('weer-plek', null); } else { ls.set('weer-plek', p); } dicht(); W = D = null; laad(true); };
    const rij = (p, i, w) => `<div class="pr"><button data-i="${i}"${zelfde(p, plek) ? ' aria-current="true"' : ''}><b>${esc(p.n || 'Hier')}</b><span class="k-klein">${w}</span></button>${p.eigen ? `<button class="k-knop stil rond" data-w="${i}" aria-label="${esc(p.n)} uit de lijst halen">${ic('weg')}</button>` : ''}</div>`;
    const land = c => { try { return new Intl.DisplayNames('nl', { type: 'region' }).of(c); } catch { return c; } };
    const toon = () => { const q = norm($('#kq', d).value); if (!q) { uit = [h, ...eigen().map(p => ({ ...p, eigen: 1 }))]; $('#kl', d).innerHTML = uit.map((p, i) => rij(p, i, i ? p.l || '' : h.hier ? 'waar je bent' : 'standaard')).join('') + (J && J.hier ? `<button class="k-knop" id="kh">${ic('plek')}<span>Zoek waar ik ben</span></button>` : ''); const b = $('#kh', d); if (b) b.onclick = async () => { b.disabled = true; $('span', b).textContent = 'Even zoeken'; try { await J.hier(); kies(hier()); } catch { b.disabled = false; $('span', b).textContent = 'Lukt niet. Sta je locatie toe?'; } }; return; }
      if (!L) { $('#kl', d).innerHTML = '<p class="k-klein">De lijst wordt geladen</p>'; return; } uit = L.filter(p => p.k.startsWith(q) || (p.k2 && p.k2.startsWith(q))).sort((a, b) => (b.c === 'BE') * 6 + b.g - (a.c === 'BE') * 6 - a.g).slice(0, 7).map(p => ({ n: p.n, lat: +p.lat.toFixed(2), lon: +p.lon.toFixed(2), l: land(p.c) })); $('#kl', d).innerHTML = uit.length ? uit.map((p, i) => rij(p, i, esc(p.l))).join('') : '<p class="k-klein">Niets gevonden</p>'; };
    $('#kq', d).oninput = toon; $('#kx', d).onclick = dicht; d.oncancel = e => { e.preventDefault(); dicht(); }; d.onclick = e => { if (e.target === d) { dicht(); return; } const b = e.target.closest('[data-i]'), w = e.target.closest('[data-w]'); if (w) { const p = uit[+w.dataset.w]; ls.set('weer-plekken', eigen().filter(x => !zelfde(x, p))); toon(); } else if (b) { const p = uit[+b.dataset.i]; if (!p.hier && !zelfde(p, h)) ls.set('weer-plekken', [{ n: p.n, lat: p.lat, lon: p.lon, l: p.l }, ...eigen().filter(x => !zelfde(x, p))].slice(0, 8)); kies({ n: p.n, lat: p.lat, lon: p.lon, hier: p.hier }); } };
    window.weerTerug = dicht; if (J) J.nest(true); toon(); if (window.WEER_PLEKKEN) $('.zoek', d).hidden = true; d.showModal(); plaatsen().then(x => { L = x; if (d.isConnected) toon(); }, () => { L = []; }); if (matchMedia('(hover:hover)').matches) $('#kq', d).focus();
  }

  /* ---- laden ---- */
  function reken() {
    const t = nu(); TZ = D.tz || TZ; FM = null; memo.clear(); RADAR.beelden = D.beelden || []; RADAR.meet();
    const regen = RADAR.beelden.length && t - RADAR.beelden[RADAR.beelden.length - 1].t < 35 * 6e4 ? RADAR.punt(plek.lat, plek.lon, t) : null, m = BRON.meng({ ...D, regen }, t); if (!m.uren.length) throw new Error('leeg');
    // wat er al ligt: sneeuw van de voorbije dag, en dan uur na uur erbij of eraf
    let dek = 0; D.T.forEach((x, i) => { if (x > t) return; let s = 0, n = 0, c = 0; for (const q of Object.values(D.M)) if (ok(q.mm[i]) && ok(q.temp[i])) { n++; c += q.temp[i]; if (q.code[i] >= 71 && q.code[i] <= 86 && !(q.code[i] >= 78 && q.code[i] <= 84)) s += q.mm[i]; } if (n) dek = Math.max(0, dek + s / n - Math.max(0, c / n - .5) * .5); }); for (const u of m.uren) { u.ligt = dek / 4; dek = Math.max(0, dek + (u.w === 'sneeuw' ? u.mm : 0) - Math.max(0, u.temp - .5) * .5); }
    W = { ...m, regen: regen && regen.some(r => ok(r.mm)) ? regen : null, station: D.station, dagen: BRON.dagen(m.uren, x => deel(x).k, D.M, D.T) };
  }
  async function laad(vers) {
    if (bezig && !vers) return; const nr = bezig = ++tik0, p = plek; if (!W) bouw(); else stand();
    try { const neem = d => { if (weg || nr !== tik0 || !d) return; D = d; reken(); bouw(); }; const d = await BRON.haal(p, nu(), J, neem); if (weg || nr !== tik0) return; bezig = 0; neem(d); } catch (e) { console.warn('weer', e); if (weg || nr !== tik0) return; bezig = 0; if (!W) bouw(); else { if (D && !D.fouten.length) D.fouten = ['geen internet']; stand(); } }
    app.removeAttribute('aria-busy'); naamHier();
  }
  function thema() { if (!J) return; const o = parent.document.documentElement, c = parent.getComputedStyle(o), was = R.dataset.theme; R.dataset.theme = o.hasAttribute('data-nacht') ? 'antraciet' : 'creme'; for (const v of ['--paper', '--put']) R.style.setProperty(v, c.getPropertyValue(v)); R.style.setProperty('--vb', c.getPropertyValue('--safe-top') || '0px'); R.style.setProperty('--vo', c.getPropertyValue('--safe-bot') || '0px'); if (W && was !== R.dataset.theme) bouw(); else if (K) K.ververs(); }
  if (J) { thema(); const mo = new MutationObserver(thema); mo.observe(parent.document.documentElement, { attributes: true, attributeFilter: ['data-nacht', 'style'] }); window.weerSluit = () => { weg = true; lucht && lucht.weg(); mo.disconnect(); stopSpeel(); clearInterval(klokT); }; }
  window.weerThema = n => { R.dataset.theme = n; if (W) bouw(); };
  const klokT = setInterval(() => { if (!document.hidden && !speelt && !$('dialog[open]')) laad(); }, 5 * 6e4);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && D && Date.now() - D.op > 5 * 6e4) laad(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && J && !e.defaultPrevented && !$('dialog[open]')) J.dicht(); });
  laad();
})();
