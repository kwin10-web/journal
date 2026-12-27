/* Mail – het script achter de map Mail in je journal.
   Het staat los van je Journal-script en heeft een eigen link: zet je dit script uit, dan ziet de app geen enkele mail meer.
   1. Ga naar script.google.com → Nieuw project, noem het "Mail", en plak dit hele bestand erin.
   2. Links bij "Services" (+): voeg "Gmail API" toe.
   3. Kies bovenaan de functie "installeer" en klik op Uitvoeren. Geef de gevraagde toestemming.
   4. Implementeren → Nieuwe implementatie → type Web-app, uitvoeren als "ik", toegang "iedereen" → Implementeren.
   5. Kies bovenaan de functie "appLink", klik op Uitvoeren en plak de link uit het logboek in de app (Mail).
   De sleutel in die link houdt anderen buiten. Deel ze met niemand: wie de link heeft, kan je mails lezen en versturen. */
const LABELS = { actie: 'actie', opv: 'opvolgen', lijst: 'leeslijst' };   // je eigen labels in Gmail
const IMPORT_MAP = '_Import';   // de map in je Drive voor bestelbons en andere bijlagen
const API = 'https://gmail.googleapis.com/';

function installeer() {
  GmailApp.getInboxUnreadCount(); DriveApp.getRootFolder(); ScriptApp.getProjectTriggers();   // zo vraagt Google meteen alle toestemmingen
  labels_();
  console.log('Klaar, en ' + sendAs_().sendAsEmail + ' is gekoppeld. Ga verder met stap 4.');
}
function appLink() {
  const props = PropertiesService.getScriptProperties();
  let k = props.getProperty('MAIL_KEY');
  if (!k) { k = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, ''); props.setProperty('MAIL_KEY', k); }
  const url = ScriptApp.getService().getUrl();
  if (url && /\/exec$/.test(url)) console.log('Plak deze link in de app (Mail):\n' + url + '?k=' + k);
  else console.log('Neem de link van je web-app (Implementeren, Implementaties beheren; ze eindigt op /exec) en plak dit er meteen achter:\n?k=' + k);
}
// link gelekt of een toestel kwijt? Voer dit uit en daarna appLink: de oude link werkt dan niet meer
function nieuweSleutel() { PropertiesService.getScriptProperties().deleteProperty('MAIL_KEY'); appLink(); }

function doGet() { return uit_({ error: 'post' }); }
function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (x) { return uit_({ error: 'vraag' }); }
  const k = PropertiesService.getScriptProperties().getProperty('MAIL_KEY');
  if (!k || b.k !== k) return uit_({ error: 'sleutel' });
  if (!Object.prototype.hasOwnProperty.call(DOE, b.wat)) return uit_({ error: 'onbekend' });
  try { return uit_(DOE[b.wat](b)); } catch (x) { return uit_({ error: 'mail', fout: String(x.message || x).slice(0, 300) }); }
}
const uit_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

/* --- Gmail --- */
function vraag_(pad, o) {
  return Object.assign({ url: API + pad, muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } },
    o && o.json ? { method: o.method || 'post', contentType: 'application/json', payload: JSON.stringify(o.json) } : o || {});
}
// alles tegelijk, in groepjes; wat Google even te snel vindt, gaat opnieuw
function samen_(vragen, mag404) {
  const uit = new Array(vragen.length);
  let open = vragen.map((v, i) => i);
  for (let ronde = 0; open.length && ronde < 5; ronde++) {
    if (ronde) Utilities.sleep(400 * Math.pow(2, ronde));
    const later = [];
    for (let i = 0; i < open.length; i += 40) {
      const deel = open.slice(i, i + 40);
      UrlFetchApp.fetchAll(deel.map(n => vragen[n])).forEach((r, q) => {
        const c = r.getResponseCode(), t = r.getContentText();
        if (c < 300) uit[deel[q]] = t ? JSON.parse(t) : {};
        else if (c === 429 || c >= 500 || (c === 403 && /rateLimit|quota/i.test(t))) later.push(deel[q]);
        else if (c === 404 && mag404) uit[deel[q]] = null;
        else throw new Error(/has not been used|is disabled/.test(t) ? 'de Gmail API staat nog niet aan (Services, +, Gmail API)' : 'Gmail ' + c + ' ' + ((t.match(/"message":\s*"([^"]+)/) || [])[1] || ''));
      });
    }
    open = later;
  }
  if (open.length) throw new Error('Gmail heeft het even te druk');
  return uit;
}
const een_ = (pad, o) => samen_([vraag_(pad, o)])[0];
const q_ = o => Object.keys(o).filter(k => o[k] != null && o[k] !== '').map(k => k + '=' + encodeURIComponent(o[k])).join('&');
function labels_() {
  const cache = CacheService.getScriptCache(), c = cache.get('labels');
  if (c) return JSON.parse(c);
  const er = een_('gmail/v1/users/me/labels').labels, uit = {};
  Object.keys(LABELS).forEach(k => {
    const l = er.find(x => x.name.toLowerCase() === LABELS[k].toLowerCase());
    uit[k] = (l || een_('gmail/v1/users/me/labels', { json: { name: LABELS[k] } })).id;
  });
  cache.put('labels', JSON.stringify(uit), 21600);
  return uit;
}
function sendAs_() { const L = een_('gmail/v1/users/me/settings/sendAs').sendAs; return L.find(x => x.isDefault) || L[0]; }

const DELEN = 'filename,mimeType,partId,headers,body(size,attachmentId)';
const VELDEN = 'id,messages(id,labelIds,snippet,internalDate,payload(mimeType,filename,headers,body(size,attachmentId),parts(' + DELEN + ',parts(' + DELEN + ',parts(' + DELEN + ')))))';
const kop_ = (p, n) => { const h = ((p && p.headers) || []).find(x => x.name.toLowerCase() === n); return h ? h.value : ''; };
function bijlagen_(msg) {
  const uit = [];
  const loop = p => {
    if (!p) return;
    if (p.body && p.body.attachmentId) uit.push({ msg: msg.id, deel: p.partId, n: p.filename || '', type: p.mimeType, maat: p.body.size || 0, cid: kop_(p, 'content-id').replace(/[<>]/g, ''), los: !/^inline/i.test(kop_(p, 'content-disposition')) });
    (p.parts || []).forEach(loop);
  };
  loop(msg.payload);
  return uit;
}
const bericht_ = m => ({
  id: m.id, ts: +m.internalDate, van: kop_(m.payload, 'from'), aan: kop_(m.payload, 'to'), cc: kop_(m.payload, 'cc'), antw: kop_(m.payload, 'reply-to'), ond: kop_(m.payload, 'subject'),
  ik: (m.labelIds || []).indexOf('SENT') >= 0, bulk: !!kop_(m.payload, 'list-unsubscribe'), labels: m.labelIds || [], stuk: m.snippet || '', bij: bijlagen_(m),
});
function gesprekken_(ids) {
  const lb = labels_();
  return samen_(ids.map(id => vraag_('gmail/v1/users/me/threads/' + id + '?' + q_({ format: 'full', fields: VELDEN }))), true).filter(t => t && t.messages).map(t => {
    const B = t.messages.filter(m => !(m.labelIds || []).some(l => l === 'DRAFT' || l === 'TRASH' || l === 'SPAM')).map(bericht_), al = {};
    B.forEach(b => b.labels.forEach(l => { al[l] = 1; }));
    const map = Object.keys(lb).find(k => al[lb[k]]) || (al.INBOX ? 'in' : B.every(b => b.ik) ? 'uit' : 'arch');
    const rest = map === 'in' && (al.CATEGORY_PROMOTIONS || al.CATEGORY_SOCIAL || al.CATEGORY_FORUMS || (al.CATEGORY_UPDATES && B.some(b => b.bulk)));
    B.forEach(b => { delete b.labels; });
    return { id: t.id, map: rest ? 'rest' : map, nieuw: !!al.UNREAD, msgs: B };
  }).filter(t => t.msgs.length);
}
function lijst_(q, max, blad) {
  const r = een_('gmail/v1/users/me/threads?' + q_({ q: q, maxResults: max, pageToken: blad }));
  return { mails: gesprekken_((r.threads || []).map(t => t.id)), volgende: r.nextPageToken || '' };
}
const GEEN = () => Object.keys(LABELS).map(k => '-label:' + LABELS[k].replace(/[\s\/]/g, '-')).join(' ');
const ARCHIEF = () => '-in:inbox -in:sent -in:drafts -in:chats ' + GEEN();

/* --- tekst van een mail: enkel de tekst en de opmaak, geen bijlagen --- */
function tekst_(m) {
  const uit = { id: m.id };
  const loop = p => {
    if (!p) return;
    const d = p.body && p.body.data, cs = (kop_(p, 'content-type').match(/charset="?([^";\s]+)/i) || [])[1] || 'utf-8';
    if (d && !p.filename && p.mimeType === 'text/plain' && !uit.t) { uit.t = d; uit.tc = cs; }
    if (d && !p.filename && p.mimeType === 'text/html' && !uit.h) { uit.h = d; uit.hc = cs; }
    (p.parts || []).forEach(loop);
  };
  loop(m.payload);
  return uit;
}
function bytes_(msg, deel) {   // de code van een bijlage verandert telkens, het nummer van het deel niet
  const m = een_('gmail/v1/users/me/messages/' + id_(msg) + '?format=full&fields=payload');
  let p = null;
  const zoek = x => { if (x.partId === deel && x.body) p = x; (x.parts || []).forEach(zoek); };
  zoek(m.payload);
  if (!p) throw new Error('bijlage niet gevonden');
  const data = p.body.data || een_('gmail/v1/users/me/messages/' + id_(msg) + '/attachments/' + p.body.attachmentId).data;
  return { data: data, type: p.mimeType || 'application/octet-stream', n: p.filename || 'bijlage' };
}
function id_(x) { if (!/^[a-z0-9_-]{6,80}$/i.test(String(x))) throw new Error('id'); return x; }

/* --- versturen --- */
const b64Lijn_ = s => s.replace(/.{76}/g, '$&\r\n');
const woord_ = s => { s = String(s || '').replace(/[\r\n]+/g, ' '); return /^[\x20-\x7e]*$/.test(s) ? s : (s.match(/[\s\S]{1,14}/gu) || []).map(x => '=?UTF-8?B?' + Utilities.base64Encode(x, Utilities.Charset.UTF_8) + '?=').join('\r\n '); };
function adres_(a) {
  const adr = String((a && a.a) || '').replace(/[\r\n<>\s]/g, ''), n = String((a && a.n) || '').replace(/["\\\r\n]/g, '');
  if (!/^[^@,;]+@[^@,;]+$/.test(adr)) throw new Error('"' + (n || adr) + '" heeft geen geldig adres');
  return n && n !== adr ? (/^[\x20-\x7e]*$/.test(n) ? '"' + n + '"' : woord_(n)) + ' <' + adr + '>' : adr;
}
const rij_ = L => (L || []).map(adres_).join(',\r\n ');
function mime_(b, los) {   // los: een concept mag nog geen (geldige) ontvanger hebben
  const van = sendAs_(), H = [], R = L => los ? (L || []).filter(a => /@/.test((a && a.a) || '')) : L;
  H.push('From: ' + adres_({ a: van.sendAsEmail, n: van.displayName }));
  [['To', b.aan], ['Cc', b.cc], ['Bcc', b.bcc]].forEach(x => { const L = R(x[1]); if (L && L.length) H.push(x[0] + ': ' + rij_(L)); });
  H.push('Subject: ' + woord_(b.ond), 'MIME-Version: 1.0');
  if (b.op) {
    const o = een_('gmail/v1/users/me/messages/' + id_(b.op) + '?format=metadata&metadataHeaders=Message-ID&metadataHeaders=References'), mid = kop_(o.payload, 'message-id');
    if (mid) H.push('In-Reply-To: ' + mid, 'References: ' + (kop_(o.payload, 'references') + ' ' + mid).trim().replace(/\s+/g, '\r\n '));
  }
  const g = 'mail' + Utilities.getUuid().replace(/-/g, ''), t = (type, s) => 'Content-Type: ' + type + '; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n' + b64Lijn_(Utilities.base64Encode(s || '', Utilities.Charset.UTF_8));
  const alt = 'Content-Type: multipart/alternative; boundary="' + g + 'a"\r\n\r\n--' + g + 'a\r\n' + t('text/plain', b.tekst) + '\r\n--' + g + 'a\r\n' + t('text/html', b.html) + '\r\n--' + g + 'a--';
  const bij = (b.bij || []).map(x => x.msg ? (d => ({ n: x.n || d.n, type: d.type, b64: Utilities.base64Encode(Utilities.base64DecodeWebSafe(d.data)) }))(bytes_(x.msg, x.deel)) : x);
  if (!bij.length) return H.join('\r\n') + '\r\n' + alt;
  return H.join('\r\n') + '\r\nContent-Type: multipart/mixed; boundary="' + g + 'm"\r\n\r\n--' + g + 'm\r\n' + alt + bij.map(x => {
    const n = String(x.n || 'bijlage').replace(/["\\\r\n]/g, ''), type = /^[\w.+-]+\/[\w.+-]+$/.test(x.type || '') ? x.type : 'application/octet-stream';
    return '\r\n--' + g + 'm\r\nContent-Type: ' + type + '\r\nContent-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename="' + n.replace(/[^\x20-\x7e]/g, '_') + '"; filename*=UTF-8\'\'' + encodeURIComponent(n) + '\r\n\r\n' + b64Lijn_(x.b64);
  }).join('') + '\r\n--' + g + 'm--';
}
function op_(pad, meta, mime, method) {
  const g = 'op' + Utilities.getUuid().replace(/-/g, '');
  return een_('upload/gmail/v1/users/me/' + pad + '?uploadType=multipart', { method: method || 'post', contentType: 'multipart/related; boundary=' + g,
    payload: '--' + g + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify(meta) + '\r\n--' + g + '\r\nContent-Type: message/rfc822\r\n\r\n' + mime + '\r\n--' + g + '--' });
}
function concept_(b) {
  const meta = { message: b.gesprek ? { threadId: id_(b.gesprek) } : {} }, mime = mime_(b, true);
  if (b.concept) { try { return op_('drafts/' + id_(b.concept), meta, mime, 'put').id; } catch (x) { if (!/Gmail 404/.test(x.message)) throw x; } }
  return op_('drafts', meta, mime).id;
}
const later_ = L => { const p = PropertiesService.getScriptProperties(); if (L) p.setProperty('LATER', JSON.stringify(L)); return L || JSON.parse(p.getProperty('LATER') || '[]'); };
function wekker_() {
  ScriptApp.getProjectTriggers().forEach(t => { if (t.getHandlerFunction() === 'verstuurLater') ScriptApp.deleteTrigger(t); });
  const L = later_(); if (L.length) ScriptApp.newTrigger('verstuurLater').timeBased().at(new Date(Math.max(Date.now() + 60000, Math.min.apply(null, L.map(x => x.om))))).create();
}
function metSlot_(f) { const s = LockService.getScriptLock(); s.waitLock(20000); try { return f(); } finally { s.releaseLock(); } }
function verstuurLater() {
  metSlot_(() => {
    later_().filter(x => x.om <= Date.now() + 90000).forEach(x => {
      later_(later_().filter(y => y.id !== x.id));   // eerst van de lijst, zodat een mail nooit twee keer vertrekt
      try { een_('gmail/v1/users/me/drafts/send', { json: { id: x.id } }); } catch (e) { console.warn('Niet verstuurd, staat nog bij je concepten: ' + e.message); }
    });
    wekker_();
  });
}

/* --- wat de app kan vragen --- */
const DOE = {
  start: () => {
    const s = sendAs_(), uit = { wie: s.sendAsEmail, naam: s.displayName || '', hand: s.signature || '' };
    const Q = { in: 'in:inbox ' + GEEN() }; Object.keys(LABELS).forEach(k => { Q[k] = 'label:' + LABELS[k].replace(/[\s\/]/g, '-'); });
    const K = Object.keys(Q), L = samen_(K.map(k => vraag_('gmail/v1/users/me/threads?' + q_({ q: Q[k], maxResults: k === 'in' ? 60 : 40 })))), ids = {};
    L.forEach(r => (r.threads || []).forEach(t => { ids[t.id] = 1; }));
    uit.mails = gesprekken_(Object.keys(ids));
    const later = later_().map(x => x.id), D = (een_('gmail/v1/users/me/drafts?maxResults=15').drafts || []).filter(d => later.indexOf(d.id) < 0);
    uit.concepten = samen_(D.map(d => vraag_('gmail/v1/users/me/drafts/' + d.id + '?format=full')), true).filter(Boolean).map(d => Object.assign(tekst_(d.message),
      { concept: d.id, ts: +d.message.internalDate || 0, gesprek: d.message.threadId, aan: kop_(d.message.payload, 'to'), cc: kop_(d.message.payload, 'cc'), bcc: kop_(d.message.payload, 'bcc'), ond: kop_(d.message.payload, 'subject'), bij: bijlagen_(d.message).length }));
    return uit;
  },
  // archief (ook per afzender), verzonden of zoeken; blad = de volgende bladzijde
  lijst: b => lijst_(b.map === 'uit' ? 'in:sent' : b.map === 'zoek' ? String(b.q || '') + ' -in:drafts -in:chats' : ARCHIEF() + (b.afz ? ' from:(' + String(b.afz).replace(/[()"{}]/g, '') + ')' : ''), 30, b.blad),
  // wie er het vaakst in je recente archief staat
  afzenders: () => {
    const cache = CacheService.getScriptCache(), c = cache.get('afzenders'); if (c) return JSON.parse(c);
    const r = een_('gmail/v1/users/me/messages?' + q_({ q: ARCHIEF(), maxResults: 400 })), T = {};
    samen_((r.messages || []).map(m => vraag_('gmail/v1/users/me/messages/' + m.id + '?format=metadata&metadataHeaders=From&fields=payload/headers')), true).forEach(m => {
      const v = m && kop_(m.payload, 'from'); if (!v) return;
      const a = (v.match(/<([^>]+)>/) || [0, v])[1].trim().toLowerCase(); (T[a] = T[a] || { a: a, van: v, c: 0 }).c++;
    });
    const uit = { afz: Object.keys(T).map(a => T[a]).sort((x, y) => y.c - x.c).slice(0, 200) };
    try { cache.put('afzenders', JSON.stringify(uit), 3600); } catch (x) {}
    return uit;
  },
  tekst: b => ({ msgs: samen_((b.ids || []).slice(0, 40).map(i => vraag_('gmail/v1/users/me/messages/' + id_(i) + '?format=full')), true).filter(Boolean).map(tekst_) }),
  bijlage: b => bytes_(b.msg, String(b.deel)),
  // items: [{ id, naar, nieuw }] ; naar = in, actie, opv, lijst of arch (leeg: enkel gelezen of ongelezen)
  zet: b => {
    const lb = labels_();
    samen_((b.items || []).slice(0, 200).map(x => {
      const erbij = [], weg = [];
      if (x.naar) {
        if (['in', 'arch'].indexOf(x.naar) < 0 && !lb[x.naar]) throw new Error('map');
        (x.naar === 'in' ? erbij : weg).push('INBOX');
        Object.keys(lb).forEach(k => (k === x.naar ? erbij : weg).push(lb[k]));
      }
      if (x.nieuw != null) (x.nieuw ? erbij : weg).push('UNREAD');
      return vraag_('gmail/v1/users/me/threads/' + id_(x.id) + '/modify', { json: { addLabelIds: erbij, removeLabelIds: weg } });
    }), true);
    return { ok: true };
  },
  stuur: b => {
    if (!(b.aan || []).length) throw new Error('geen ontvanger');
    if (b.later) {
      return metSlot_(() => { const id = concept_(b); later_(later_().filter(x => x.id !== id).concat({ id: id, om: +b.later })); wekker_(); return { later: id }; });
    }
    const r = op_('messages/send', b.gesprek ? { threadId: id_(b.gesprek) } : {}, mime_(b));
    if (b.concept) { try { een_('gmail/v1/users/me/drafts/' + id_(b.concept), { method: 'delete' }); } catch (x) {} }
    return { id: r.id, gesprek: r.threadId };
  },
  laterWeg: b => metSlot_(() => { later_(later_().filter(x => x.id !== b.id)); wekker_(); return { concept: b.id }; }),
  concept: b => ({ concept: concept_(b) }),
  conceptWeg: b => { samen_([vraag_('gmail/v1/users/me/drafts/' + id_(b.concept), { method: 'delete' })], true); return { ok: true }; },
  // een bijlage, of de mail zelf als pdf, in de map _Import op je Drive
  importeer: b => {
    const it = DriveApp.getRootFolder().getFoldersByName(IMPORT_MAP), map = it.hasNext() ? it.next() : DriveApp.getRootFolder().createFolder(IMPORT_MAP), merk = 'mail ' + id_(b.msg) + ' ' + (b.deel || 'pdf');
    const fs = map.getFiles(); while (fs.hasNext()) { const f = fs.next(); if (f.getDescription() === merk) return { id: f.getId(), al: true, naam: f.getName() }; }
    let blob;
    if (b.deel) { const d = bytes_(b.msg, String(b.deel)); blob = Utilities.newBlob(Utilities.base64DecodeWebSafe(d.data), d.type, d.n); }
    else blob = Utilities.newBlob(String(b.html || ''), 'text/html', 'mail.html').getAs('application/pdf').setName(String(b.naam || 'mail').replace(/[\\\/:*?"<>|]/g, '-').slice(0, 120) + '.pdf');
    const f = map.createFile(blob); f.setDescription(merk);
    return { id: f.getId(), naam: f.getName() };
  },
  importWeg: b => {   // enkel wat de app er zelf in zette, en naar de prullenbak
    const f = DriveApp.getFileById(id_(b.id)); if (!/^mail /.test(f.getDescription() || '')) throw new Error('niet van de app');
    f.setTrashed(true); return { ok: true };
  },
};
