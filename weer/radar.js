/* Weer: de buienradar. Een veld = neerslag in mm per uur op een rooster (NX x NY) rond je plek, in web mercator; een vakje = een beeldpunt van kaartblad zoom 6.
   Vooruitkijken doen we zelf: uit de laatste beelden volgt waar de buien heen trekken, en het laatste beeld schuift in die richting verder. */
const RADAR = (() => {
  const mx = lon => (lon + 180) / 360, my = lat => (1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2;
  const VERSIE = (/\?v=.*/.exec((document.currentScript || {}).src || '') || [''])[0];
  const Z = 6, PX = 256 * 2 ** Z, S = 1 / PX, NX = 320, NY = 288; let X0 = 0, Y0 = 0, KM = 1;
  const cel = (lat, lon) => [(mx(lon) - X0) / S - .5, (my(lat) - Y0) / S - .5];
  const binnen = (lat, lon) => { const [x, y] = cel(lat, lon); return x > 12 && y > 12 && x < NX - 12 && y < NY - 12; };
  const R = { NX, NY, mx, my, cel, binnen, beelden: [], v: null };   // beelden: [{ t, g }], oud naar nieuw; g[i] = NaN waar de radar niets ziet
  R.zet = (lat, lon) => { const k = lat + ',' + lon; if (R.plek === k) return; R.plek = k; X0 = (Math.round(mx(lon) * PX) - NX / 2) / PX; Y0 = (Math.round(my(lat) * PX) - NY / 2) / PX; R.KM = KM = S * 40075 * Math.cos(lat * Math.PI / 180); R.beelden = []; R.v = null; };
  R.zet(51.03, 4.48);

  /* ---- beelden ophalen: RainViewer voegt de radars van veel landen samen (kaartbladen, elke 10 minuten). De kleur zegt hoe sterk de echo is (dBZ) ---- */
  const DBZ = '88ddee 6cd1eb 51c5e8 36bae5 1baee2 00a3e0 009ad5 0091ca 0088bf 007fb4 0077aa 0070a3 00699c 006295 005b8e 005588 005180 004e78 004a70 004768 ffee00 ffe000 ffd200 ffc500 ffb700 ffaa00 ff9f00 ff9500 ff8b00 ff8100 ff4400 f23600 e62800 d91b00 cd0d00 c10000 a80000 8f0000 760000 5d0000 ffaaff ff9fff ff95ff ff8bff ff81ff ff77ff ff6cff ff62ff ff58ff ff4eff ffffff'.split(' '), KL = new Map(DBZ.map((k, i) => [parseInt(k, 16), 15 + i]));
  const mmh = z => (z < 10 ? 0 : Math.min(120, (10 ** (z / 10) / 200) ** .625));   // Marshall en Palmer: van echo naar mm per uur
  const bladen = new Map(); let doek = null;
  async function blad(u, masker) {
    if (bladen.has(u)) return bladen.get(u);
    const r = await fetch(u, { signal: AbortSignal.timeout(12000), referrerPolicy: 'no-referrer', credentials: 'omit' }); if (!r.ok) throw new Error('radar ' + r.status);
    const bm = await createImageBitmap(await r.blob()); doek = doek || new OffscreenCanvas(256, 256).getContext('2d', { willReadFrequently: true }); doek.clearRect(0, 0, 256, 256); doek.drawImage(bm, 0, 0); const D = doek.getImageData(0, 0, 256, 256).data, o = new Float32Array(65536);
    for (let i = 0, k = 0; i < 65536; i++, k += 4) { const a = D[k + 3]; if (masker) { o[i] = a > 128 ? 1 : 0; continue; } if (!a) continue; if (a < 250) { o[i] = mmh(a < 110 ? 6 : 6 + (a - 110) / 10); continue; } const z = KL.get(D[k] << 16 | D[k + 1] << 8 | D[k + 2]); o[i] = z ? mmh(z) : 0; }
    bladen.set(u, o); if (bladen.size > 90) bladen.delete(bladen.keys().next().value); return o;
  }
  async function veldVan(maakUrl, masker) {
    const o = new Float32Array(NX * NY), ix = Math.round(X0 * PX), iy = Math.round(Y0 * PX), n = 2 ** Z, L = [];
    for (let ty = Math.floor(iy / 256); ty * 256 < iy + NY; ty++) for (let tx = Math.floor(ix / 256); tx * 256 < ix + NX; tx++) { if (ty < 0 || ty >= n) continue; L.push(blad(maakUrl(((tx % n) + n) % n, ty), masker).then(b => { for (let y = Math.max(0, ty * 256 - iy); y < Math.min(NY, ty * 256 + 256 - iy); y++) for (let x = Math.max(0, tx * 256 - ix); x < Math.min(NX, tx * 256 + 256 - ix); x++) o[y * NX + x] = b[(y + iy - ty * 256) * 256 + x + ix - tx * 256]; })); }
    await Promise.all(L); return o;
  }
  R.haal = async () => {   // geeft beelden terug, of null als er op deze plek geen radar is
    const x0 = X0, y0 = Y0, d = await (await fetch('https://api.rainviewer.com/public/weather-maps.json', { signal: AbortSignal.timeout(10000), referrerPolicy: 'no-referrer', credentials: 'omit' })).json(); if (d.host !== 'https://tilecache.rainviewer.com') throw new Error('radar: ander adres');
    const ziet = await veldVan((x, y) => `${d.host}/v2/coverage/0/256/${Z}/${x}/${y}/0/0_0.png`, 1); /* masker: 1 = geen radar */ const mid = ziet[(NY / 2 | 0) * NX + NX / 2]; if (mid) return null;
    const P = d.radar.past.slice(-7), G = await Promise.all(P.map(p => veldVan((x, y) => `${d.host}${p.path}/256/${Z}/${x}/${y}/2/0_0.png`))); if (x0 !== X0 || y0 !== Y0) return null;
    return G.map((g, k) => { for (let i = 0; i < g.length; i++) if (ziet[i]) g[i] = NaN; return { t: P[k].time * 1000, g }; });
  };

  const pak = (g, x, y) => {   // tussen vier vakjes in
    if (x < 0 || y < 0 || x >= NX - 1 || y >= NY - 1) return NaN;
    const i = x | 0, j = y | 0, a = x - i, b = y - j, k = j * NX + i;
    return (g[k] * (1 - a) + g[k + 1] * a) * (1 - b) + (g[k + NX] * (1 - a) + g[k + NX + 1] * a) * b;
  };
  /* ---- beweging: welk verschil in plaats maakt twee beelden het meest gelijk? Eerst voor het hele beeld, dan per streek ---- */
  const F = 3, kx = Math.floor(NX / F), ky = Math.floor(NY / F);
  const klein = g => { const o = new Float32Array(kx * ky); for (let j = 0; j < ky; j++) for (let i = 0; i < kx; i++) { let s = 0; for (let b = 0; b < F; b++) for (let a = 0; a < F; a++) s += g[(j * F + b) * NX + i * F + a] || 0; o[j * kx + i] = Math.log1p(s / F / F * 4); } return o; };
  function schuif(A, B, r, vak, rond) {   // verschil in kleine vakjes dat A het best op B legt
    const [x0, y0, x1, y1] = vak, W = new Map(); let best = null, nat = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (B[y * kx + x] > .3) nat++;
    if (nat < 12) return null;
    const som = (dx, dy) => { const key = dx + ',' + dy; if (W.has(key)) return W.get(key); let s = 0, n = 0;
      for (let y = Math.max(y0, dy); y < Math.min(y1, ky + dy); y++) for (let x = Math.max(x0, dx); x < Math.min(x1, kx + dx); x++) { const d = A[(y - dy) * kx + x - dx] - B[y * kx + x]; s += d * d; n++; }
      const u = n ? s / n : 9e9; W.set(key, u); return u; };
    const [cx, cy] = rond;
    for (let dy = cy - r; dy <= cy + r; dy++) for (let dx = cx - r; dx <= cx + r; dx++) { const u = som(dx, dy) * (1 + .002 * Math.hypot(dx - cx, dy - cy)); if (!best || u < best.u) best = { dx, dy, u }; }
    const fijn = (a, b, c) => { const n = a - 2 * b + c; return n > 1e-9 ? Math.max(-.5, Math.min(.5, (a - c) / 2 / n)) : 0; }, { dx, dy } = best, m = som(dx, dy);
    return { x: dx + fijn(som(dx - 1, dy), m, som(dx + 1, dy)), y: dy + fijn(som(dx, dy - 1), m, som(dx, dy + 1)), nat };
  }
  R.meet = () => {   // snelheid in vakjes per minuut: { x, y, L: 3x3 streken }
    const B = R.beelden; R.v = null; if (B.length < 2) return;
    const nu = B[B.length - 1], P = B.filter(b => nu.t - b.t >= 9 * 6e4 && nu.t - b.t <= 32 * 6e4); if (!P.length) return;
    const kn = klein(nu.g), vs = [], alles = [0, 0, kx, ky];
    for (const p of P) { const dt = (nu.t - p.t) / 6e4, r = Math.ceil(110 / 60 * dt / KM / F), v = schuif(klein(p.g), kn, r, alles, [0, 0]); if (v) vs.push({ x: v.x * F / dt, y: v.y * F / dt, w: dt }); }
    if (!vs.length) return;
    const W = vs.reduce((s, v) => s + v.w, 0), g = { x: vs.reduce((s, v) => s + v.x * v.w, 0) / W, y: vs.reduce((s, v) => s + v.y * v.w, 0) / W, L: [] };
    const p = P[0], dt = (nu.t - p.t) / 6e4, kp = klein(p.g), rond = [Math.round(g.x * dt / F), Math.round(g.y * dt / F)], bx = kx / 3, by = ky / 3;
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      const v = schuif(kp, kn, 2, [Math.max(0, Math.floor((i - .25) * bx)), Math.max(0, Math.floor((j - .25) * by)), Math.min(kx, Math.ceil((i + 1.25) * bx)), Math.min(ky, Math.ceil((j + 1.25) * by))], rond), a = v ? Math.min(.6, v.nat / 400) : 0;
      g.L.push([g.x * (1 - a) + (v ? v.x * F / dt * a : 0), g.y * (1 - a) + (v ? v.y * F / dt * a : 0)]);
    }
    R.v = g;
  };
  const snel = (x, y) => {   // de beweging op een plek: vloeiend tussen de streken
    const L = R.v.L, a = Math.max(0, Math.min(2, x / NX * 3 - .5)), b = Math.max(0, Math.min(2, y / NY * 3 - .5)), i = Math.min(1, a | 0), j = Math.min(1, b | 0), p = a - i, q = b - j, k = j * 3 + i;
    return [0, 1].map(n => (L[k][n] * (1 - p) + L[k + 1][n] * p) * (1 - q) + (L[k + 3][n] * (1 - p) + L[k + 4][n] * p) * q);
  };
  R.kmu = () => (R.v ? Math.hypot(R.v.x, R.v.y) * KM * 60 : 0);
  R.van = () => (R.v ? (Math.atan2(-R.v.x, R.v.y) * 180 / Math.PI + 360) % 360 : null);   // windstreek waar de buien vandaan komen
  const beeldVoor = t => { let b = null; for (const q of R.beelden) if (q.t <= t + 6e4) b = q; return b || R.beelden[0]; };
  /* het veld op tijd t: gemeten, of het laatste beeld verder geschoven */
  R.veld = (t, uit) => {
    const b = beeldVoor(t), dt = Math.max(0, (t - b.t) / 6e4), o = uit || new Float32Array(NX * NY);
    if (!R.v || dt < .5) { o.set(b.g); return o; }
    // de beweging om de 12 vakjes uitrekenen is genoeg
    const st = 12, gx = Math.ceil(NX / st) + 1, M = []; for (let j = 0; j * st < NY + st; j++) for (let i = 0; i < gx; i++) M.push(snel(i * st, j * st));
    for (let y = 0; y < NY; y++) { const j = y / st | 0, q = (y - j * st) / st;
      for (let x = 0; x < NX; x++) { const i = x / st | 0, p = (x - i * st) / st, k = j * gx + i, A = M[k], B = M[k + 1], C = M[k + gx], D = M[k + gx + 1];
        const vx = (A[0] * (1 - p) + B[0] * p) * (1 - q) + (C[0] * (1 - p) + D[0] * p) * q, vy = (A[1] * (1 - p) + B[1] * p) * (1 - q) + (C[1] * (1 - p) + D[1] * p) * q;
        o[y * NX + x] = pak(b.g, x - vx * dt, y - vy * dt); } }
    return o;
  };
  /* de regen op een plek van nu tot 2 uur ver, per 5 minuten. Hoe verder, hoe ruimer we rondkijken: kans = welk deel van die buurt nat is */
  R.punt = (lat, lon, nu) => {
    if (!R.beelden.length || !binnen(lat, lon)) return null;
    const [x, y] = cel(lat, lon), uit = [], t0 = Math.floor(nu / 3e5) * 3e5, v = R.v ? snel(x, y) : [0, 0];
    for (let i = 0; i <= 24; i++) {
      const t = t0 + i * 3e5, b = beeldVoor(t), dt = Math.max(0, (t - b.t) / 6e4), r = .8 + dt / 14; let s = 0, n = 0, w = 0;
      for (let q = -4; q <= 4; q++) for (let p = -4; p <= 4; p++) { if (p * p + q * q > 17) continue; const u = pak(b.g, x - v[0] * dt + p / 4 * r, y - v[1] * dt + q / 4 * r); if (u !== u) continue; n++; s += u; if (u >= .1) w++; }
      uit.push({ t, mm: n ? s / n : null, kans: n ? w / n : null });
    }
    return uit;
  };

  /* ---- tekenen ---- */
  const TRAP = [.08, .3, 1, 2.5, 6, 15, 40], DAG = [[143, 190, 190, 0], [129, 180, 181, 150], [84, 148, 155, 205], [44, 112, 128, 228], [29, 76, 104, 240], [70, 48, 104, 248], [120, 30, 84, 255]], NACHT = [[70, 110, 114, 0], [74, 118, 122, 150], [90, 152, 155, 205], [122, 187, 186, 228], [172, 218, 208, 240], [226, 214, 236, 250], [244, 160, 200, 255]];
  const LUT = {}; const lut = n => LUT[n] || (LUT[n] = (() => { const K = n ? NACHT : DAG, o = new Uint8ClampedArray(1024); for (let i = 0; i < 256; i++) { const mm = Math.exp(i / 255 * Math.log(501)) / 10 - .1; let k = 0; while (k < 5 && mm >= TRAP[k + 1]) k++; const f = Math.max(0, Math.min(1, (Math.log(mm + .01) - Math.log(TRAP[k])) / (Math.log(TRAP[k + 1]) - Math.log(TRAP[k])))); for (let c = 0; c < 4; c++) o[i * 4 + c] = mm < TRAP[0] ? (c === 3 ? 0 : K[0][c]) : K[k][c] + (K[k + 1][c] - K[k][c]) * f; } return o; })());
  R.kleur = (mm, nacht) => { const i = Math.min(255, Math.max(0, Math.round(Math.log((mm + .1) * 10) / Math.log(501) * 255))) * 4, L = lut(nacht); return `rgb(${L[i]},${L[i + 1]},${L[i + 2]})`; };
  const STEDEN = [['Brussel', 50.847, 4.352, 0], ['Antwerpen', 51.221, 4.400, 0], ['Gent', 51.054, 3.725, 0], ['Luik', 50.633, 5.567, 0], ['Brugge', 51.209, 3.225, 1], ['Namen', 50.467, 4.867, 1], ['Hasselt', 50.931, 5.338, 1], ['Bergen', 50.454, 3.952, 1], ['Aarlen', 49.683, 5.817, 1], ['Oostende', 51.230, 2.920, 2], ['Leuven', 50.879, 4.701, 2], ['Mechelen', 51.026, 4.478, 2], ['Turnhout', 51.323, 4.948, 2], ['Kortrijk', 50.828, 3.265, 2], ['Charleroi', 50.411, 4.445, 2], ['Bastenaken', 50.004, 5.715, 2], ['Aalst', 50.938, 4.040, 2], ['Genk', 50.965, 5.500, 2], ['Durbuy', 50.353, 5.456, 2], ['Lier', 51.131, 4.570, 3], ['Rijsel', 50.629, 3.057, 2], ['Eindhoven', 51.441, 5.470, 2], ['Breda', 51.589, 4.776, 2], ['Aken', 50.776, 6.084, 2], ['Maastricht', 50.851, 5.691, 3], ['Luxemburg', 49.612, 6.130, 2], ['Rotterdam', 51.924, 4.478, 1], ['Keulen', 50.938, 6.960, 1], ['Reims', 49.258, 4.032, 1]];
  let paden = null, padenVan = '', ver = null;
  const inBE = (lat, lon) => lat > 49.1 && lat < 51.9 && lon > 2 && lon < 7; R.inBE = inBE;
  // buiten Belgie: de wereldkaart van het Reisboek en de grootste plaatsen uit de lijst van de app
  const wereld = () => ver || (ver = new Promise((ja, nee) => { if (typeof GEO !== 'undefined') return ja(); const e = document.createElement('script'); e.src = '../reis/kaart.js' + VERSIE; e.onload = ja; e.onerror = nee; document.head.append(e); }).then(() => GEO));
  const verPaden = G => { const pad = (L, dicht) => { const p = new Path2D(); for (const c of L) { let a = 0, b = 0; for (let i = 0; i < c.length; i += 2) { a += c[i] / G.q; b += c[i + 1] / G.q; const X = (a + 180) / 360 * 1e4, Y = (.5 + b / 360) * 1e4; i ? p.lineTo(X, Y) : p.moveTo(X, Y); } if (dicht) p.closePath(); } return p; }; return { land: pad(G.land, 1), grens: pad(G.gr), bel: new Path2D() }; };
  const maakPaden = () => { const N = 1 << 20, pad = (L, dicht) => { const p = new Path2D(); for (const c of L) { let x = c[0], y = c[1]; p.moveTo(x / N * 1e4, y / N * 1e4); for (let i = 2; i < c.length; i += 2) { x += c[i]; y += c[i + 1]; p.lineTo(x / N * 1e4, y / N * 1e4); } if (dicht) p.closePath(); } return p; }; return { land: pad(GEOBE.vlak, 1), grens: pad(GEOBE.grens), bel: pad(GEOBE.bel) }; };

  R.kaart = (doos, plek, steden) => {   // doos = element; plek = { lat, lon }; steden() = de lijst met plaatsen, voor het buitenland
    const c = doos.querySelector('canvas'), x = c.getContext('2d'), buf = document.createElement('canvas'); buf.width = NX; buf.height = NY;
    const bx = buf.getContext('2d'), im = bx.createImageData(NX, NY), g = new Float32Array(NX * NY), rustig = matchMedia('(prefers-reduced-motion: reduce)');
    let t = Date.now(), W = 0, H = 0, d = 1, v = null, doel = null, vraag = 0, gt = null;
    const K = { zoom: 'dicht' }, be = inBE(plek.lat, plek.lon); let ST = be ? STEDEN : [];
    if (padenVan !== (be ? 'be' : 'ver')) { paden = null; padenVan = be ? 'be' : 'ver'; }
    if (be) paden = paden || maakPaden(); else { wereld().then(G => { if (padenVan === 'ver') { paden = paden || verPaden(G); straks(); } }, () => {}); steden().then(L => { const B = (d, n) => L.filter(p => Math.abs(p.lat - plek.lat) < d && Math.abs(p.lon - plek.lon) < d * 1.5).sort((a, b) => b.g - a.g).slice(0, n); ST = [...B(3.2, 24).map(p => [p.n, p.lat, p.lon, 1]), ...B(1, 30).map(p => [p.n, p.lat, p.lon, 2])]; straks(); }, () => {}); }
    const vak = z => { const a = z === 'dicht' ? [plek.lon, plek.lat, 2.1] : be ? [4.5, 50.52, 4.45] : [plek.lon, plek.lat, 5.6], min = z === 'dicht' || !be ? 0 : (my(49.4) - my(51.6)) * W / H; return { x: mx(a[0]), y: my(a[1]), w: Math.max(a[2] / 360, min) }; };
    const hulp = new Float32Array(NX * NY), glad = g => { hulp.set(g); for (let y = 1; y < NY - 1; y++) for (let x = 1, i = y * NX + 1; x < NX - 1; x++, i++) { const v = (hulp[i] * 4 + (hulp[i - 1] + hulp[i + 1] + hulp[i - NX] + hulp[i + NX]) * 2 + hulp[i - NX - 1] + hulp[i - NX + 1] + hulp[i + NX - 1] + hulp[i + NX + 1]) / 16; if (v === v) g[i] = v; } };   // de blokjes van de radar wat verzachten, enkel voor het oog
    const verf = () => {
      const n = document.documentElement.dataset.theme === 'antraciet', L = lut(n); R.veld(t, g); glad(g); const D = im.data;
      for (let i = 0, k = 0; i < g.length; i++, k += 4) { const mm = g[i]; if (!(mm >= .05)) { D[k + 3] = 0; D[k] = L[0]; D[k + 1] = L[1]; D[k + 2] = L[2]; continue; } const q = Math.min(255, Math.log((mm + .1) * 10) * 41.02 | 0) * 4; D[k] = L[q]; D[k + 1] = L[q + 1]; D[k + 2] = L[q + 2]; D[k + 3] = L[q + 3]; }
      bx.putImageData(im, 0, 0); gt = t;
    };
    const teken = () => {
      vraag = 0; if (!W || !v) return; const cs = getComputedStyle(document.documentElement), k = q => cs.getPropertyValue(q).trim(), sch = W / v.w, ox = W / 2 - v.x * sch, oy = H / 2 - v.y * sch;
      x.setTransform(d, 0, 0, d, 0, 0); x.fillStyle = k('--zee'); x.fillRect(0, 0, W, H);
      const p = sch / 1e4; x.setTransform(d * p, 0, 0, d * p, d * ox, d * oy); x.fillStyle = k('--land'); if (paden) x.fill(paden.land, 'evenodd');
      x.setTransform(d, 0, 0, d, 0, 0);
      if (R.beelden.length) { if (gt !== t) verf(); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; const na = Math.max(0, t - R.beelden[R.beelden.length - 1].t) / 72e5; x.globalAlpha = 1 - .4 * Math.min(1, na); x.drawImage(buf, X0 * sch + ox, Y0 * sch + oy, NX * S * sch, NY * S * sch); x.globalAlpha = 1; }
      x.setTransform(d * p, 0, 0, d * p, d * ox, d * oy); x.lineJoin = 'round'; x.strokeStyle = k('--grens'); x.lineWidth = 1 / p; if (paden) x.stroke(paden.grens); x.strokeStyle = k('--ink'); x.globalAlpha = .55; x.lineWidth = 1.3 / p; if (paden) x.stroke(paden.bel); x.globalAlpha = 1;
      x.setTransform(d, 0, 0, d, 0, 0);
      const px = mx(plek.lon) * sch + ox, py = my(plek.lat) * sch + oy, max = v.w < .008 ? 3 : 1, al = [[px - 14, py - 14, px + 14, py + 14]];
      x.font = '500 13px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'; x.textBaseline = 'middle'; x.lineWidth = 3;
      for (const [naam, la, lo, r] of ST) { if (r > max) continue; const a = mx(lo) * sch + ox, b = my(la) * sch + oy; if (a < 8 || b < 54 || a > W - 8 || b > H - 12) continue; const w = x.measureText(naam).width, links = a + w + 14 > W, q = [links ? a - w - 8 : a - 3, b - 9, links ? a + 3 : a + w + 8, b + 9]; if (al.some(z => q[0] < z[2] && q[2] > z[0] && q[1] < z[3] && q[3] > z[1])) continue; al.push(q);
        x.fillStyle = k('--ink'); x.beginPath(); x.arc(a, b, 2, 0, 7); x.fill(); x.strokeStyle = k('--halo'); x.strokeText(naam, links ? a - w - 7 : a + 7, b); x.fillText(naam, links ? a - w - 7 : a + 7, b); }
      x.beginPath(); x.arc(px, py, 7, 0, 7); x.fillStyle = k('--accent-vlak'); x.fill(); x.lineWidth = 2.5; x.strokeStyle = k('--greep'); x.stroke();
    };
    const straks = () => { if (!vraag) vraag = requestAnimationFrame(teken); };
    const maat = () => { const q = doos.getBoundingClientRect(); if (!q.width) return; W = q.width; H = q.height; d = Math.min(2, devicePixelRatio || 1); c.width = W * d; c.height = H * d; v = vak(K.zoom); teken(); };
    const ro = new ResizeObserver(maat); ro.observe(doos); maat();
    K.op = n => { t = n; straks(); }; K.ververs = () => { gt = null; straks(); };
    K.naar = z => { K.zoom = z; doel = vak(z); if (rustig.matches || !v) { v = doel; straks(); return; } const a = { ...v }, t0 = performance.now(), la = Math.log(a.w), lb = Math.log(doel.w), stap = n => { const f = Math.min(1, (n - t0) / 520), e = 1 - (1 - f) ** 3, w = Math.exp(la + (lb - la) * e), q = Math.abs(a.w - doel.w) > 1e-7 ? (a.w - w) / (a.w - doel.w) : e; v = { w, x: a.x + (doel.x - a.x) * q, y: a.y + (doel.y - a.y) * q }; teken(); if (f < 1 && K.zoom === z) requestAnimationFrame(stap); }; requestAnimationFrame(stap); };
    K.weg = () => { ro.disconnect(); cancelAnimationFrame(vraag); };
    return K;
  };
  return R;
})();
