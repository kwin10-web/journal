/* Mail: alles tussen Gmail (gmail.js) en het scherm (mail.js). Op een vertrouwd toestel blijven je mails bewaard, zie hierBewaar in mail.js. */
if (parent === window || !parent.journalApp || !parent.journalApp.mail) location.replace('../');   // deze map opent enkel vanuit de journal
window.MailData = (() => {
  const J = parent.journalApp.mail;
  const b64 = s => {
    const t = atob(String(s || '').replace(/-/g, '+').replace(/_/g, '/')), u = new Uint8Array(t.length);
    for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i);
    return u;
  };
  // Gmail geeft bijna altijd UTF-8, ook als de mail iets anders zegt
  const lees = (s, cs) => {
    if (!s) return '';
    const u = b64(s);
    try { return new TextDecoder('utf-8', { fatal: true }).decode(u); } catch {}
    try { return new TextDecoder(cs || 'windows-1252').decode(u); } catch { return new TextDecoder().decode(u); }
  };
  // "Nora Vos <nora@…>, …" wordt [{ n, a }]
  function adressen(s) {
    const uit = [];
    for (const x of String(s || '').match(/(?:"(?:\\.|[^"])*"|<[^>]*>|[^,])+/g) || []) {
      const h = x.match(/<([^>]*)>/), a = (h ? h[1] : x).trim().replace(/^"|"$/g, ''), n = (h ? x.slice(0, h.index) : '').trim().replace(/^["']+|["']+$/g, '').replace(/\\(.)/g, '$1');
      if (a) uit.push({ n: n || a, a });
    }
    return uit;
  }
  const kopje = n => { const w = String(n || '?').replace(/@.*/, '').split(/[\s._-]+/).map(x => (x.match(/[\p{L}\p{N}]/u) || [''])[0]).filter(Boolean); return ((w[0] || '?') + (w.length > 1 ? w[w.length - 1] : '')).toUpperCase(); };
  const plat = h => {
    const d = new DOMParser().parseFromString(String(h || '').replace(/<(div|p|li|br|blockquote|tr|h\d)\b/gi, '\n<$1'), 'text/html');
    d.querySelectorAll('style,script,title').forEach(e => e.remove());
    return d.body.textContent.replace(/[\u200b-\u200f\u034f\ufeff\u00ad]/g, '').replace(/[^\S\n]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  };

  /* html van een ander is nooit te vertrouwen: enkel gekende tags en eigenschappen blijven over.
     Een mail met opmaak komt bovendien in een afgesloten kader waar geen scripts kunnen lopen (zie kader in mail.js). */
  const WEG = 'script,style,iframe,frame,frameset,object,embed,applet,link,meta,base,form,input,button,select,textarea,svg,math,template,noscript,audio,video,source,track,portal,dialog,title';
  const MAG = new Set('href src alt title width height align valign bgcolor color face size cellpadding cellspacing border colspan rowspan dir lang start type style background'.split(' '));
  function schoon(html, stijlblad) {
    const d = new DOMParser().parseFromString(String(html || ''), 'text/html');
    const css = stijlblad ? [...d.querySelectorAll('style')].map(s => s.textContent).join('\n').replace(/<\/?style/gi, '').replace(/@import[^;]*;?/gi, '') : '';
    d.querySelectorAll(WEG).forEach(e => e.remove());
    const w = d.createNodeIterator(d, NodeFilter.SHOW_COMMENT), C = []; while (w.nextNode()) C.push(w.referenceNode); C.forEach(c => c.remove());
    for (const e of d.body.querySelectorAll('*')) {
      for (const { name, value } of [...e.attributes]) {
        const v = value.replace(/[\s\u0000-\u001f]/g, '').toLowerCase();
        if (!(MAG.has(name) || (stijlblad && (name === 'class' || name === 'id')))) e.removeAttribute(name);
        else if (name === 'href' ? !/^(https?:|mailto:|tel:)/.test(v) : name === 'src' || name === 'background' ? !/^(https:|http:|cid:|data:image\/(png|jpe?g|gif|webp);)/.test(v) : name === 'style' && /expression|javascript:|position:(fixed|sticky)/.test(v)) e.removeAttribute(name);
      }
      if (e.tagName === 'A') { e.target = '_blank'; e.rel = 'noopener noreferrer'; }
    }
    return (css ? `<style>${css}</style>` : '') + (stijlblad && d.body.getAttribute('style') ? `<div style="${d.body.getAttribute('style').replace(/"/g, '&quot;')}">${d.body.innerHTML}</div>` : d.body.innerHTML);
  }
  // in een stukje van de app zelf (handtekening, concept, je eigen antwoord): ook geen beelden van buiten
  const veilig = html => { const d = new DOMParser().parseFromString(schoon(html), 'text/html'); d.querySelectorAll('img').forEach(i => { if (!/^data:/.test(i.getAttribute('src') || '')) i.remove(); }); d.querySelectorAll('[style],[background]').forEach(e => { e.removeAttribute('background'); if (/url\(/i.test(e.getAttribute('style') || '')) e.removeAttribute('style'); }); return d.body.innerHTML; };

  /* het nieuwe stuk van een mail, en wat eronder hing van vroeger */
  const KNIP = /^(?:(?:op|on|le|am)\b.{5,300}?(?:schreef|wrote|écrit|schrieb)\b.{0,200}:\s*$|-{2,}\s*(?:original message|oorspronkelijk bericht|oorspronkelijke bericht|doorgestuurd bericht|forwarded message|message d'origine).*$|_{10,}\s*$|(?:van|from|de)\s?:\s.+\n(?:[^\n]*\n){0,2}?(?:verzonden|sent|date|datum|envoyé|aan|to)\s?:)/im;
  function splits(t) {
    t = String(t || '').replace(/\r/g, '').replace(/[\u200b-\u200f\u034f\ufeff\u00ad]/g, '');
    const L = t.replace(/^((?:op|on|le|am)\b[^\n]{5,120})\n([^\n]{0,120}(?:schreef|wrote|écrit|schrieb)[^\n]{0,80}:\s*)$/gim, '$1 $2'), m = L.match(KNIP);
    let i = m && m.index > 0 ? m.index : L.search(/^>.*(?:\n>.*)+/m); if (i <= 0) i = L.length;
    return [L.slice(0, i).trim(), L.slice(i).trim()];
  }

  /* een dag (en uur) in gewone tekst: "donderdag 7 januari om 08u30", "31/12/2026 19:30", "Jan 4, 2027" */
  const MND = { jan: 0, feb: 1, maa: 2, mrt: 2, mar: 2, apr: 3, mei: 4, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, okt: 9, oct: 9, nov: 10, dec: 11 };
  const M = '(jan(?:uari|uary)?|feb(?:ruari|ruary)?|maart|mrt|mar(?:ch)?|apr(?:il)?|mei|may|jun[ie]?|jul[iy]?|aug(?:ustus|ust)?|sep(?:t(?:ember)?)?|okt(?:ober)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?(?![a-zà-ÿ])';
  const WD = '(?:(?:maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag|monday|tuesday|wednesday|thursday|friday|saturday|sunday|ma|di|wo|do|vr|za|zo|mon|tue|wed|thu|fri|sat|sun)\\.?,?\\s+)?';
  const UUR = '(?:[\\s,]*(?:om|vanaf|tegen|rond|tussen|at|from|-|–|\\|)?\\s*(\\d{1,2})\\s?(?:uur|[u:h.]\\s?([0-5]\\d)?(?:\\s?uur)?)(?![\\d/]))?';
  const DATUM = new RegExp(`(?<![\\d/.-])(?:${WD}(\\d{1,2})(?:ste|de|e|st|nd|rd|th)?\\s+(?:of\\s+)?${M}(?:,?\\s+(20\\d\\d))?${UUR}|${WD}${M}\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(20\\d\\d)${UUR}|${WD}(\\d{1,2})[/-](\\d{1,2})[/-](20\\d\\d)${UUR})`, 'gi');
  function datums(tekst, basis) {
    const uit = [], b = new Date(basis || Date.now());
    for (const m of String(tekst || '').matchAll(DATUM)) {
      let d, mn, j, u, q;
      if (m[2]) [d, mn, j, u, q] = [+m[1], MND[m[2].toLowerCase().slice(0, 3)], +m[3] || 0, m[4], m[5]];
      else if (m[6]) [mn, d, j, u, q] = [MND[m[6].toLowerCase().slice(0, 3)], +m[7], +m[8], m[9], m[10]];
      else [d, mn, j, u, q] = [+m[11], +m[12] - 1, +m[13], m[14], m[15]];
      if (!j) { j = b.getFullYear(); if (new Date(j, mn, d) < +b - 60 * 864e5) j++; }
      const x = new Date(j, mn, d); if (x.getMonth() !== mn || x.getDate() !== d) continue;
      uit.push({ i: m.index, n: m[0].trimEnd().length, d: x, u: u != null && +u < 24 ? String(u).padStart(2, '0') + 'u' + (q || '00') : '' });
    }
    return uit;
  }
  // winkels, hotels en ticketsites zetten de dag vaak in een verborgen stukje bij de mail
  function dagUitHtml(html) {
    const d = new DOMParser().parseFromString(String(html || ''), 'text/html'), R = /^(startDate|startTime|checkinTime|checkinDate|departureTime|departureDate|expectedArrivalFrom|expectedArrivalUntil|pickupTime)$/, uit = [];
    const loop = o => { if (Array.isArray(o)) o.forEach(loop); else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (R.test(k) && typeof v === 'string') uit.push(v); else loop(v); } };
    for (const s of d.querySelectorAll('script[type="application/ld+json"]')) { try { loop(JSON.parse(s.textContent)); } catch {} }
    for (const e of d.querySelectorAll('[itemprop]')) if (R.test(e.getAttribute('itemprop'))) uit.push(e.getAttribute('content') || e.getAttribute('datetime') || '');
    for (const v of uit) { const m = v.match(/^(20\d\d)-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?/); if (m) return { d: new Date(+m[1], +m[2] - 1, +m[3]), u: m[4] && m[4] + m[5] !== '0000' ? m[4] + 'u' + m[5] : '' }; }
    return null;
  }

  const roep = (wat, o) => J.roep(wat, o);
  return { J, roep, b64, lees, adressen, kopje, plat, schoon, veilig, splits, datums, dagUitHtml };
})();
