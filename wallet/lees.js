/* Wallet: tickets lezen. Alles gebeurt op je toestel.
   - codes (QR, Aztec, PDF417, Data Matrix, streepjescodes) met lib/zxing (zxing-cpp, Apache 2.0; zxing-wasm, MIT)
   - naam, datum, uur, zaal en plaats uit de tekst van een pdf: een voorstel, jij kijkt het na
   - Apple Wallet-bestanden (.pkpass): een zip met pass.json
   Een code wordt bewaard als raster en niet als foto: { f: soort, v: tekst, w, h, b: de vakjes als bits in base64 }. Zo staat ze altijd scherp en is de lezer niet nodig om ze te tonen. */
window.LEES = (() => {
  const STREEP = /^(Code|EAN|UPC|ITF|Codabar|DataBar)/, SOORTEN = ['QRCode', 'Aztec', 'PDF417', 'DataMatrix', 'Code128', 'Code39', 'Code93', 'EAN13', 'EAN8', 'UPCA', 'UPCE', 'ITF', 'Codabar', 'MicroQRCode', 'RMQRCode'];
  const MND = { jan: 1, feb: 2, fev: 2, maa: 3, mrt: 3, mar: 3, apr: 4, avr: 4, mei: 5, may: 5, mai: 5, jun: 6, jul: 7, aug: 8, aou: 8, sep: 9, okt: 10, oct: 10, nov: 11, dec: 12 }, mnd = t => { const k = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); return k.startsWith('juin') ? 6 : k.startsWith('juil') ? 7 : MND[k.slice(0, 3)]; };
  const tw = n => String(n).padStart(2, '0');

  /* ---------- codes ---------- */
  let klaar = null;
  function lezer() {
    return klaar || (klaar = new Promise((ok, nee) => {
      const s = document.createElement('script'); s.src = '../lib/zxing-3.1.9.js'; s.onerror = () => { klaar = null; nee(new Error('De lezer laden lukt niet')); };
      s.onload = () => { const Z = window.ZXingWASM; Z.prepareZXingModule({ overrides: { locateFile: () => new URL('../lib/zxing-3.1.9.wasm', document.baseURI).href } }); ok(Z); };
      document.head.append(s);
    }));
  }
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 4096) s += String.fromCharCode(...u.subarray(i, i + 4096)); return btoa(s); };
  const gelijk = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  // van tekst of bytes naar een raster, en meteen terug gelezen: klopt het niet, dan geen raster (en toont de wallet het beeld van het ticket zelf)
  async function maak(f, inhoud) {
    const Z = await lezer(), w = await Z.writeBarcode(inhoud, { format: f }); if (w.error || !w.symbol) throw new Error(w.error || 'code');
    const S = w.symbol, streep = STREEP.test(f), W = S.width, H = streep ? 1 : S.height, bits = new Uint8Array(Math.ceil(W * H / 8));
    for (let i = 0; i < W * H; i++) if (S.data[i] < 128) bits[i >> 3] |= 128 >> (i & 7);
    const c = { f, v: typeof inhoud === 'string' ? inhoud : '', w: W, h: H, b: b64(bits) };
    const [t] = await Z.readBarcodes(beeld(c, 4), { formats: [f], maxNumberOfSymbols: 1 }), wil = typeof inhoud === 'string' ? new TextEncoder().encode(inhoud) : inhoud;
    if (!t || !(gelijk(t.bytes, wil) || typeof inhoud === 'string' && t.text === inhoud)) throw new Error('code niet gelijk');
    return c;
  }
  // het raster als ImageData, met witte rand
  function beeld(c, k = 4) {
    const r = STREEP.test(c.f) ? 12 : 4, hh = STREEP.test(c.f) ? 30 : c.h, W = (c.w + 2 * r) * k, H = (hh + 2 * r) * k, d = new ImageData(W, H), u = Uint8Array.from(atob(c.b), x => x.charCodeAt(0)); d.data.fill(255);
    for (let y = 0; y < hh; y++) for (let x = 0; x < c.w; x++) { const i = (c.h === 1 ? 0 : y) * c.w + x; if (u[i >> 3] & 128 >> (i & 7)) for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) { const o = (((y + r) * k + a) * W + (x + r) * k + b) * 4; d.data[o] = d.data[o + 1] = d.data[o + 2] = 0; } }
    return d;
  }
  // als svg: scherp op elke grootte
  function svg(c) {
    const u = Uint8Array.from(atob(c.b), x => x.charCodeAt(0)); let p = '';
    for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const aan = i => u[i >> 3] & 128 >> (i & 7), i = y * c.w + x; if (!aan(i)) continue; let n = 1; while (x + n < c.w && aan(i + n)) n++; p += `M${x} ${y}h${n}v1h-${n}z`; x += n; }
    return `<svg class="code${c.h === 1 ? ' streep' : ''}" viewBox="0 0 ${c.w} ${c.h}" ${c.h === 1 ? 'preserveAspectRatio="none"' : ''} shape-rendering="crispEdges" role="img" aria-label="Code om te scannen"><path d="${p}"/></svg>`;
  }
  const inhoudVan = r => { const t = r.text; try { if (r.contentType !== 'Binary' && gelijk(new TextEncoder().encode(t), r.bytes)) return t; } catch {} return new Uint8Array(r.bytes); };
  async function codes(bron, snel) {   // bron: ImageData of Blob
    const Z = await lezer(), R = await Z.readBarcodes(bron, snel ? { tryHarder: false, maxNumberOfSymbols: 1 } : { tryHarder: true, maxNumberOfSymbols: 12 }), uit = [], al = new Set();
    for (const r of R) {
      if (!r.isValid || !r.bytes.length) continue; const f = SOORTEN.includes(r.format) ? r.format : null, k = r.format + '|' + b64(new Uint8Array(r.bytes)); if (al.has(k)) continue; al.add(k);
      // een toevallig gevonden kort streepje is geen ticket
      if (STREEP.test(r.format) && r.bytes.length < 6) continue;
      const P = r.position, X = [P.topLeft.x, P.topRight.x, P.bottomLeft.x, P.bottomRight.x], Y = [P.topLeft.y, P.topRight.y, P.bottomLeft.y, P.bottomRight.y];
      let c = null; try { if (f) c = await maak(f, inhoudVan(r)); } catch {}
      uit.push({ c, tekst: r.text, vak: [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)], f: r.format });
    }
    return uit;
  }

  /* ---------- tekst ---------- */
  const geldig = (j, m, d) => { const x = new Date(j, m - 1, d, 12); return j > 1999 && j < 2100 && x.getMonth() === m - 1 && x.getDate() === d ? `${j}-${tw(m)}-${tw(d)}` : ''; };
  const jaar = j => (j.length === 2 ? 2000 + +j : +j);
  // geen jaar op het ticket: de eerstvolgende keer dat die dag komt
  const zonder = (m, d, nu) => { const j = +nu.slice(0, 4), a = geldig(j, m, d); return a && a < nu ? geldig(j + 1, m, d) : a; };
  function datums(t, nu) {
    const uit = [], zet = (i, n, d) => { if (d && !uit.some(x => i < x.i + x.n && x.i < i + n)) uit.push({ i, n, d }); };
    for (const m of t.matchAll(/\b(20\d\d)[-/.](\d{1,2})[-/.](\d{1,2})\b/g)) zet(m.index, m[0].length, geldig(+m[1], +m[2], +m[3]));
    for (const m of t.matchAll(/\b(\d{1,2})[-/.](\d{1,2})[-/.](20\d\d|\d\d)\b/g)) zet(m.index, m[0].length, geldig(jaar(m[3]), +m[2], +m[1]));
    const W = '(jan(?:uari|uary|vier)?|feb(?:ruari|ruary)?|f[eé]v(?:r|rier)?|maart|mrt|mar(?:s|ch)?|apr(?:il)?|avr(?:il)?|mei|may|mai|juin|juil(?:let)?|jun[ei]?|jul[iy]?|aug(?:ustus|ust)?|ao[uû]t|sept?(?:ember|embre)?|okt(?:ober)?|oct(?:ober|obre)?|nov(?:ember|embre)?|d[eé]c(?:ember|embre)?)(?![a-zûé])\\.?';
    for (const m of t.matchAll(new RegExp(`(?<![\\d.:])(\\d{1,2})(?:er|e|th|st|nd|rd)?\\s*(?:of\\s+)?${W}(?:,?\\s*['’]?(20\\d\\d|\\d\\d(?![:.hu\\d])))?(?![a-zûé])`, 'gi'))) zet(m.index, m[0].length, m[3] ? geldig(jaar(m[3]), mnd(m[2]), +m[1]) : zonder(mnd(m[2]), +m[1], nu));
    for (const m of t.matchAll(new RegExp(`(?<![a-zûé])${W}\\s+(\\d{1,2})(?:th|st|nd|rd)?,?\\s+(20\\d\\d)`, 'gi'))) zet(m.index, m[0].length, geldig(+m[3], mnd(m[1]), +m[2]));
    return uit;
  }
  const NIET_DAG = /(besteld|bestel|order|aankoop|aangekocht|gekocht|factu|invoice|betaald|betaling|paid|purchase|achat|commande|geboren|geboorte|birth|né|afgedrukt|printed|uitgegeven|issued|geldig tot|valid until|vervalt|expir)/i, NIET_UUR = /(deuren|doors|portes|opening|check-?in|boarding|gate)/i, KEUZE_UUR = /(aanvang|start|begin|show|vertrek|depart|départ|heure|uur|time|om )/i;
  const uren = t => [...t.matchAll(/(?<![\d.,:/-])([01]?\d|2[0-3])\s?(?:[:u.h]\s?([0-5]\d)(?:\s?(?:uur|u|h))?|[uh])(?![\d.,/-]*\d|[a-tv-z])/gi)].filter(m => !/^\d{1,2}\.\d\d$/.test(m[0].trim()) || +m[1] > 6).map(m => ({ i: m.index, u: tw(m[1]) + ':' + (m[2] || '00') }));
  const SAAI = /^(e-?ticket|tickets?|je ticket|uw ticket|your ticket|toegangs(bewijs|ticket)|inkom|reservat|bevestig|confirmation|order|bestel|factuur|invoice|print|scan|welkom|bedankt|hallo|beste|algemene|voorwaarden|www\.|https?:|datum|date|naam|name|prijs|price|plaats|locatie|pagina|page|boarding pass|instapkaart)\b/i;
  const VELD = { p: /^(locatie|zaal|venue|location|lieu|plaats van het evenement|waar|where|adres|address|theater|cinema|bioscoop|stadion)\s*[:\-]?\s*(.*)$/i };
  const ZIT = [[/\b(?:tribune|vak|blok|block|sector|section|bloc|secteur)\s*[:.]?\s*([a-z]?\d{1,4}[a-z]?|[a-z])\b/i, 'vak'], [/\b(?:rij|row|rang|rangée)\s*[:.]?\s*([a-z]{1,2}|\d{1,3}[a-z]?)\b/i, 'rij'], [/\b(?:stoel|seat|zitplaats|zetel|siège|siege)\s*(?:nr|n°)?\s*[:.]?\s*(\d{1,4}[a-z]?|[a-z]\d{1,3})\b/i, 'stoel'], [/\b(?:rijtuig|wagon|coach|voiture)\s*[:.]?\s*(\d{1,3})\b/i, 'rijtuig']];
  /* regels: [{ t, g }] met g = lettergrootte (0 als onbekend). Geeft enkel terug wat gevonden is */
  function raad(regels, bestand = '', nu = new Date()) {
    const vd = `${nu.getFullYear()}-${tw(nu.getMonth() + 1)}-${tw(nu.getDate())}`, R = regels.map(r => ({ ...r, t: r.t.replace(/\s+/g, ' ').trim() })).filter(r => r.t), uit = {};
    const kand = [];
    R.forEach((r, i) => { for (const x of datums(r.t, vd)) {
      const buurt = (R[i - 1]?.t || '') + ' | ' + r.t; let p = (x.d >= vd ? 50 : 0) + (r.g || 0) / 4 - i / 60; if (NIET_DAG.test(r.t) || NIET_DAG.test(R[i - 1]?.t || '') && r.t.length < 24) p -= 80;
      const zoek = (t, af) => uren(t).map(u => ({ ...u, p: af - (NIET_UUR.test(t.slice(Math.max(0, u.i - 18), u.i)) ? 30 : 0) + (KEUZE_UUR.test(t.slice(Math.max(0, u.i - 18), u.i + 9)) ? 6 : 0) })), zd = r.t.slice(0, x.i) + ' '.repeat(x.n) + r.t.slice(x.i + x.n);
      const U = [...zoek(zd, 20), ...[1, 2, 3].flatMap(n => (R[i + n] ? zoek(R[i + n].t, 14 - n * 3) : [])), ...(R[i - 1] ? zoek(R[i - 1].t, 8) : [])].sort((a, b) => b.p - a.p)[0];
      kand.push({ d: x.d, u: U && U.p > -10 ? U.u : '', p: p + (U ? 12 : 0) });
    } });
    const uitNaam = datums(bestand.replace(/[_]/g, ' '), vd)[0]; if (uitNaam) kand.push({ d: uitNaam.d, u: '', p: 45 });
    kand.sort((a, b) => b.p - a.p); if (kand[0] && kand[0].p > -40) { uit.d = kand[0].d; const u = kand.find(k => k.d === uit.d && k.u); if (u) uit.u = u.u; }
    // de naam: de grootste regel met echte woorden, anders de naam van het bestand
    const goed = r => /[a-zà-ÿ]{3}/i.test(r.t) && r.t.length < 70 && !SAAI.test(r.t) && !datums(r.t, vd).length && !/@|\d{6}|€/.test(r.t), G = R.slice(0, 60).filter(goed).sort((a, b) => (b.g || 0) - (a.g || 0)), mid = R.map(r => r.g || 0).sort((a, b) => a - b)[R.length >> 1] || 0;
    const schoon = bestand.replace(/\.[a-z0-9]+$/i, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (G[0] && G[0].g > mid * 1.25) { uit.n = G[0].t; if (uit.n === uit.n.toUpperCase() && uit.n.length > 5) uit.n = uit.n.toLowerCase().replace(/(^|[\s\-(])([a-zà-ÿ])/g, (_, a, b) => a + b.toUpperCase()); } else if (schoon && !/^(img|image|screenshot|schermafbeelding|scan|ticket|tickets|document|download)[\s\d\-().]*$/i.test(schoon)) uit.n = schoon;
    R.forEach((r, i) => { const m = !uit.p && r.t.match(VELD.p); if (m) { const v = (m[2] || R[i + 1]?.t || '').trim(); if (/[a-zà-ÿ]{2}/i.test(v) && v.length < 60 && !datums(v, vd).length) uit.p = v; } });
    const alles = R.map(r => r.t).join(' | '), z = ZIT.map(([re, l]) => { const m = alles.match(re); return m && l + ' ' + m[1].toUpperCase(); }).filter(Boolean); if (z.length) uit.z = z.join(', ');
    if (/\b(nmbs|sncb|eurostar|thalys|ryanair|brussels airlines|boarding pass|instapkaart|flight|vlucht|flixbus|deutsche bahn|db fernverkehr|ns international|de lijn|stib|mivb)\b/i.test(alles)) uit.s = 'reis';
    return uit;
  }

  /* ---------- Apple Wallet: .pkpass ---------- */
  async function zip(blob) {
    const u = new Uint8Array(await blob.arrayBuffer()), v = new DataView(u.buffer), uit = new Map(); let e = u.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('zip');
    let p = v.getUint32(e + 16, true);
    for (let i = v.getUint16(e + 10, true); i > 0 && v.getUint32(p, true) === 0x02014b50; i--) {
      const hoe = v.getUint16(p + 10, true), n = v.getUint32(p + 20, true), groot = v.getUint32(p + 24, true), a = v.getUint16(p + 28, true), b = v.getUint16(p + 30, true), c = v.getUint16(p + 32, true), o = v.getUint32(p + 42, true), naam = new TextDecoder().decode(u.subarray(p + 46, p + 46 + a));
      uit.set(naam, async () => { if (groot > 2e7) throw new Error('te groot'); const s = o + 30 + v.getUint16(o + 26, true) + v.getUint16(o + 28, true), d = u.subarray(s, s + n); return hoe ? new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()) : d; }); p += 46 + a + b + c;
    }
    return uit;
  }
  const PK = { PKBarcodeFormatQR: 'QRCode', PKBarcodeFormatPDF417: 'PDF417', PKBarcodeFormatAztec: 'Aztec', PKBarcodeFormatCode128: 'Code128' };
  const latin = s => Uint8Array.from(s, c => c.charCodeAt(0) & 255);
  async function pkpass(blob) {
    const Z = await zip(blob); if (!Z.has('pass.json')) throw new Error('geen pass');
    const tekst = u => (u[0] === 255 && u[1] === 254 ? new TextDecoder('utf-16le') : u[0] === 254 && u[1] === 255 ? new TextDecoder('utf-16be') : new TextDecoder()).decode(u), P = JSON.parse(tekst(await Z.get('pass.json')())), W = {};
    const taal = ['nl.lproj', 'nl-BE.lproj', 'en.lproj', 'fr.lproj'].map(l => l + '/pass.strings').find(x => Z.has(x)); if (taal) for (const m of tekst(await Z.get(taal)()).matchAll(/"((?:[^"\\]|\\.)*)"\s*=\s*"((?:[^"\\]|\\.)*)"/g)) W[m[1]] = m[2];
    const S = ['eventTicket', 'boardingPass', 'storeCard', 'coupon', 'generic'].find(k => P[k]) || 'generic', D = P[S] || {}, V = ['headerFields', 'primaryFields', 'secondaryFields', 'auxiliaryFields'].flatMap(k => (Array.isArray(D[k]) ? D[k] : []).map(f => ({ k, sleutel: String(f.key || ''), l: String(W[f.label] ?? f.label ?? ''), v: String(W[f.value] ?? f.value ?? '') }))).filter(f => f.v);
    const isoDag = s => { const m = String(s || '').match(/^(\d{4}-\d\d-\d\d)T(\d\d:\d\d)/); return m ? { d: m[1], u: m[2] } : {}; }, uit = { s: { boardingPass: 'reis', eventTicket: 'ticket' }[S] || (P.relevantDate ? 'ticket' : 'kaart'), ...isoDag(P.relevantDate || P.relevantDates?.[0]?.startDate || P.relevantDates?.[0]?.date) };
    const pr = V.filter(f => f.k === 'primaryFields'); uit.n = S === 'boardingPass' && pr.length > 1 ? pr[0].v + ' – ' + pr[1].v : S === 'storeCard' || S === 'coupon' ? P.organizationName || P.logoText : pr[0]?.v || P.logoText || P.description || P.organizationName;
    uit.x = V.filter(f => f.l && !(S !== 'boardingPass' && f === pr[0])).slice(0, 8).map(f => [f.l, isoDag(f.v).d ? f.v.slice(0, 16).replace('T', ' ') : f.v]); const g = raad(V.map(f => ({ t: f.l + ' ' + f.v, g: 0 }))); if (!uit.d && g.d && uit.s !== 'kaart') { uit.d = g.d; uit.u = g.u; }
    const pl = V.find(f => /venue|locat|lieu|plaats|zaal/i.test(f.sleutel + ' ' + f.l) && /[a-z]{3}/i.test(f.v)); if (pl && S !== 'boardingPass') uit.p = pl.v; if (g.z) uit.z = g.z;
    const C = [...(Array.isArray(P.barcodes) ? P.barcodes : []), ...(P.barcode ? [P.barcode] : [])].find(c => PK[c.format] && c.message);
    uit.codes = []; if (C) { const m = String(C.message), ascii = /^[\x00-\x7f]*$/.test(m); uit.codes.push(await maak(PK[C.format], ascii ? m : /8859|latin/i.test(C.messageEncoding || 'iso-8859-1') ? latin(m) : m)); if (C.altText) uit.nr = String(C.altText); }
    return uit;
  }
  return { lezer, maak, codes, svg, raad, pkpass, streep: f => STREEP.test(f), SOORTEN };
})();
