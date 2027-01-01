/* Weer: de gegevens. Meten gaat voor weten:
   - nu: het dichtste weerstation van het KMI (elke 10 minuten), enkel in en rond Belgie
   - de komende 2 uur: de radar (RainViewer, want het KMI geeft zijn radarbeelden niet vrij), zelf vooruitgeschoven (radar.js)
   - daarna: een gewogen gemiddelde van weermodellen. Fijne modellen (KMI, KNMI, DWD, Meteo-France) tellen zwaar voor de eerste twee dagen, ECMWF voor de dagen daarna.
     Wie het de voorbije 24 uur aan het station het best had, telt zwaarder; en wat het station nu meet, trekt de eerste uren recht.
   In het buitenland vallen de modellen die er niet rekenen vanzelf weg. */
const BRON = (() => {
  const U = 36e5, klem = (x, a, b) => Math.max(a, Math.min(b, x)), ok = x => x != null && isFinite(x);
  const MODEL = {
    alaro: { n: 'KMI', s: 'ALARO, 4 km', w: h => (h <= 48 ? 1 : 0) },
    knmi: { n: 'KNMI', s: 'HARMONIE, 2 km', om: 'knmi_seamless', w: h => (h <= 52 ? 1.1 : 0) },
    icon: { n: 'DWD', s: 'ICON, 2 km', om: 'icon_seamless', w: h => (h <= 46 ? 1.1 : h <= 120 ? .8 : h <= 170 ? .5 : 0) },
    mf: { n: 'Météo-France', s: 'AROME, 2 km', om: 'meteofrance_seamless', w: h => (h <= 46 ? .9 : h <= 96 ? .5 : 0) },
    ecmwf: { n: 'ECMWF', s: 'IFS, hele wereld', om: 'ecmwf_ifs025', w: h => (h <= 48 ? .6 : 1.5) },
    gfs: { n: 'NOAA', s: 'GFS, wereld', om: 'gfs_seamless', w: h => (h <= 48 ? .2 : .6) },
    met: { n: 'MET Norway', s: 'reserve', w: () => .8 },   // enkel als Open-Meteo niet antwoordt
  };
  const VARS = { temp: 'temperature_2m', voelt: 'apparent_temperature', vocht: 'relative_humidity_2m', mm: 'precipitation', code: 'weather_code', wolk: 'cloud_cover', wind: 'wind_speed_10m', stoot: 'wind_gusts_10m', ri: 'wind_direction_10m', uv: 'uv_index', druk: 'pressure_msl' };

  /* ---- mengen ---- */
  function meng(D, nu) {   // D: { T: [ms per uur], M: { naam: { temp: [], … } }, station, regen, plek }
    const { T, M, station } = D, namen = Object.keys(M), i0 = T.findIndex(t => t > nu - U), acc = {};
    // hoe goed had elk model het de voorbije 24 uur aan het station?
    const fout = {}; if (station && station.reeks) for (const m of namen) { let s = 0, n = 0; for (const [t, v] of station.reeks) { const i = T.indexOf(t); if (i < 0 || t < nu - 25 * U || !ok(M[m].temp[i])) continue; s += Math.abs(M[m].temp[i] - v); n++; } if (n >= 8) fout[m] = s / n; }
    const F = Object.values(fout), gem = F.length ? F.reduce((a, b) => a + b, 0) / F.length : 0;
    for (const m of namen) acc[m] = fout[m] != null ? klem((gem + .3) / (fout[m] + .3), .6, 1.7) : 1;
    const mix = (v, i, h, goed) => { let s = 0, w = 0, L = []; for (const m of namen) { const x = M[m][v] && M[m][v][i], g = MODEL[m].w(h) * (goed ? acc[m] : 1); if (!ok(x) || !g) continue; s += x * g; w += g; L.push([x, g]); } return w ? { x: s / w, L, w } : null; };
    const uur = i => {
      const h = Math.max(0, (T[i] - nu) / U), te = mix('temp', i, h, 1); if (!te) return null;
      const deel = f => { let s = 0, w = 0; for (const m of namen) { const c = M[m].code && M[m].code[i], g = MODEL[m].w(h); if (!ok(c) || !g) continue; w += g; if (f(c)) s += g; } return w ? s / w : 0; };
      const g = v => { const q = mix(v, i, h); return q ? q.x : null; }, r = mix('mm', i, h), kans = r ? r.L.reduce((s, [x, w]) => s + w * klem(x / .2, 0, 1), 0) / r.w : 0;
      let sx = 0, sy = 0; for (const m of namen) { const a = M[m].ri && M[m].ri[i], w = MODEL[m].w(h); if (ok(a) && w) { sx += Math.sin(a * Math.PI / 180) * w; sy += Math.cos(a * Math.PI / 180) * w; } }
      const o = { t: T[i], temp: te.x, lo: Math.min(...te.L.map(q => q[0])), hi: Math.max(...te.L.map(q => q[0])), voelt: g('voelt'), vocht: g('vocht'), wolk: g('wolk'), wind: g('wind') || 0, stoot: g('stoot') || 0, uv: g('uv'), druk: g('druk'), ri: (Math.atan2(sx, sy) * 180 / Math.PI + 360) % 360,
        mm: r ? r.x : 0, mmHi: r ? Math.max(...r.L.map(q => q[0])) : 0, kans: Math.round(klem(kans, 0, .97) * 20) * 5, dag: LUCHT.zon(T[i] + 18e5, D.plek.lat, D.plek.lon).h > -1 };
      o.w = weer(o, deel(c => c >= 95), deel(c => (c >= 71 && c <= 77) || c === 85 || c === 86), deel(c => c === 45 || c === 48), deel(c => c >= 80 && c <= 82));
      return o;
    };
    const uren = []; for (let i = Math.max(0, i0); i < T.length; i++) { const u = uur(i); if (u) uren.push(u); }
    // de meting van nu trekt de eerste uren recht; na een uur of zes is dat uitgewerkt
    if (station && ok(station.temp) && uren.length > 1) {
      const f = klem((nu - uren[0].t) / U, 0, 1), d = klem(station.temp - (uren[0].temp * (1 - f) + uren[1].temp * f), -5, 5);
      for (const u of uren) { const q = d * Math.exp(-Math.max(0, u.t - nu) / U / 4.5); u.temp += q; u.lo += q; u.hi += q; if (ok(u.voelt)) u.voelt += q; }
    }
    // de radar wint van de modellen zolang hij ver genoeg ziet
    const regen = D.regen; if (regen) for (const u of uren) {
      const S = regen.filter(r => r.t >= u.t && r.t < u.t + U && ok(r.mm)); if (S.length < 7) continue;
      const ver = klem((u.t + U / 2 - nu) / U, 0, 2), a = klem(1.05 - ver * .35, .3, 1), mm = S.reduce((s, r) => s + r.mm, 0) / S.length, ka = Math.max(...S.map(r => r.kans)) * 100;
      u.mm = u.mm * (1 - a) + mm * a; u.kans = Math.round((u.kans * (1 - a) + ka * a) / 5) * 5; u.w = weer(u, u.w === 'onweer' ? 1 : 0, u.w === 'sneeuw' ? 1 : 0, u.w === 'mist' ? 1 : 0, 0);
    }
    return { uren, acc, fout };
  }
  function weer(u, onw, sn, mist, bui) {
    const nat = u.mm >= .1 && u.kans >= 35;
    if (onw >= .4 && nat) return 'onweer'; if (nat && (sn >= .5 || u.temp < .3)) return 'sneeuw';
    if (nat) return u.mm >= 2 ? 'stort' : (bui >= .5 || u.wolk < 70) && u.dag ? 'bui' : u.mm < .35 ? 'mot' : 'regen';
    if (mist >= .5) return 'mist'; const w = u.wolk ?? 50;
    return w < 22 ? (u.dag ? 'zon' : 'maan') : w < 62 ? (u.dag ? 'half' : 'halfmaan') : 'wolk';
  }
  /* dagen uit uren. De grens van een dag is middernacht op de plek zelf */
  function dagen(uren, dagVan, M, T) {
    const G = new Map(); for (const u of uren) { const k = dagVan(u.t); if (!G.has(k)) G.set(k, []); G.get(k).push(u); }
    return [...G].map(([k, L]) => {
      const ov = L.filter(u => u.dag), W = ov.length >= 3 ? ov : L, tel = {}; for (const u of W) tel[u.w] = (tel[u.w] || 0) + 1;
      const mm = L.reduce((s, u) => s + u.mm, 0), nat = ['onweer', 'sneeuw', 'stort', 'regen', 'bui', 'mot'], n = nat.reduce((s, q) => s + (tel[q] || 0), 0), dr = Object.keys(tel).filter(q => !nat.includes(q)).sort((a, b) => tel[b] - tel[a])[0] || 'wolk';
      const w = tel.onweer ? 'onweer' : tel.sneeuw >= 2 ? 'sneeuw' : n / W.length > .4 ? (mm >= 8 ? 'stort' : 'regen') : (n && mm >= .5) || mm >= 1 ? 'bui' : dr;
      // hoe eens zijn de modellen over de hoogste temperatuur?
      const mt = Object.values(M).map(m => { let x = -99, c = 0; T.forEach((t, i) => { if (t >= L[0].t && t <= L[L.length - 1].t && ok(m.temp[i])) { x = Math.max(x, m.temp[i]); c++; } }); return c >= L.length * .8 ? x : null; }).filter(ok);
      const nt = Object.values(M).map(m => { let s = 0, c = 0; T.forEach((t, i) => { if (t >= L[0].t && t <= L[L.length - 1].t && m.mm && ok(m.mm[i])) { s += m.mm[i]; c++; } }); return c >= L.length * .8 ? s : null; }).filter(ok);
      const kans = nt.length ? Math.round((.5 * nt.filter(s => s >= .5).length / nt.length + .5 * Math.max(...L.map(u => u.kans)) / 100) * 20) * 5 : Math.max(...L.map(u => u.kans));
      return { k, uren: L, lo: Math.min(...L.map(u => u.temp)), hi: Math.max(...L.map(u => u.temp)), mm, kans: Math.min(95, kans), w, stoot: Math.max(...L.map(u => u.stoot)), wind: Math.max(...L.map(u => u.wind)), uv: Math.max(0, ...L.map(u => u.uv || 0)), spreiding: mt.length > 1 ? Math.max(...mt) - Math.min(...mt) : 0, mmLo: nt.length ? Math.min(...nt) : mm, mmHi: nt.length ? Math.max(...nt) : mm, vol: L.length >= 20 };
    });
  }

  /* ---- verzonnen weer voor de testversie: een buienlijn die van west naar oost trekt ---- */
  function demo(plek, nu) {
    const T = [], t0 = Math.floor(nu / U) * U - 25 * U, M = {}, ruis = z => { let a = z; return () => ((a = (a * 16807) % 2147483647) / 2147483647 - .5) * 2; };
    for (let i = 0; i < 24 * 11; i++) T.push(t0 + i * U);
    Object.keys(MODEL).forEach((m, mi) => {
      const r = ruis(991 + mi * 77), fase = r() * 1.6, warm = r() * .9, ver = h => 1 + Math.max(0, h) / 40, max = { alaro: 60, knmi: 360, icon: 180, mf: 96 }[m] || 360, o = {}; for (const v in VARS) o[v] = [];
      T.forEach((t, i) => { const h = (t - nu) / U, d = new Date(t), lok = (d.getUTCHours() + 1) % 24, s = T.length, x = i - 25, front = [[5, 3, .9], [31, 5, 1.8], [78, 7, 1.1], [132, 4, .6], [171, 9, 1.5]].reduce((q, [a, b, c]) => q + c * Math.exp(-(((x - a - fase * ver(h)) / b) ** 2)), 0), wol = klem(38 + 40 * Math.sin(x / 9 + 1) + 70 * front + r() * 12, 2, 100), temp = 6.5 + 3.4 * Math.sin(x / 38 + .7) + 2.3 * Math.cos((lok - 14.5) / 24 * 6.283) + warm * ver(h) * .7 + r() * .3 - front * .6, mm = Math.max(0, front - .28 + r() * .12), wind = 15 + 12 * front + 5 * Math.sin(x / 14) + r() * 2;
        if (h > max) { for (const v in VARS) o[v].push(null); return; }
        o.temp.push(temp); o.voelt.push(temp - 1.2 - wind / 12); o.vocht.push(klem(74 + front * 16 + r() * 4, 40, 99)); o.mm.push(mm); o.code.push(mm > .1 ? (x > 168 && x < 174 ? 95 : mm < .5 ? 80 : 61) : wol > 62 ? 3 : 1); o.wolk.push(wol); o.wind.push(wind); o.stoot.push(wind * 1.75 + front * 9); o.ri.push((225 + 40 * Math.sin(x / 20) + 360) % 360); o.uv.push(lok > 8 && lok < 17 ? .8 * (1 - wol / 140) : 0); o.druk.push(1014 - front * 7 + 4 * Math.sin(x / 30)); });
      M[m] = o;
    });
    const K = Math.cos(50.8 * Math.PI / 180) * 40075, C = [[-95, -60, 26, 9], [-60, 30, 20, 4], [-120, 40, 34, 14], [-70, -15, 15, 3], [-175, -25, 40, 6], [-20, 95, 24, 5], [-150, 110, 22, 11], [60, -70, 18, 5], [10, 60, 12, 2], [-205, 60, 30, 8], [-110, -120, 28, 7]], g = ruis(4242), P = C.flatMap(c => [c, ...Array.from({ length: 7 }, () => [c[0] + g() * c[2] * 1.5, c[1] + g() * c[2] * 1.9, 4 + Math.abs(g()) * 9, c[3] * (.5 + Math.abs(g()) * 1.5)])]);
    const beelden = []; for (let b = 12; b >= 0; b--) { const t = Math.floor(nu / 3e5) * 3e5 - 3e5 - b * 3e5, m = (t - nu) / 6e4, G = new Float32Array(RADAR.NX * RADAR.NY);
      for (const [a, c, s, mm] of P) { const [cx, cy] = RADAR.cel(51.03, 4.48), x = cx + (a + m * .78) / RADAR.KM, y = cy + (c - m * .28) / RADAR.KM, q = s / RADAR.KM, r = Math.ceil(q * 2.6); for (let j = Math.max(0, y - r | 0); j < Math.min(RADAR.NY, y + r); j++) for (let i = Math.max(0, x - r | 0); i < Math.min(RADAR.NX, x + r); i++) { const e = ((i - x) * .8 + (j - y) * .6) / q, f = ((j - y) * .8 - (i - x) * .6) / q * .62; G[j * RADAR.NX + i] += mm * Math.exp(-(e * e * 3.2 + f * f * 2.2)); } }
      for (let i = 0; i < G.length; i++) G[i] = G[i] < .12 ? 0 : G[i]; beelden.push({ t, g: G }); }
    const ix = T.findIndex(t => t > nu) - 1, basis = M.ecmwf.temp, reeks = T.slice(0, ix + 1).map((t, i) => [t, basis[i] + .5]);
    return Promise.resolve({ T, M, beelden, plek, station: { naam: 'Sint-Katelijne-Waver', km: 7, t: nu - 9 * 6e4, temp: basis[ix] + .6, reeks, vocht: 81, druk: 1011 }, tz: 'Europe/Brussels', fouten: [], op: nu });
  }
  /* ---- Open-Meteo: de modellen naast elkaar, rechtstreeks vanuit de browser ---- */
  const haalJson = async (u, ms = 15000) => { const r = await fetch(u, { signal: AbortSignal.timeout(ms), referrerPolicy: 'no-referrer', credentials: 'omit' }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); };
  function leesOM(d) {
    const T = d.hourly.time.map(t => t * 1000), M = {};
    for (const m in MODEL) { const id = MODEL[m].om; if (!id) continue; const o = {}; for (const v in VARS) o[v] = d.hourly[VARS[v] + '_' + id] || []; if (o.temp.some(ok)) M[m] = o; }
    if (!Object.keys(M).length) throw new Error('geen modellen'); return { T, M, tz: d.timezone };
  }
  const openMeteo = async p => leesOM(await haalJson(`https://api.open-meteo.com/v1/forecast?latitude=${p.lat.toFixed(2)}&longitude=${p.lon.toFixed(2)}&hourly=${Object.values(VARS).join()}&models=${Object.values(MODEL).map(m => m.om).filter(Boolean).join()}&past_days=1&forecast_days=10&timezone=auto&timeformat=unixtime`));
  const metNo = async p => {   // reserve zonder sleutel; om het uur, later om de zes uur
    const d = await haalJson(`https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${p.lat.toFixed(2)}&lon=${p.lon.toFixed(2)}`), S = d.properties.timeseries, t0 = Date.parse(S[0].time), L = S.map(x => ({ t: Date.parse(x.time), i: x.data.instant.details, n: x.data.next_1_hours, z: x.data.next_6_hours })), T = [], o = {}; for (const v in VARS) o[v] = [];
    for (let t = t0, k = 0; t <= L[L.length - 1].t; t += U) { while (k < L.length - 2 && L[k + 1].t <= t) k++; const a = L[k], b = L[k + 1], f = klem((t - a.t) / (b.t - a.t), 0, 1), tus = n => (ok(a.i[n]) ? a.i[n] + ((ok(b.i[n]) ? b.i[n] : a.i[n]) - a.i[n]) * f : null), q = a.n || a.z, mm = a.n ? a.n.details.precipitation_amount : a.z ? a.z.details.precipitation_amount / 6 : null, sy = q ? q.summary.symbol_code : '', w = tus('wind_speed'), c = tus('air_temperature'), h = tus('relative_humidity');
      T.push(t); o.temp.push(c); o.vocht.push(h); o.voelt.push(c + .33 * h / 100 * 6.105 * Math.exp(17.27 * c / (237.7 + c)) - .7 * w - 4); o.mm.push(mm); o.code.push(/thunder/.test(sy) ? 95 : /snow|sleet/.test(sy) ? 71 : /showers/.test(sy) ? 80 : /rain/.test(sy) ? 61 : /fog/.test(sy) ? 45 : 1); o.wolk.push(tus('cloud_area_fraction')); o.wind.push(w * 3.6); o.stoot.push((tus('wind_speed_of_gust') || w * 1.6) * 3.6); o.ri.push(a.i.wind_from_direction); o.uv.push(a.i.ultraviolet_index_clear_sky ?? null); o.druk.push(tus('air_pressure_at_sea_level')); }
    return { T, M: { met: o }, tz: null };
  };
  // een model met eigen uren op de gezamenlijke uren leggen
  const leg = (T, t, m) => { const ix = new Map(t.map((x, i) => [x, i])), o = {}; for (const v in VARS) o[v] = T.map(x => { const i = ix.get(x); return i == null || !m[v] ? null : m[v][i]; }); return o; };
  const alaro = k => ({ ...k, code: k.temp.map((c, i) => (!ok(c) || !ok(k.mm[i]) ? null : k.mm[i] >= .1 ? (k.sneeuw[i] >= k.mm[i] * .5 ? 71 : 61) : k.wolk[i] > 60 ? 3 : 1)) });
  /* alles samen. Wat hapert valt weg, de rest blijft; enkel zonder een enkel model geven we op. tussen(d) = al tonen wat er is */
  const korf = {}, houd = (wat, key, min, f) => { const c = korf[wat]; if (c && c.key === key && Date.now() - c.t < min * 6e4) return c.p; const p = f(), n = korf[wat] = { key, t: Date.now(), p }; p.then(x => { if (!x || x.fout) delete korf[wat]; }, () => { if (korf[wat] === n) delete korf[wat]; }); return p; };
  async function haal(p, nu, J, tussen) {
    if (window.WEER_SNAP) return window.WEER_SNAP(p); if (!J && !window.WEER_ECHT) { RADAR.zet(p.lat, p.lon); return demo(p, nu); }
    const key = p.lat.toFixed(2) + ',' + p.lon.toFixed(2), eur = p.lat > 47.5 && p.lat < 53.5 && p.lon > 0 && p.lon < 9; RADAR.zet(p.lat, p.lon);
    let klaar = false; if (J) J.lees('weer-app').then(o => { if (!klaar && o && o.key === key && nu - o.D.op < 12 * U) tussen({ ...o.D, beelden: [], fouten: ['bijwerken'] }); }).catch(() => {});
    const K = q => (J && eur ? J.kmi(q, p) : window.WEER_KMI && eur ? window.WEER_KMI(q, p) : Promise.resolve(null)), veilig = q => q.then(x => x, e => { console.warn('weer', String(e && e.message || e)); return { fout: 1 }; });
    const [om, kn, km, ra] = await Promise.all([veilig(houd('om', key, 25, () => openMeteo(p).catch(() => metNo(p)))), veilig(houd('nu', key, 8, () => K('nu'))), veilig(houd('model', key, 50, () => K('model'))), veilig(RADAR.haal())]), fouten = [], S = kn && kn.station && !kn.station.fout ? kn.station : null, A = km && km.model && !km.model.fout ? km.model : null;
    let T, M = {}, tz = om.tz || Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!om.fout) { T = om.T; M = om.M; } else if (A) T = A.t; else throw new Error('geen enkel model');
    if (A) { if (A.t[0] < T[0]) { const T2 = A.t.filter(t => t < T[0]).concat(T); for (const m in M) M[m] = leg(T2, T, M[m]); T = T2; } M.alaro = leg(T, A.t, alaro(A)); M = { alaro: M.alaro, ...M }; }
    if (om.fout) fouten.push('enkel het KMI-model'); else if (om.M.met) fouten.push('minder modellen dan anders'); if (eur && (kn && kn.fout || !kn)) fouten.push('zonder KMI-metingen'); if (ra && ra.fout) fouten.push('zonder radar');
    klaar = true; const D = { T, M, tz, plek: { lat: p.lat, lon: p.lon }, station: S, waarschuwingen: (kn && Array.isArray(kn.waarschuwingen) && kn.waarschuwingen) || [], beelden: ra && !ra.fout ? ra : [], fouten, op: nu };
    if (J) J.zet('weer-app', { key, D: { ...D, beelden: [] } }); return D;
  }
  return { leesOM, openMeteo, metNo, haalJson, MODEL, VARS, meng, dagen, demo, klem, ok, U, haal };
})();
