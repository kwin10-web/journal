/* Praat met YouTube: inloggen, lijsten, nummers, zoeken en hartjes.
   De toegang geldt van Google ongeveer een uur. De journal onthoudt ze op een vertrouwd toestel (kluis), elders staat ze enkel in het geheugen. Nooit in Drive.
   YouTube Music heeft geen eigen koppeling voor apps. De gewone YouTube-koppeling geeft wel dezelfde afspeellijsten. */
window.MuziekYT = (clientId, kluis) => {
  const API = 'https://www.googleapis.com/youtube/v3/', LEES = 'https://www.googleapis.com/auth/youtube.readonly', SCHRIJF = 'https://www.googleapis.com/auth/youtube';
  const fout = (tekst, code) => Object.assign(new Error(tekst), { code });
  let token = '', exp = 0, mag = '', gsi = null, bezig = null;

  const klaar = () => gsi || (gsi = new Promise((ja, nee) => {
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
    s.onload = ja; s.onerror = () => { gsi = null; s.remove(); nee(fout('Google is niet bereikbaar')); }; document.head.append(s);
  }));
  const geldig = (scope = LEES) => !!token && Date.now() < exp - 3e4 && (mag === SCHRIJF || scope === LEES);
  function neem(x) { if (!x) return false; token = x.t; exp = x.exp; mag = x.mag; return geldig(); }
  const hervat = () => neem(kluis?.toegang());   // wat dit toestel nog weet van daarnet
  // enkel oproepen terwijl je op iets tikt, anders houdt de browser het venster van Google tegen
  function inlog(scope = LEES) {
    if (bezig) return bezig;
    if (!window.google?.accounts?.oauth2) return klaar().then(() => { throw fout('tik nog eens om in te loggen', 'login'); });
    return bezig = new Promise((ja, nee) => {
      google.accounts.oauth2.initTokenClient({
        client_id: clientId, scope, include_granted_scopes: false,
        callback: r => {
          if (r.error) return nee(fout(r.error === 'access_denied' ? 'je gaf geen toestemming' : 'Google zegt ' + r.error, 'login'));
          if (!google.accounts.oauth2.hasGrantedAllScopes(r, scope)) return nee(fout('vink bij Google ook YouTube aan', 'login'));
          neem({ t: r.access_token, exp: Date.now() + r.expires_in * 1000, mag: scope }); kluis?.toegang({ t: token, exp, mag }); ja();
        },
        error_callback: e => nee(fout(e.type === 'popup_failed_to_open' ? 'je browser hield het venster van Google tegen' : 'het inloggen is niet afgerond', 'login')),
      }).requestAccessToken({ prompt: '' });
    }).finally(() => { bezig = null; });
  }

  async function vraag(pad, q, o) {
    if (!geldig()) throw fout('je toegang is verlopen', 'login');
    let r; try { r = await fetch(API + pad + '?' + new URLSearchParams(q), { ...o, headers: { ...o?.headers, Authorization: 'Bearer ' + token } }); } catch { throw fout('YouTube is niet bereikbaar', 'net'); }
    if (r.ok) return r.status === 204 ? null : r.json();
    const e = (await r.json().catch(() => ({}))).error || {}, reden = [e.errors?.[0]?.reason, ...(e.details || []).map(d => d.reason)].join(' ');
    if (r.status === 401) { token = ''; kluis?.toegang(null); throw fout('je toegang is verlopen', 'login'); }
    if (/accessNotConfigured|SERVICE_DISABLED/.test(reden)) throw fout('de YouTube-toegang staat nog uit in Google Cloud', 'api');
    if (/quota|rateLimit/i.test(reden)) throw fout('je hebt vandaag te veel opgevraagd, probeer morgen opnieuw', 'quota');
    if (r.status === 404) throw fout('deze lijst bestaat niet meer', 'weg');
    throw fout('YouTube gaf fout ' + r.status);
  }

  const beeld = t => (t?.medium || t?.high || t?.default || {}).url || '';
  const artiest = s => (s || '').replace(/ - Topic$/, '');
  const sec = d => { const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(d || ''); return m ? (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0) : 0; };
  // titel, artiest, duur en of het nummer buiten YouTube mag spelen; gewiste en privénummers vallen vanzelf weg
  async function details(ids) {
    if (!ids.length) return [];
    const r = await vraag('videos', { part: 'snippet,contentDetails,status', id: [...new Set(ids)].join(','), maxResults: 50 });
    const M = new Map(r.items.map(v => [v.id, { id: v.id, t: v.snippet.title, a: artiest(v.snippet.channelTitle), d: sec(v.contentDetails.duration), h: beeld(v.snippet.thumbnails), dicht: v.status?.embeddable === false, ...(v.snippet.liveBroadcastContent === 'live' && { live: true, d: 0 }) }]));
    return ids.map(i => M.get(i)).filter(Boolean);
  }

  async function lijsten() {
    const uit = []; let pageToken = '';
    do {
      const r = await vraag('playlists', { part: 'snippet,contentDetails', mine: true, maxResults: 50, ...(pageToken && { pageToken }) });
      for (const p of r.items) if (p.contentDetails.itemCount) uit.push({ id: p.id, n: p.snippet.title, h: beeld(p.snippet.thumbnails), aantal: p.contentDetails.itemCount });
      pageToken = r.nextPageToken;
    } while (pageToken);
    return uit;
  }
  // per 50 nummers een seintje, zodat het begin van een lange lijst er meteen staat
  const HOOGSTENS = 500;
  async function nummers(id, bij = () => {}) {
    const uit = []; let pageToken = '', gezien = 0;
    do {
      const r = await vraag('playlistItems', { part: 'contentDetails', playlistId: id, maxResults: 50, ...(pageToken && { pageToken }) });
      const D = await details(r.items.map(x => x.contentDetails.videoId)); uit.push(...D); gezien += r.items.length; pageToken = r.nextPageToken; bij(D);
    } while (pageToken && gezien < HOOGSTENS);
    return { r: uit, meer: !!pageToken };
  }
  // LM is de lijst met hartjes van YouTube Music. Google beschrijft ze nergens, dus verdwijnt ze ooit, dan nemen we alle video's die je leuk vindt
  async function graag(bij) {
    try { const g = await nummers('LM', bij); if (g.r.length) return g; } catch (e) { if (['login', 'api', 'quota', 'net'].includes(e.code)) throw e; }
    return nummers('LL', bij);
  }
  // een zoekopdracht kost YouTube veel, daarom enkel als je er zelf om vraagt
  async function zoek(q) {
    const r = await vraag('search', { part: 'id', type: 'video', videoCategoryId: 10, videoEmbeddable: true, maxResults: 25, q });
    return details(r.items.map(x => x.id.videoId));
  }
  async function hart(id, aan) {
    await magSchrijven();   // pas bij je eerste hartje vragen we of we iets mogen aanpassen
    await vraag('videos/rate', { id, rating: aan ? 'like' : 'none' }, { method: 'POST' });
  }
  const stuur = (pad, body) => vraag(pad, { part: Object.keys(body).join(',') }, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const magSchrijven = async () => { if (!geldig(SCHRIJF)) await inlog(SCHRIJF); };
  async function voegToe(lijst, id) { await magSchrijven(); await stuur('playlistItems', { snippet: { playlistId: lijst, resourceId: { kind: 'youtube#video', videoId: id } } }); }
  // een nieuwe privélijst; de nummers gaan er één voor één in, want samen kan niet
  async function maakLijst(naam, ids, bij = () => {}) {
    await magSchrijven(); const l = await stuur('playlists', { snippet: { title: naam }, status: { privacyStatus: 'private' } });
    let n = 0; try { for (const id of ids) { await stuur('playlistItems', { snippet: { playlistId: l.id, resourceId: { kind: 'youtube#video', videoId: id } } }); bij(++n); } } catch (e) { e.lijst = l.id; e.gelukt = n; throw e; }
    return l.id;
  }
  async function haal(ids) { const uit = []; for (let i = 0; i < ids.length; i += 50) uit.push(...await details(ids.slice(i, i + 50))); return uit; }
  return { voegToe, maakLijst, haal, klaar, inlog, neem, hervat, geldig, lijsten, nummers, graag, zoek, hart, sec, apiLink: 'https://console.cloud.google.com/apis/library/youtube.googleapis.com?project=' + clientId.split('-')[0] };
};
