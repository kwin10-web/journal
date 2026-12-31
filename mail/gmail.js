/* Mail: praat rechtstreeks met Gmail en Drive, met de tijdelijke toegang die je bij het inloggen gaf.
   Draait in de journal zelf (niet in het webframe), zodat een mail ook nog vertrekt als je Mail net sluit.
   token(nieuw) geeft de toegang; nieuw = de vorige werd geweigerd. Er wordt hier niets bewaard (dat doet mail.js, zie hierBewaar). */
window.MailGmail = token => {
  const LABELS = { actie: 'actie', opv: 'opvolgen', lijst: 'leeslijst' }; // je eigen labels in Gmail
  const IMPORT_MAP = '_Import'; // de map in je Drive voor bestelbons en andere bijlagen
  const ME = 'https://gmail.googleapis.com/gmail/v1/users/me/',
    OP = 'https://gmail.googleapis.com/upload/gmail/v1/users/me/',
    DRIVE = 'https://www.googleapis.com/drive/v3/files',
    DRIVE_OP = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name';
  const wacht = ms => new Promise(r => setTimeout(r, ms));
  const q_ = o =>
    Object.keys(o)
      .filter(k => o[k] != null && o[k] !== '')
      .map(k => k + '=' + encodeURIComponent(o[k]))
      .join('&');
  const id_ = x => {
    if (!/^[a-z0-9_-]{6,80}$/i.test(String(x))) throw new Error('id');
    return x;
  };
  const uuid = () => crypto.randomUUID().replace(/-/g, '');

  // één vraag aan Google; wat even te snel gaat, gaat opnieuw. mag404: dan komt er null terug
  async function haal(url, o = {}, soort = 'json', mag404 = false) {
    let vers = false;
    for (let ronde = 0; ; ronde++) {
      const t = await token(vers);
      const kop = { Authorization: 'Bearer ' + t, ...(o.type ? { 'Content-Type': o.type } : o.json ? { 'Content-Type': 'application/json' } : {}) };
      let r;
      try {
        r = await fetch(url, {
          method: o.method || (o.json || o.body ? 'POST' : 'GET'),
          headers: kop,
          body: o.json ? JSON.stringify(o.json) : o.body,
          signal: AbortSignal.timeout(120000),
          cache: 'no-store',
          referrerPolicy: 'no-referrer',
        });
      } catch (e) {
        throw new Error(e.name === 'TimeoutError' ? 'Google antwoordt niet' : 'geen verbinding met Google');
      }
      if (r.ok) return r.status === 204 ? {} : soort === 'blob' ? r.blob() : r.text().then(x => (x ? JSON.parse(x) : {}));
      const tekst = await r.text(),
        wat = (tekst.match(/"message":\s*"([^"]+)/) || [])[1] || '';
      if (r.status === 401 && !vers) {
        vers = t;
        continue;
      }
      if (r.status === 404 && mag404) return null;
      // versturen zelf nooit herhalen na een storing: ze kan al vertrokken zijn
      const druk = r.status === 429 || (r.status === 403 && /rateLimit|userRateLimit|RATE_LIMIT/i.test(tekst));
      if ((druk || (r.status >= 500 && !o.een)) && ronde < 5) {
        await wacht(500 * 2 ** ronde + Math.random() * 300);
        continue;
      }
      if (/has not been used|is disabled|SERVICE_DISABLED/.test(tekst))
        throw Object.assign(new Error('de Gmail API staat nog niet aan in Google Cloud'), { code: 'api', url: (tekst.match(/https:\/\/console\.[a-z.]+\/apis\/api\/[^\s"\\]+/) || [])[0] });
      if (r.status === 403 && /insufficient|SCOPE/i.test(tekst)) throw Object.assign(new Error('Mail heeft nog geen toegang tot je Gmail'), { code: 'login' });
      throw new Error(druk ? 'Google heeft het even te druk' : 'Google ' + r.status + (wat ? ', ' + wat.slice(0, 160) : ''));
    }
  }
  // veel vragen tegelijk, maar niet meer dan zestien samen
  async function samen(L, f) {
    const uit = new Array(L.length);
    let i = 0,
      stuk = false;
    await Promise.all(
      Array.from({ length: Math.min(16, L.length) }, async () => {
        while (i < L.length && !stuk) {
          const n = i++;
          try {
            uit[n] = await f(L[n]);
          } catch (e) {
            stuk = true;
            throw e;
          }
        }
      }),
    );
    return uit;
  }
  // iets wat zelden verandert, één keer ophalen
  const eens = (f, ms) => {
    let p = null,
      t = 0;
    const g = () => {
      if (!p || Date.now() - t > ms) {
        t = Date.now();
        p = f();
        p.catch(() => (p = null));
      }
      return p;
    };
    g.vergeet = () => (p = null);
    return g;
  };

  const labels = eens(async () => {
    const er = (await haal(ME + 'labels')).labels || [],
      uit = {};
    for (const k in LABELS) {
      const l = er.find(x => x.name.toLowerCase() === LABELS[k]);
      uit[k] = (l || (await haal(ME + 'labels', { json: { name: LABELS[k] } }))).id;
    }
    return uit;
  }, 6 * 36e5);
  const afzender = eens(async () => {
    const L = (await haal(ME + 'settings/sendAs')).sendAs;
    return L.find(x => x.isDefault) || L[0];
  }, 10 * 6e4);

  const DELEN = 'filename,mimeType,partId,headers,body(size,attachmentId)';
  const VELDEN = `id,messages(id,labelIds,snippet,internalDate,payload(mimeType,filename,headers,body(size,attachmentId),parts(${DELEN},parts(${DELEN},parts(${DELEN})))))`;
  const kop = (p, n) => ((p && p.headers) || []).find(x => x.name.toLowerCase() === n)?.value || '';
  const door = (p, f) => {
    if (!p) return;
    f(p);
    (p.parts || []).forEach(x => door(x, f));
  };
  function bijlagen(m) {
    const uit = [];
    door(m.payload, p => {
      if (p.body?.attachmentId)
        uit.push({
          msg: m.id,
          deel: p.partId,
          n: p.filename || '',
          type: p.mimeType,
          maat: p.body.size || 0,
          cid: kop(p, 'content-id').replace(/[<>]/g, ''),
          los: !/^inline/i.test(kop(p, 'content-disposition')),
        });
    });
    return uit;
  }
  const bericht = m => ({
    id: m.id,
    ts: +m.internalDate,
    van: kop(m.payload, 'from'),
    aan: kop(m.payload, 'to'),
    cc: kop(m.payload, 'cc'),
    antw: kop(m.payload, 'reply-to'),
    ond: kop(m.payload, 'subject'),
    ik: (m.labelIds || []).includes('SENT'),
    bulk: !!kop(m.payload, 'list-unsubscribe'),
    stuk: m.snippet || '',
    bij: bijlagen(m),
  });
  async function gesprekken(ids) {
    const lb = await labels(),
      T = await samen(ids, id => haal(ME + 'threads/' + id + '?' + q_({ format: 'full', fields: VELDEN }), {}, 'json', true));
    return T.filter(t => t && t.messages)
      .map(t => {
        const M = t.messages.filter(m => !(m.labelIds || []).some(l => l === 'DRAFT' || l === 'TRASH' || l === 'SPAM')),
          al = new Set(M.flatMap(m => m.labelIds || [])),
          B = M.map(bericht);
        const map = Object.keys(lb).find(k => al.has(lb[k])) || (al.has('INBOX') ? 'in' : B.every(b => b.ik) ? 'uit' : 'arch');
        const rest = map === 'in' && (['PROMOTIONS', 'SOCIAL', 'FORUMS'].some(c => al.has('CATEGORY_' + c)) || (al.has('CATEGORY_UPDATES') && B.some(b => b.bulk)));
        return { id: t.id, map: rest ? 'rest' : map, nieuw: al.has('UNREAD'), msgs: B };
      })
      .filter(t => t.msgs.length);
  }
  async function lijst(q, max, blad) {
    const r = await haal(ME + 'threads?' + q_({ q, maxResults: max, pageToken: blad }));
    return { mails: await gesprekken((r.threads || []).map(t => t.id)), volgende: r.nextPageToken || '' };
  }
  const GEEN = Object.values(LABELS)
      .map(l => '-label:' + l)
      .join(' '),
    ARCHIEF = '-in:inbox -in:sent -in:drafts -in:chats ' + GEEN;

  /* tekst van een mail: enkel de tekst en de opmaak, geen bijlagen */
  function tekst(m) {
    const uit = { id: m.id };
    door(m.payload, p => {
      const d = p.body?.data;
      if (!d || p.filename) return;
      const cs = (kop(p, 'content-type').match(/charset="?([^";\s]+)/i) || [])[1] || 'utf-8';
      if (p.mimeType === 'text/plain' && !uit.t) Object.assign(uit, { t: d, tc: cs });
      if (p.mimeType === 'text/html' && !uit.h) Object.assign(uit, { h: d, hc: cs });
    });
    return uit;
  }
  // de code van een bijlage verandert telkens, het nummer van het deel niet
  async function bytes(msg, deel) {
    const m = await haal(ME + 'messages/' + id_(msg) + '?format=full&fields=payload');
    let p = null;
    door(m.payload, x => {
      if (x.partId === deel && x.body) p = x;
    });
    if (!p) throw new Error('bijlage niet gevonden');
    const data = p.body.data || (await haal(ME + 'messages/' + id_(msg) + '/attachments/' + p.body.attachmentId)).data;
    return { data, type: p.mimeType || 'application/octet-stream', n: p.filename || 'bijlage' };
  }

  /* versturen */
  const b64 = s => {
    const u = new TextEncoder().encode(s || '');
    let t = '';
    for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode(...u.subarray(i, i + 8192));
    return btoa(t);
  };
  const gewoon = s => {
    s = s.replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '');
    return s + '='.repeat((4 - (s.length % 4)) % 4);
  };
  const regels = s => s.replace(/.{76}/g, '$&\r\n');
  const ascii = s => /^[\x20-\x7e]*$/.test(s);
  const woord = s => {
    s = String(s || '').replace(/[\r\n]+/g, ' ');
    return ascii(s) ? s : (s.match(/[\s\S]{1,14}/gu) || []).map(x => '=?UTF-8?B?' + b64(x) + '?=').join('\r\n ');
  };
  function adres(a) {
    const adr = String(a?.a || '').replace(/[\r\n<>\s]/g, ''),
      n = String(a?.n || '').replace(/["\\\r\n]/g, '');
    if (!/^[^@,;]+@[^@,;]+$/.test(adr)) throw new Error('"' + (n || adr) + '" heeft geen geldig adres');
    return n && n !== adr ? (ascii(n) ? '"' + n + '"' : woord(n)) + ' <' + adr + '>' : adr;
  }
  // los: een concept mag nog geen (geldige) ontvanger hebben
  async function mime(b, los) {
    const van = await afzender(),
      H = ['From: ' + adres({ a: van.sendAsEmail, n: van.displayName })];
    for (const [k, L0] of [
      ['To', b.aan],
      ['Cc', b.cc],
      ['Bcc', b.bcc],
    ]) {
      const L = (L0 || []).filter(a => !los || /^[^@,;\s]+@[^@,;\s]+$/.test(a?.a || ''));
      if (L.length) H.push(k + ': ' + L.map(adres).join(',\r\n '));
    }
    H.push('Subject: ' + woord(b.ond), 'MIME-Version: 1.0');
    if (b.op) {
      const o = await haal(ME + 'messages/' + id_(b.op) + '?format=metadata&metadataHeaders=Message-ID&metadataHeaders=References'),
        mid = kop(o.payload, 'message-id');
      if (mid) H.push('In-Reply-To: ' + mid, 'References: ' + (kop(o.payload, 'references') + ' ' + mid).trim().replace(/\s+/g, '\r\n '));
    }
    const g = 'mail' + uuid(),
      t = (type, s) => `Content-Type: ${type}; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${regels(b64(s))}`;
    const alt = `Content-Type: multipart/alternative; boundary="${g}a"\r\n\r\n--${g}a\r\n${t('text/plain', b.tekst)}\r\n--${g}a\r\n${t('text/html', b.html)}\r\n--${g}a--`;
    const bij = await samen(b.bij || [], async x => {
      if (!x.msg) return x;
      const d = await bytes(x.msg, x.deel);
      return { n: x.n || d.n, type: d.type, b64: gewoon(d.data) };
    });
    if (!bij.length) return H.join('\r\n') + '\r\n' + alt;
    const stukken = bij.map(x => {
      const n = String(x.n || 'bijlage').replace(/["\\\r\n]/g, ''),
        type = /^[\w.+-]+\/[\w.+-]+$/.test(x.type || '') ? x.type : 'application/octet-stream';
      return `\r\n--${g}m\r\nContent-Type: ${type}\r\nContent-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename="${n.replace(/[^\x20-\x7e]/g, '_')}"; filename*=UTF-8''${encodeURIComponent(n)}\r\n\r\n${regels(x.b64)}`;
    });
    return `${H.join('\r\n')}\r\nContent-Type: multipart/mixed; boundary="${g}m"\r\n\r\n--${g}m\r\n${alt}${stukken.join('')}\r\n--${g}m--`;
  }
  const pakje = (meta, type, inhoud) => {
    const g = 'op' + uuid();
    return {
      type: 'multipart/related; boundary=' + g,
      body: new Blob([`--${g}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${g}\r\nContent-Type: ${type}\r\n\r\n`, inhoud, `\r\n--${g}--`]),
    };
  };
  const op = (pad, meta, m, o) => haal(OP + pad + '?uploadType=multipart', { ...pakje(meta, 'message/rfc822', m), ...o }, 'json', !!(o && o.method));
  async function concept(b) {
    const meta = { message: b.gesprek ? { threadId: id_(b.gesprek) } : {} },
      m = await mime(b, true);
    const r = b.concept && (await op('drafts/' + id_(b.concept), meta, m, { method: 'PUT' })); // intussen weg in Gmail? dan een nieuw
    return (r || (await op('drafts', meta, m))).id;
  }
  const conceptWeg = id => haal(ME + 'drafts/' + id_(id), { method: 'DELETE' }, 'json', true);

  /* Import op Drive */
  const importMap = eens(async () => {
    const f = (await haal(DRIVE + '?' + q_({ q: `name='${IMPORT_MAP}' and mimeType='application/vnd.google-apps.folder' and 'root' in parents and trashed=false`, fields: 'files(id)' })))
      .files[0];
    return (f || (await haal(DRIVE + '?fields=id', { json: { name: IMPORT_MAP, mimeType: 'application/vnd.google-apps.folder', parents: ['root'] } }))).id;
  }, 36e5);
  async function alsPdf(html) {
    // Drive maakt er een document van en geeft dat als pdf terug; het document zelf gaat meteen weer weg
    const d = await haal(DRIVE_OP, { ...pakje({ name: 'mail (tijdelijk)', mimeType: 'application/vnd.google-apps.document' }, 'text/html; charset=UTF-8', html) });
    try {
      return await haal(DRIVE + '/' + d.id + '/export?mimeType=application/pdf', {}, 'blob');
    } finally {
      haal(DRIVE + '/' + d.id, { method: 'DELETE' }, 'json', true).catch(() => {});
    }
  }

  /* wat het scherm kan vragen */
  const wieSchreef = eens(async () => {
    const r = await haal(ME + 'messages?' + q_({ q: ARCHIEF, maxResults: 300 })),
      T = {};
    const M = await samen(r.messages || [], m => haal(ME + 'messages/' + m.id + '?format=metadata&metadataHeaders=From&fields=payload/headers', {}, 'json', true));
    for (const m of M) {
      const v = m && kop(m.payload, 'from');
      if (!v) continue;
      const a = (v.match(/<([^>]+)>/) || [0, v])[1].trim().toLowerCase();
      (T[a] ??= { a, van: v, c: 0 }).c++;
    }
    return { afz: Object.values(T).sort((x, y) => y.c - x.c) };
  }, 36e5);
  return {
    async start() {
      const LQ = ['in:inbox ' + GEEN, ...Object.values(LABELS).map(l => 'label:' + l)];
      const [s, L, dr] = await Promise.all([
        afzender(),
        labels().then(() => samen(LQ, q => haal(ME + 'threads?' + q_({ q, maxResults: q === LQ[0] ? 60 : 40 })))),
        haal(ME + 'drafts?maxResults=15'),
      ]);
      const ids = [...new Set(L.flatMap(r => (r.threads || []).map(t => t.id)))];
      const [mails, D] = await Promise.all([gesprekken(ids), samen(dr.drafts || [], d => haal(ME + 'drafts/' + d.id + '?format=full', {}, 'json', true))]);
      const concepten = D.filter(Boolean).map(({ id, message: m }) => ({
        ...tekst(m),
        concept: id,
        ts: +m.internalDate || 0,
        gesprek: m.threadId,
        aan: kop(m.payload, 'to'),
        cc: kop(m.payload, 'cc'),
        bcc: kop(m.payload, 'bcc'),
        ond: kop(m.payload, 'subject'),
        bij: bijlagen(m).length,
      }));
      return { wie: s.sendAsEmail, naam: s.displayName || '', hand: s.signature || '', mails, concepten };
    },
    // archief (ook per afzender), verzonden of zoeken; blad = de volgende bladzijde
    lijst: b =>
      lijst(
        b.map === 'uit' ? 'in:sent' : b.map === 'zoek' ? String(b.q || '') + ' -in:drafts -in:chats' : ARCHIEF + (b.afz ? ` from:(${String(b.afz).replace(/[()"{}]/g, '')})` : ''),
        30,
        b.blad,
      ),
    afzenders: wieSchreef,
    // bij opnieuw ophalen: ook labels, handtekening en afzenders
    vergeet: () => [labels, afzender, wieSchreef, importMap].forEach(f => f.vergeet()),
    tekst: async b => ({ msgs: (await samen(b.ids || [], i => haal(ME + 'messages/' + id_(i) + '?format=full', {}, 'json', true))).filter(Boolean).map(tekst) }),
    bijlage: b => bytes(b.msg, String(b.deel)),
    // items: [{ id, naar, nieuw }] ; naar = in, actie, opv, lijst of arch (leeg: enkel gelezen of ongelezen)
    async zet(b) {
      const lb = await labels();
      await samen(b.items || [], x => {
        const erbij = [],
          weg = [];
        if (x.naar) {
          if (!['in', 'arch'].includes(x.naar) && !lb[x.naar]) throw new Error('map');
          (x.naar === 'in' ? erbij : weg).push('INBOX');
          for (const k in lb) (k === x.naar ? erbij : weg).push(lb[k]);
        }
        if (x.nieuw != null) (x.nieuw ? erbij : weg).push('UNREAD');
        return haal(ME + 'threads/' + id_(x.id) + '/modify', { json: { addLabelIds: erbij, removeLabelIds: weg } }, 'json', true);
      });
      return { ok: true };
    },
    async stuur(b) {
      if (!(b.aan || []).length) throw new Error('geen ontvanger');
      const r = await op('messages/send', b.gesprek ? { threadId: id_(b.gesprek) } : {}, await mime(b), { een: true });
      if (b.concept) await conceptWeg(b.concept).catch(() => {});
      return { id: r.id, gesprek: r.threadId };
    },
    // oude reclame om weg te gooien. Streng: enkel als elk bericht reclame of sociale media is, zonder ster, eigen label, antwoord of bijlage, en niets wat op een aankoop lijkt
    async opruimlijst() {
      const q = '{category:promotions category:social} older_than:14d -has:attachment -is:starred -is:important -in:chats -in:drafts -in:sent ' + GEEN,
        ids = [];
      for (let blad = ''; ids.length < 200;) {
        const r = await haal(ME + 'threads?' + q_({ q, maxResults: 100, pageToken: blad }));
        ids.push(...(r.threads || []).map(t => t.id));
        blad = r.nextPageToken;
        if (!blad) break;
      }
      const T = await samen(ids.slice(0, 200), id =>
          haal(ME + 'threads/' + id + '?format=metadata&metadataHeaders=From&metadataHeaders=Subject&fields=id,messages(labelIds,internalDate,payload/headers)', {}, 'json', true),
        ),
        KOOP =
          /factuur|facture|invoice|rekening|bestel|commande|order\b|ticket|boeking|booking|reserv|afspraak|garantie|warranty|betaling|payment|paiement|aankoop|kwitantie|receipt|verzend|levering|wachtwoord|password|contract|polis/i,
        oud = Date.now() - 14 * 864e5;
      const mails = T.filter(
        t =>
          t?.messages?.length &&
          t.messages.every(m => {
            const L = m.labelIds || [];
            return (
              (L.includes('CATEGORY_PROMOTIONS') || L.includes('CATEGORY_SOCIAL')) &&
              !L.some(l => /^(SENT|DRAFT|STARRED|IMPORTANT|TRASH|Label_)/.test(l)) &&
              +m.internalDate < oud &&
              !KOOP.test(kop(m.payload, 'subject'))
            );
          }),
      ).map(t => ({ id: t.id, van: kop(t.messages[0].payload, 'from'), s: kop(t.messages[0].payload, 'subject'), in: t.messages.some(m => m.labelIds.includes('INBOX')) }));
      return { mails };
    },
    // naar de prullenbak: Gmail wist ze pas na 30 dagen
    async weggooi(b) {
      await samen(b.ids, id => haal(ME + 'threads/' + id_(id) + '/trash', { method: 'POST' }, 'json', true));
      return { ok: true };
    },
    async terughalen(b) {
      await samen(b.mails, async x => {
        const r = await haal(ME + 'threads/' + id_(x.id) + '/untrash', { method: 'POST' }, 'json', true);
        if (r && x.in) await haal(ME + 'threads/' + id_(x.id) + '/modify', { json: { addLabelIds: ['INBOX'], removeLabelIds: [] } }, 'json', true);
      });
      return { ok: true };
    },
    concept: async b => ({ concept: await concept(b) }),
    conceptWeg: async b => {
      await conceptWeg(b.concept);
      return { ok: true };
    },
    // een bijlage, of de mail zelf als pdf, in de map _Import op je Drive
    async importeer(b) {
      const map = await importMap(),
        merk = id_(b.msg) + '-' + (b.deel || 'pdf');
      const al = (
        await haal(
          DRIVE + '?' + q_({ q: `'${map}' in parents and trashed=false and appProperties has { key='mail' and value='${merk.replace(/[^\w.-]/g, '')}' }`, fields: 'files(id,name)' }),
        )
      ).files[0];
      if (al) return { id: al.id, al: true, naam: al.name };
      let blob, naam;
      if (b.deel) {
        const d = await bytes(b.msg, String(b.deel)),
          t = atob(gewoon(d.data));
        blob = new Blob([Uint8Array.from(t, c => c.charCodeAt(0))]);
        blob = { type: /^[\w.+-]+\/[\w.+-]+$/.test(d.type) ? d.type : 'application/octet-stream', inhoud: blob };
        naam = d.n;
      } else {
        blob = { type: 'application/pdf', inhoud: await alsPdf(String(b.html || '')) };
        naam =
          String(b.naam || 'mail')
            .replace(/[\\/:*?"<>|]/g, '-')
            .slice(0, 120) + '.pdf';
      }
      const f = await haal(DRIVE_OP, pakje({ name: naam, parents: [map], appProperties: { mail: merk } }, blob.type, blob.inhoud));
      return { id: f.id, naam: f.name };
    },
    // enkel wat Mail er zelf in zette, en naar de prullenbak
    async importWeg(b) {
      const f = await haal(DRIVE + '/' + id_(b.id) + '?fields=appProperties');
      if (!f.appProperties?.mail) throw new Error('niet van de app');
      await haal(DRIVE + '/' + b.id, { method: 'PATCH', json: { trashed: true } });
      return { ok: true };
    },
  };
};
