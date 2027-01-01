/* Mail: het scherm. De gegevens komen uit gegevens.js, de vormen uit stijl.css en stijl.js (de stijlgids). */
{
  const K = KwintenOS,
    rm = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (t, c, x) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    if (t === 'button') e.type = 'button';
    return e;
  };
  const P = {
    terug: ['M15 5l-7 7 7 7'],
    arch: ['M4 5h16v4H4z', 'M5.500 9v10h13V9', 'M10 13h4'],
    taak: ['M12 12h.01'],
    cal: ['M4 6.500h16V20H4z', 'M4 10.500h16', 'M8.500 4v4M15.500 4v4'],
    uit: ['M8 7h9v9', 'M17 7L7 17'],
    stuur: ['M20.500 3.500L3.500 10l6.800 3.700L14 20.500z', 'M20.500 3.500l-10.200 10.200'],
    clip: ['M18 11l-6.500 6.500a4 4 0 0 1-5.700-5.700L13 4.700a2.700 2.700 0 0 1 3.800 3.800L9.700 15.600a1.200 1.200 0 0 1-1.800-1.800L14 7.700'],
    neer: ['M6 9.500l6 6 6-6'],
    menu: ['M4.500 7.500h15M4.500 12h15M4.500 16.500h15'],
    zoek: ['M10.500 4.500a6 6 0 1 0 0 12 6 6 0 0 0 0-12z', 'M15 15l4.500 4.500'],
    kruis: ['M6 6l12 12M18 6L6 18'],
    ticket: ['M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z', 'M14 8v1.500M14 11.300v1.500M14 14.600v1.500'],
    import: ['M12 4v10', 'M8 10.500l4 4 4-4', 'M4 15.500V20h16v-4.500'],
    klok: ['M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', 'M12 7.500V12l3 2'],
    boek: ['M12 6.500C10 5 7 4.500 4 5v13c3-.500 6 0 8 1.500', 'M12 6.500C14 5 17 4.500 20 5v13c-3-.500-6 0-8 1.500V6.500'],
    vink: ['M5 12.500l4.500 4.500L19 7.500'],
    stap: ['M4 9h16v10H4z', 'M6.500 6h11M9 3.500h6'],
    undo: ['M8 5L4 9l4 4', 'M4 9h10a5 5 0 0 1 0 10h-3'],
    naast: ['M5 5h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z', 'M15 5h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z'],
    vet: ['M8 5h5a3.500 3.500 0 0 1 0 7H8zM8 12h6a3.500 3.500 0 0 1 0 7H8z'],
    lijst: ['M9.500 7H20M9.500 12H20M9.500 17H20', 'M4.500 7h.01M4.500 12h.01M4.500 17h.01'],
    bak: ['M5 7h14', 'M9.500 7V4.500h5V7', 'M7 7l1 12.500h8L17 7', 'M10.500 10.500v5.500M13.500 10.500v5.500'],
    ververs: ['M19 12a7 7 0 1 1-2.200-5.100L19 9', 'M19 4.500V9h-4.500'],
    pen: ['M5 19l1-4L16 5l3 3L9 18z'],
    mail: ['M3 6h18v12H3z', 'M3 6l9 7 9-7'],
  };
  const ic = n => {
    const s = $('span');
    s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + P[n].map(d => `<path d="${d}"${n === 'taak' ? ' style="stroke-width:7"' : ''}/>`).join('') + '</svg>';
    return s.firstChild;
  };
  const knop = (c, i, t, f, label) => {
    const b = $('button', 'k-knop ' + c);
    if (i) b.append(ic(i));
    if (t) b.append(t);
    if (label) b.setAttribute('aria-label', label);
    b.onclick = f;
    return b;
  };
  const speel = (e, kf, d = 280) => (rm.matches ? Promise.resolve() : e.animate(kf, { duration: d, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }).finished.catch(() => {}));
  const D = MailData,
    J = D.J,
    dag0 = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  let NU = dag0();
  const dt = d =>
    ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'][d.getDay()] + ' ' + d.getDate() + ' ' + ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'][d.getMonth()];
  const uur = d => String(d.getHours()).padStart(2, '0') + 'u' + String(d.getMinutes()).padStart(2, '0');
  const wanneer = ts => {
    const d = new Date(ts),
      n = Math.round((NU - dag0(d)) / 864e5);
    return n <= 0 ? uur(d) : n === 1 ? 'gisteren' : dt(d) + (d.getFullYear() !== NU.getFullYear() ? ' ' + d.getFullYear() : '');
  };
  const kort = h => {
    const d = $('div');
    d.innerHTML = h;
    d.querySelectorAll('blockquote,.hand').forEach(q => q.remove());
    return plat(d.innerHTML);
  };
  const plat = h => {
    const d = $('div');
    d.innerHTML = h.replace(/<(div|p|li|br|blockquote)/g, ' <$1');
    return d.textContent.trim().replace(/\s+/g, ' ');
  };
  const MAPPEN = { in: 'Mail', actie: 'Actie', opv: 'Opvolgen', lijst: 'Leeslijst', uit: 'Verzonden', arch: 'Archief', rest: 'Nieuwsbrieven' },
    DOOS = { in: 'm', rest: 'rest', actie: 'actie', opv: 'opv', lijst: 'llijst', uit: 'sent', arch: 'arch' };
  // elke bestemming doet zelf iets: toets, icoon, waar de kaart naartoe vliegt
  const DOEL = { actie: ['a', 'Actie', 'taak', 1, -0.35], opv: ['o', 'Opvolgen', 'klok', 1, 0], lijst: ['l', 'Leeslijst', 'boek', 1, 0.35], arch: ['e', 'Archief', 'arch', -1, 0] };
  let doorV = null,
    st = { afz: null, blz: 0, actie: [], opv: [], llijst: [], map: 'in', q: null, zr: null, arch: [], sent: [], nw: null, m: [], rest: [], open: null },
    app,
    bak,
    lees,
    cijfer,
    meldH;
  const pc = () => innerWidth >= 900,
    alle = () => Object.values(DOOS).flatMap(d => st[d]),
    zoekM = id => alle().find(m => m.id === id),
    waar = m => Object.keys(DOOS).find(d => st[DOOS[d]].includes(m));
  const vind = t => {
    const w = st.q.toLowerCase().split(/\s+/).filter(Boolean);
    t = t.toLowerCase();
    return w.length && w.every(x => t.includes(x));
  };
  const alsTekst = m => m.tekst || m.snip,
    rijen = () =>
      st.q != null
        ? st.q.trim()
          ? alle()
              .filter(m => st.zr?.has(m.id) || vind([m.n, m.a_, m.s, alsTekst(m), ...m.bij.map(b => b.n)].join(' ')))
              .sort((a, b) => b.ts - a.ts)
          : []
        : st.map === 'arch' && st.afz
          ? st.arch.filter(m => m.a_ === st.afz.a)
          : st[DOOS[st.map]],
    GR = ['actie', 'opv', 'lijst'];
  // zoekwoord oranje; bij zoeken begint het voorbeeldje bij de plek waar het staat
  function kleur(e, t, knip) {
    const w = (st.q || '').trim().split(/\s+/).filter(Boolean);
    if (!w.length) {
      e.textContent = t;
      return e;
    }
    const re = new RegExp('(' + w.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
    if (knip) {
      const i = t.search(re);
      if (i > 24) t = '… ' + t.slice(t.indexOf(' ', i - 20) + 1);
    }
    t.split(re).forEach((x, i) => x && e.append(i % 2 ? $('mark', '', x) : x));
    return e;
  }

  function seg(o, nu, bij, label) {
    const s = $('div', 'k-seg');
    s.setAttribute('role', 'group');
    s.setAttribute('aria-label', label);
    for (const [w, t] of o) {
      const b = $('button', '', t);
      b._w = w;
      b.setAttribute('aria-pressed', w === nu);
      s.append(b);
    }
    K.segment(s, b => setTimeout(() => bij(b._w), rm.matches ? 0 : 200));
    return s;
  }
  function meld(t, actie) {
    if (t === ' ') return;
    K.melding(meldH, t, actie ? { knop: 'Ongedaan maken', actie } : { ms: 2200 });
  }
  const foto = () => ({ map: st.map, afz: st.afz, q: st.q, open: st.open, ...Object.fromEntries(Object.values(DOOS).map(d => [d, st[d].map(m => ({ ...m }))])) }),
    terugNaar = (f, ook) => () => {
      Object.assign(st, f);
      if (!pc()) st.open = null;
      ook?.();
      bewaar();
      const d = app.querySelector('.door');
      if (d && doorV) {
        lijst();
        doorV(true);
      } else mail();
    };

  /* ---------- je mails: ophalen, onthouden zolang de journal open is, en wijzigingen naar Gmail sturen ---------- */
  const GEH = J.geheugen;
  GEH.blad ??= {};
  GEH.srv ??= new Map();
  GEH.bezig = {};
  const gmailUrl = h => 'https://mail.google.com/mail/' + (GEH.wie ? '?authuser=' + encodeURIComponent(GEH.wie) : 'u/0/') + h;
  const fout = e => {
    console.warn('mail', e);
    meld(navigator.onLine ? 'Dat lukte niet: ' + (e.message || e) : 'Dat lukt niet zonder internet');
  };
  const LIJSTEN = ['in', 'rest', 'actie', 'opv', 'lijst'],
    norm = x => (x === 'rest' ? 'in' : x);
  function maak(t) {
    const B = t.msgs.sort((a, b) => a.ts - b.ts),
      laatst = B[B.length - 1],
      uitg = B.every(b => b.ik),
      h = uitg ? laatst : B.findLast(b => !b.ik),
      wie = D.adressen(uitg ? h.aan : h.van),
      n = wie[0] || { n: 'Onbekend', a: '' };
    return {
      id: t.id,
      msgs: B,
      ts: laatst.ts,
      nieuw: t.nieuw ? 1 : 0,
      uitg,
      laatstIk: !uitg && laatst.ik,
      aantal: B.length,
      n: wie.length > 1 ? wie.map(x => x.n).join(', ') : n.n,
      a_: n.a.toLowerCase(),
      i: D.kopje(n.n),
      s: (h.ond || '').replace(/^((re|fwd?|aw|antw|tr)\s*:\s*)+/i, '').trim() || 'Zonder onderwerp',
      snip: D.plat(laatst.stuk),
      bij: B.flatMap(b => b.bij).filter(b => b.n && b.deel && (b.los || !b.cid) && !/^(smime\.p7s|winmail\.dat)$/i.test(b.n)),
    };
  }
  const hoofd = m => (m.uitg ? m.msgs[m.msgs.length - 1] : m.msgs.findLast(b => !b.ik));
  // wat uit de tekst komt: de dag van een ticket of afspraak, en hoelang je leest
  function verrijk(m) {
    const b = hoofd(m);
    if (!b.v) return m;
    m.tekst = b.v.join('\n');
    m.min = Math.max(1, Math.round(b.woorden / 220));
    if (b.dag) {
      m.wn ??= b.dag;
      m.a ??= [m.s, ...b.dag];
    }
    return m;
  }
  function verwerk(b, r) {
    b.html = D.lees(r.h, r.hc);
    const t = D.lees(r.t, r.tc) || D.plat(b.html),
      [nieuw, oud] = D.splits(t.replace(/\[cid:[^\]]*\]/g, '').replace(/(\S) ?<(https?:\/\/[^>\s]+)>/g, '$1'));
    b.v = (nieuw || oud)
      .split(/\n[ \t]*\n+/)
      .map(p => p.trim().replace(/([^\n]{58,})\n(?=\S)/g, '$1 '))
      .filter(Boolean);
    b.oud = nieuw ? oud : '';
    b.woorden = t.split(/\s+/).length;
    b.rijk = !!b.html && (b.bulk || (!r.t && /<(table|img)/i.test(b.html)) || (b.html.match(/<table/gi) || []).length > 2);
    const L = D.datums(b.ond + '\n' + b.v.join('\n'), b.ts),
      q = D.dagUitHtml(b.html),
      dag = dag0(new Date(b.ts)),
      k = L.find(x => x.d >= dag && x.u) || L.find(x => x.d >= dag);
    b.dag = q ? [q.d, q.u] : k ? [k.d, k.u] : null;
  }
  const onderweg = new Map();
  function haalTekst(ms) {
    const nodig = ms.flatMap(m => m.msgs).filter(b => !b.v && !onderweg.has(b.id));
    for (let i = 0; i < nodig.length; i += 12) {
      const deel = nodig.slice(i, i + 12),
        p = D.roep('tekst', { ids: deel.map(b => b.id) })
          .then(r => {
            for (const x of r.msgs) {
              const b = deel.find(q => q.id === x.id);
              if (b) verwerk(b, x);
            }
            for (const b of deel) if (!b.v) Object.assign(b, { mis: true, v: ['Deze mail kon niet geladen worden.'], oud: '', html: '', woorden: 0, dag: null });
          })
          .finally(() => deel.forEach(b => onderweg.delete(b.id)));
      p.catch(() => {});
      deel.forEach(b => onderweg.set(b.id, p));
    }
    return Promise.all(ms.flatMap(m => m.msgs).map(b => onderweg.get(b.id))).then(() => {
      ms.forEach(m => {
        verrijk(m);
        const z = zoekM(m.id);
        if (z && z !== m) verrijk(z);
      });
    });
  }
  // gesprekken van Gmail in de juiste lijst zetten; wat je intussen zelf verplaatste, wint
  function neem(T) {
    for (const t of T) {
      const n = maak(t),
        o = zoekM(t.id),
        s = GEH.srv.get(t.id),
        mijn = o && s && (norm(waar(o)) !== norm(s.map) || !!o.nieuw !== s.nieuw);
      if (o) {
        for (const b of n.msgs) {
          const x = o.msgs.find(q => q.id === b.id);
          if (x?.v) Object.assign(b, x);
        }
        for (const k of ['klad', 'imp', 'taak', 'afs']) if (o[k]) n[k] = o[k];
        if (mijn) n.nieuw = o.nieuw;
      }
      const map = mijn ? waar(o) : t.map;
      for (const d of Object.values(DOOS)) st[d] = st[d].filter(x => x.id !== t.id);
      const L = st[DOOS[map]];
      L.push(verrijk(n));
      L.sort((a, b) => b.ts - a.ts);
      GEH.srv.set(t.id, { map: t.map, nieuw: !!t.nieuw });
    }
  }
  let wijz = 0,
    zetT = 0,
    zetP = Promise.resolve(),
    zetN = 0;
  // na elke handeling: wat anders staat dan in Gmail, gaat naar Gmail. Ongedaan maken loopt dus vanzelf mee
  function bewaar() {
    wijz++;
    clearTimeout(zetT);
    zetT = setTimeout(zetNu, 250);
  }
  function zetNu() {
    clearTimeout(zetT);
    const items = [],
      oud = [];
    for (const k in DOOS)
      for (const m of st[DOOS[k]]) {
        const s = GEH.srv.get(m.id);
        if (!s) continue;
        const x = { id: m.id };
        if (k !== 'uit' && norm(k) !== norm(s.map)) x.naar = norm(k);
        if (!!m.nieuw !== s.nieuw) x.nieuw = !!m.nieuw;
        if (x.naar || x.nieuw != null) {
          items.push(x);
          oud.push([m.id, s]);
          GEH.srv.set(m.id, { map: k, nieuw: !!m.nieuw });
        }
      }
    if (!items.length) return zetP;
    zetN++;
    return (zetP = zetP
      .then(() => D.roep('zet', { items }))
      .then(hierBewaar)
      .catch(e => {
        for (const [id, s] of oud) GEH.srv.set(id, s);
        fout(e);
        for (const [id, s] of oud) {
          const m = zoekM(id);
          if (m) {
            m.nieuw = s.nieuw ? 1 : 0;
            if (waar(m) !== 'uit') plaatsIn(m, s.map);
          }
        }
        if (!bezet()) mail();
      })
      .finally(() => {
        zetN--;
      }));
  }
  /* je mails op dit toestel (enkel een vertrouwd toestel): ze staan er meteen, ook zonder internet. Zonder bijlagen, en reusachtige mails enkel met hun onderwerp */
  let hierT = 0;
  function hierNu() {
    clearTimeout(hierT);
    hierT = 0;
    if (!GEH.klaar || !GEH.wie || !J.hier?.kan) return;
    let plaats = 25e6;
    const mails = LIJSTEN.flatMap(d => st[DOOS[d]].map(m => ({ id: m.id, map: d, nieuw: !!m.nieuw, ts: m.ts, msgs: m.msgs })))
      .sort((a, b) => b.ts - a.ts)
      .map(({ ts, ...t }) => ({
        ...t,
        msgs: t.msgs
          .filter(b => !/^lokaal/.test(b.id))
          .map(({ beeld, gewoon, mis, ...b }) => {
            const n = (b.html || '').length + (b.oud || '').length;
            if (mis || n > 5e5 || (plaats -= n) < 0) for (const k of ['v', 'html', 'oud', 'woorden', 'dag', 'rijk']) delete b[k];
            return b;
          }),
      }))
      .filter(t => t.msgs.length);
    J.hier.zet({ t: GEH.oud || Date.now(), wie: GEH.wie, naam: GEH.naam, hand: GEH.hand, mails });
  }
  const hierBewaar = () => {
    clearTimeout(hierT);
    hierT = setTimeout(hierNu, 1500);
  };
  async function hierLees() {
    if (GEH.klaar || !J.eerder() || !J.hier?.kan) return;
    const c = await J.hier.lees();
    if (!c || GEH.klaar || !Array.isArray(c.mails)) return;
    Object.assign(GEH, { wie: c.wie, naam: c.naam, hand: c.hand, oud: c.t, klaar: true });
    neem(c.mails);
    mail();
  }
  // onder de titel: vandaag, of van wanneer de mails zijn zolang er niets nieuws binnen is
  const standTekst = () => (GEH.oud ? 'van ' + wanneer(GEH.oud) + (navigator.onLine ? '' : ', offline') : dt(NU));
  const standBij = () => {
    const e = app.querySelector('.w2 .stand');
    if (e) e.textContent = standTekst();
  };
  const bezet = () => app.querySelector('.door,.sch,.lade,.paneel') || document.querySelector('.sleepk,.k-dek');
  // iets tekenen zodra er niets openstaat dat je zou storen
  const straks = f => (bezet() ? setTimeout(straks, 250, f) : f());
  let laadP = null,
    laatst = 0;
  function laad() {
    return (
      laadP ||
      (laadP = (async () => {
        const w = wijz,
          r = await D.roep('start');
        if (w !== wijz || zetN || bezet()) {
          laatst = Date.now() - 80000;
          if (!bezet()) zetP.then(() => setTimeout(laad, 300)); // je deed intussen iets: na het bewaren meteen opnieuw
          return;
        }
        Object.assign(GEH, { wie: r.wie, naam: r.naam, hand: D.veilig(r.hand) });
        const hier = new Set(r.mails.map(t => t.id)),
          open = st.open;
        for (const d of LIJSTEN) st[DOOS[d]] = st[DOOS[d]].filter(m => hier.has(m.id) || m.id === open);
        neem(r.mails);
        for (const c of r.concepten) {
          const t = D.lees(c.h, c.hc) || tekstHtml(D.lees(c.t, c.tc)),
            k = { h: D.veilig(t), hand: false, soort: 0, aan: D.adressen(c.aan), cc: D.adressen(c.cc), bcc: D.adressen(c.bcc), bij: [], ond: c.ond, concept: c.concept, inGmail: c.bij > 0 },
            m = zoekM(c.gesprek);
          if (k.inGmail) continue;
          if (m) m.klad ??= k;
          else if (!st.nw && Date.now() - c.ts < 3 * 864e5) st.nw = k; // oudere concepten blijven gewoon in Gmail
        }
        const eerst = !GEH.klaar;
        GEH.klaar = true;
        laatst = Date.now();
        GEH.oud = 0;
        standBij();
        if (eerst || (st.open == null && st.q == null)) mail();
        else {
          lijst();
          K.rol(cijfer, rijen().length);
        }
        const M = ['in', 'actie', 'opv', 'lijst', 'rest'].flatMap(d => st[DOOS[d]]);
        for (let i = 0; i < M.length; i += 24) await haalTekst(M.slice(i, i + 24));
        hierNu();
        straks(() => zij && groepen());
        volgP.then(opruimVoorstel).catch(() => {}); // mislukt het zoeken, dan komt het voorstel een volgende keer
        return true;
      })()
        .catch(e => {
          laatst = Date.now();
          if (e.code === 'api' || (e.code === 'login' && !GEH.klaar)) {
            koppel(e);
            if (e.code === 'login' && J.eerder()) fout(e);
          } else if (e.code === 'login') {
            // je mails staan er al, van de vorige keer: enkel vragen om in te loggen
            gevraagd = false;
            window.mailLogin();
          } else {
            if (!GEH.klaar) GEH.mis = e.message;
            fout(e);
            if (!GEH.klaar) lijst();
          }
        })
        .finally(() => {
          laadP = null;
        }))
    );
  }
  const bladS = () => (st.q != null ? (st.q.trim() ? 'zoek|' + st.q.trim() : '') : st.map === 'arch' ? 'arch|' + (st.afz?.a || '') : st.map === 'uit' ? 'uit' : '');
  const laadt = () => {
    const k = bladS();
    return k ? !!GEH.bezig[k] || (k.startsWith('zoek') && !(k in GEH.blad)) : !GEH.klaar && !GEH.mis;
  };
  async function haalLijst(verder) {
    const k = bladS();
    if (!k || GEH.bezig[k] || (!verder && k in GEH.blad && !k.startsWith('zoek'))) return;
    GEH.bezig[k] = 1;
    try {
      const r = await D.roep('lijst', { map: st.q != null ? 'zoek' : st.map, q: st.q?.trim(), afz: st.afz?.a, blad: verder ? GEH.blad[k] : '' });
      neem(r.mails);
      GEH.blad[k] = r.volgende;
      if (bladS() !== k) return;
      if (st.q != null) {
        st.zr ??= new Set();
        r.mails.forEach(t => st.zr.add(t.id));
      }
    } catch (e) {
      GEH.blad[k] ??= '';
      fout(e);
    } finally {
      delete GEH.bezig[k];
      straks(() => {
        if (bladS() !== k) return;
        if (pc() && !zoekM(st.open)) {
          st.open = rijen()[0]?.id ?? null;
          if (st.q != null || st.open) {
            lijst();
            leesM();
          } else lijst();
        } else lijst();
        K.rol(cijfer, rijen().length);
      });
    }
  }
  // alles opnieuw uit Gmail halen; wat je net deed, gaat eerst nog naar Gmail
  let volgP = Promise.resolve();
  let herlaadt = false;
  async function herlaad() {
    if (herlaadt) return;
    herlaadt = true;
    const draai = () => app.querySelectorAll('.ververs').forEach(b => b.classList.toggle('draait', herlaadt));
    draai();
    try {
      if (!J.geldig()) await J.inlog();
      await zetNu();
      await laadP;
      const had = new Set(alle().map(m => m.id));
      D.roep('vergeet');
      GEH.afz = null;
      GEH.blad = {};
      for (const d of ['arch', 'sent']) st[d] = st[d].filter(m => m.id === st.open);
      for (const m of alle())
        for (const b of m.msgs)
          if (b.mis) {
            delete b.v;
            delete b.mis;
          }
      const [ok] = await Promise.all([laad(), haalLijst()]);
      if (ok) {
        const n = st.m.filter(m => !had.has(m.id)).length;
        meld(n ? (n === 1 ? '1 nieuwe mail' : n + ' nieuwe mails') : 'Alles is bijgewerkt');
      }
    } catch (e) {
      fout(e);
    } finally {
      herlaadt = false;
      draai();
    }
  }
  let zoekT = 0;
  function zoekStraks() {
    clearTimeout(zoekT);
    if (st.q?.trim().length > 1) zoekT = setTimeout(() => haalLijst(), 450);
  }
  // een mail zonder bijlage als pdf: gewone html, zonder beelden van buiten
  const esc = t =>
      String(t || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;'),
    tekstHtml = t =>
      t
        .split('\n')
        .map(z => '<div>' + (esc(z) || '<br>') + '</div>')
        .join('');
  const zonderBeeld = h => {
    const d = new DOMParser().parseFromString(h, 'text/html');
    d.querySelectorAll('img').forEach(i => i.remove());
    return d.body.innerHTML;
  };
  const alsPdf = (m, b) =>
    `<html><head><meta charset="utf-8"></head><body style="font-family:Arial,sans-serif;font-size:13px"><h2>${esc(m.s)}</h2><p>Van: ${esc(b.van)}<br>Aan: ${esc(b.aan)}<br>${dt(new Date(b.ts))} ${new Date(b.ts).getFullYear()}, ${uur(new Date(b.ts))}</p><hr>${b.html ? zonderBeeld(D.schoon(b.html)) : tekstHtml(b.v.join('\n\n'))}</body></html>`;

  /* ---------- het scherm ---------- */
  const thema = () => {
    const o = parent.document.documentElement,
      c = parent.getComputedStyle(o),
      R = document.documentElement;
    R.dataset.theme = o.hasAttribute('data-nacht') ? 'antraciet' : 'creme';
    for (const v of ['--paper', '--put']) R.style.setProperty(v, c.getPropertyValue(v));
    R.style.setProperty('--veilig-b', c.getPropertyValue('--safe-top'));
    R.style.setProperty('--veilig-o', c.getPropertyValue('--safe-bot'));
  };
  new MutationObserver(thema).observe(parent.document.documentElement, { attributes: true, attributeFilter: ['data-nacht', 'style'] });
  new MutationObserver(() => app && nest()).observe(document.body, { childList: true }); // menu's en kalender: de terugknop sluit eerst die
  function teken() {
    document.body.classList.remove('schrijft');
    document.body.className = 'k ' + (pc() ? 'breed' : 'smal');
    zetHoogte();
    app = $('div', 'app ' + (pc() ? 'pc' : 'gsm'));
    document.getElementById('toneel').replaceChildren(app);
    new MutationObserver(nest).observe(app, { childList: true, subtree: true });
    mail();
  }
  // nog niet ingelogd, of het inloggen lukte niet
  function koppel(e) {
    const w = $('div', 'koppel'),
      api = e?.code === 'api',
      kop = $('div', 'kop'),
      ga = knop('hoofd', '', api ? 'Opnieuw proberen' : 'Inloggen met Google', async () => {
        ga.disabled = true;
        try {
          if (!J.geldig()) await J.inlog();
          GEH.mis = null;
          teken();
          laad();
        } catch (x) {
          ga.disabled = false;
          fout(x);
        }
      });
    kop.append(knop('rond stil', 'terug', '', () => J.dicht(), 'Terug naar de boekenplank'), $('span', 'w'), ...(J.naastKan && J.naastKan() ? [knop('rond stil', 'naast', '', () => J.naast(), 'Een ander boek ernaast leggen')] : []));
    w.append($('h2', 'k-titel', api ? 'Zet de Gmail API aan' : 'Log in bij Google'));
    if (api) {
      const a = $('a', 'k-knop', 'Naar Google Cloud');
      a.href = e.url || J.apiLink;
      a.target = '_blank';
      a.rel = 'noopener';
      a.append(ic('uit'));
      const rij = $('div', 'rijtje');
      rij.append(a, ga);
      w.append($('p', '', 'Dit doe je één keer. Klik daar op Inschakelen, wacht een minuut en probeer opnieuw.'), rij);
    } else
      w.append(
        $('p', '', 'Mail mag dan een uur lang in je Gmail, en in Drive voor je map Import. Daarna vraagt Google het opnieuw.'),
        ga,
        $('p', 'k-klein', J.hier?.kan ? 'De toegang blijft enkel in het geheugen. Je mails blijven op dit toestel staan, zodat je ze ook zonder internet kan lezen. Log je uit, dan worden ze gewist.' : 'De toegang en je mails blijven enkel in het geheugen zolang de app openstaat.'),
      );
    meldH = $('div', 'meld');
    app.replaceChildren(kop, w, meldH);
  }
  // de toegang is vervallen: wat je deed wacht tot je opnieuw inlogt
  let gevraagd = false;
  window.mailLogin = () => {
    if (!GEH.klaar) return koppel();
    if (gevraagd || !navigator.onLine) return;
    gevraagd = true;
    K.melding(meldH, GEH.oud ? 'Log in voor je nieuwe mails' : 'Je inlog bij Google is verlopen', {
      knop: 'Inloggen',
      ms: 0,
      actie: () => {
        gevraagd = false;
        J.inlog().then(laad, fout);
      },
    });
  };
  // de terugknop van je gsm sluit eerst wat hier openstaat
  const levend = q => [...document.querySelectorAll(q)].filter(e => !e.inert && e.style.pointerEvents !== 'none').pop();
  const bovenste = () =>
    levend('.k-dek') ||
    levend('.app .dek') ||
    levend('.sch')?.querySelector('.sluit') ||
    (!pc() && levend('.lees')?.querySelector('.sluit')) ||
    levend('.door')?.querySelector('.sluit') ||
    levend('.kop .sluit') ||
    null;
  const dieper = () => !!bovenste() || (!pc() && st.map !== 'in') || (pc() && st.map !== 'in');
  window.mailTerug = () => {
    const b = bovenste();
    if (b) b.click();
    else if (st.map !== 'in') {
      st.map = 'in';
      st.afz = null;
      st.open = null;
      mail();
    }
    setTimeout(nest, 350);
  };
  let nestT = 0;
  function nest() {
    clearTimeout(nestT);
    nestT = setTimeout(() => J.nest(dieper()), 60);
  }
  window.mailNest = nest;
  let uit = false;
  window.mailSluit = () => {
    if (uit) return;
    zetNu();
    if (hierT) hierNu();
    GEH.st = Object.fromEntries([...Object.values(DOOS), 'nw'].map(k => [k, st[k]]));
    try {
      GEH.st = parent.structuredClone(GEH.st);
    } catch {
      GEH.st = null;
      GEH.klaar = false;
    }
  };

  /* mail: lijst en lezen */
  const gmail = m => {
    const a = $('a', 'gm', 'Gmail');
    a.href = gmailUrl(m ? '#all/' + m.id : '');
    a.target = '_blank';
    a.rel = 'noopener';
    a.append(ic('uit'));
    a.setAttribute('aria-label', 'Openen in Gmail');
    return a;
  };
  function mail() {
    let np;
    document.body.classList.remove('schrijft');
    const s = $('div', 'scherm'),
      h = $('div', 'kop');
    cijfer = $('div', 'k-cijfer');
    const p = pc();
    if (p && !zoekM(st.open)) {
      st.open = null;
      if (st.q != null || st.map === 'arch' || st.map === 'uit') st.open = rijen()[0]?.id ?? null;
      else st.map = 'in';
    }
    const overz = st.q == null && st.map === 'in' && !(p && st.open);
    K.rol(cijfer, rijen().length);
    const dk = st.q == null && st.map === 'in' && (st.m.length || st.rest.length) ? knop('dknop', 'stap', 'Doornemen', () => door()) : null;
    app.classList.remove('deur');
    app.classList.toggle('metd', !!dk);
    if (st.q == null) {
      const w2 = $('div', 'w2'),
        terug = p && st.open && (st.map === 'in' || GR.includes(st.map));
      w2.append($('b', '', st.map === 'arch' && st.afz ? st.afz.n : MAPPEN[st.map]), st.map === 'arch' && st.afz ? $('span', 'k-klein', 'Archief') : $('span', 'k-klein stand', standTekst()));
      h.append(
        terug ? knop('rond stil', 'terug', '', () => dichtM(), 'Mail sluiten') : knop('rond stil', 'menu', '', () => paneel(), 'Mappen en archief'),
        cijfer,
        w2,
        $('span', 'w'),
        ...(dk && p ? [dk] : []),
        gmail(),
        ...(J.naastKan && J.naastKan() ? [knop('rond stil', 'naast', '', () => J.naast(), 'Een ander boek ernaast leggen')] : []),
        knop('rond stil ververs' + (herlaadt ? ' draait' : ''), 'ververs', '', herlaad, 'Mail opnieuw ophalen'),
        knop(
          'rond stil',
          'zoek',
          '',
          () => {
            st.q = '';
            st.open = null;
            mail();
            speel(
              app.querySelector('.kop .k-veld'),
              [
                { clipPath: 'inset(0 0 0 80% round 23px)', opacity: 0 },
                { clipPath: 'inset(-4px round 23px)', opacity: 1 },
              ],
              280,
            );
          },
          'Zoeken in al je mail',
        ),
        (np = knop('rond', 'pen', '', () => schrijf(null, np), 'Nieuwe mail')),
      );
    } else {
      const v = $('label', 'k-veld zoek'),
        i = $('input'),
        x = $('button', 'k-leeg');
      v.append(ic('zoek'), i, x);
      x.append(ic('kruis'));
      x.setAttribute('aria-label', 'Zoekwoord wissen');
      i.type = 'search';
      i.placeholder = 'Zoek op naam, woord of bijlage';
      i.enterKeyHint = 'search';
      i.setAttribute('aria-label', 'Zoeken in al je mail');
      i.value = st.q;
      i.oninput = () => {
        st.q = i.value;
        st.zr = null;
        zoekStraks();
        st.open = pc() ? (rijen()[0]?.id ?? null) : null;
        lijst();
        if (pc()) leesM();
      };
      x.onclick = e => {
        e.preventDefault();
        i.value = '';
        i.oninput();
        i.focus();
      };
      const uit = () => {
        st.q = null;
        st.zr = null;
        st.open = null;
        mail();
      };
      i.onkeydown = e => {
        if (e.key === 'Escape') uit();
        else if (e.key === 'Enter') i.blur();
      };
      h.append(knop('rond stil sluit', 'terug', '', uit, 'Zoeken sluiten'), v);
      np = null;
    }
    const l = $('div', 'lijf' + (overz ? ' overz' : ''));
    bak = $('div', 'bak');
    bak.dataset.naar = 'in';
    zij = overz ? $('div', 'zijde') : null;
    l.append(bak, ...(zij ? [zij] : []));
    s.append(h);
    if (overz && !p) {
      const st_ = $('div', 'stippen');
      ['Mail', 'Lijsten'].forEach((t, i) => {
        const b = $('button', '', t);
        b.setAttribute('aria-current', i === st.blz);
        b.onclick = () => l.scrollTo({ left: i * l.clientWidth, behavior: rm.matches ? 'auto' : 'smooth' });
        st_.append(b);
      });
      s.append(st_);
      const zet = () => {
        const n = Math.round(l.scrollLeft / (l.clientWidth || 1));
        if (n !== st.blz) {
          st.blz = n;
          [...st_.children].forEach((b, i) => b.setAttribute('aria-current', i === n));
        }
        if (dk) {
          dk.style.opacity = n ? 0 : 1;
          dk.style.pointerEvents = n ? 'none' : '';
        }
      };
      l.onscroll = zet;
    }
    s.append(l);
    if (!meldH?.isConnected) meldH = $('div', 'meld');
    app.replaceChildren(s, meldH);
    if (dk && !p) s.append(dk);
    if (st.q === '') h.querySelector('input').focus({ preventScroll: true });
    if (p && st.open) zoekM(st.open).nieuw = 0;
    lees = null;
    lijst();
    app.classList.remove('leest');
    if (p ? !overz : st.open) leesM();
    haalLijst();
    if (overz && !p && st.blz) {
      l.scrollLeft = l.clientWidth;
      l.onscroll();
    }
  }
  let zij = null;
  // op pc: een mail openen klapt de categorieën weg, sluiten brengt ze terug
  function openM(m) {
    const was = bak.offsetWidth,
      o = !!app.querySelector('.overz'),
      w = norm(waar(m));
    if (!o) return false;
    st.open = m.id;
    st.map = w;
    mail();
    speel(bak, [{ flexBasis: was + 'px' }, { flexBasis: '400px' }], 300).then(() => bak.getAnimations().forEach(a => a.cancel()));
    speel(
      lees,
      [
        { opacity: 0, transform: 'translateX(70px)' },
        { opacity: 1, transform: 'none' },
      ],
      320,
    );
    return true;
  }
  function dichtM() {
    st.open = null;
    st.map = 'in';
    mail();
    if (zij)
      speel(
        zij,
        [
          { opacity: 0, transform: 'translateX(70px)' },
          { opacity: 1, transform: 'none' },
        ],
        300,
      );
  }
  const dagen = d => {
    const n = Math.round((d - NU) / 864e5);
    return n < 0 ? 'Voorbij' : n < 1 ? 'Vandaag' : n === 1 ? 'Morgen' : 'Over ' + n + ' dagen';
  };
  /* opvolgen: mails over hetzelfde gebundeld, gesorteerd op de dag dat je ze nodig hebt.
     De datum komt uit de mail, tot je er zelf een kiest. */
  const V = id => J.volg.van(id),
    dagS = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'),
    dagD = t => new Date(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10)),
    gekozen = (id, auto) => {
      const d = V(id).d;
      if (d == null) return auto;
      return !d ? null : auto && dagS(auto[0]) === d ? auto : [dagD(d), ''];
    },
    wd = m => gekozen('m|' + m.id, m.wn),
    bundelVan = m => V('m|' + m.id).b || '';
  function volgorde() {
    const T = new Map();
    for (const m of st.opv) {
      const b = bundelVan(m),
        k = b || m.id;
      if (!T.has(k)) T.set(k, { k, b, ms: [] });
      T.get(k).ms.push(m);
    }
    // eerst wat het eerst nodig is, het verst in de toekomst onderaan; dan wat geen datum heeft, en wat volgens de mail al voorbij is
    const plek = (w, zelf) => (!w ? 9e15 : +w[0] >= +NU || zelf ? +w[0] : 1e16 - w[0]),
      zelf = id => !!V(id).d;
    for (const x of T.values()) {
      const P = new Map(x.ms.map(m => [m, plek(wd(m), zelf('m|' + m.id))]));
      x.ms.sort((a, b) => P.get(a) - P.get(b) || b.ts - a.ts);
      if (x.ms.length < 2) x.b = '';
      x.w = x.b ? gekozen('b|' + x.b, wd(x.ms[0])) : wd(x.ms[0]);
      x.p = plek(x.w, x.b && V('b|' + x.b).d != null ? zelf('b|' + x.b) : zelf('m|' + x.ms[0].id));
      x.ts = Math.max(...x.ms.map(m => m.ts));
    }
    const L = [...T.values()].sort((a, b) => a.p - b.p || b.ts - a.ts);
    st.opv = L.flatMap(x => x.ms);
    return L;
  }
  // wat van plaats verandert, schuift erheen
  function schuif(f) {
    const oud = new Map([...app.querySelectorAll('.lijf .veeg')].map(v => [v._k || v._id, v.getBoundingClientRect().top]));
    f();
    if (rm.matches) return;
    for (const v of app.querySelectorAll('.lijf .veeg')) {
      const a = oud.get(v._k || v._id),
        b = v.getBoundingClientRect().top;
      if (a != null && Math.abs(a - b) > 1 && !v.parentElement.closest('.veeg')) speel(v, [{ transform: `translateY(${a - b}px)` }, { transform: 'none' }], 320);
      else if (a == null) speel(v, [{ opacity: 0 }, { opacity: 1 }], 240);
    }
  }
  const herteken = () =>
    schuif(() => {
      lijst();
      if (st.q == null) K.rol(cijfer, rijen().length);
    });
  // eigen datum of bundel bewaren; geeft terug hoe je het ongedaan maakt
  function zetVolg(L) {
    const oud = L.map(x => ({ id: x.id, d: V(x.id).d ?? null, b: V(x.id).b || '' }));
    J.volg.zet(L);
    return () => J.volg.zet(oud);
  }
  function bundel(van, op) {
    const f = foto(),
      w = van.map(m => m.id),
      doel = op.filter(m => !w.includes(m.id)).map(m => zoekM(m.id)),
      vb = van.length > 1 ? bundelVan(van[0]) : '';
    if (!doel.length) return;
    const b = (doel.length > 1 && bundelVan(doel[0])) || vb || 'b' + Date.now().toString(36),
      Z = [...van, ...doel].map(m => ({ id: 'm|' + m.id, b })),
      vd = vb && V('b|' + vb).d;
    if (vd && V('b|' + b).d == null) Z.push({ id: 'b|' + b, d: vd });
    const terug = zetVolg(Z);
    for (const m of van.map(m => zoekM(m.id)))
      if (waar(m) !== 'opv') {
        bestem(m, 'opv');
        plaatsIn(m, 'opv');
      }
    bewaar();
    herteken();
    meld(st.opv.filter(m => bundelVan(m) === b).length + ' mails gebundeld', terugNaar(f, terug));
  }
  function losmaken(ms) {
    const f = foto(),
      b = bundelVan(ms[0]),
      rest = st.opv.filter(m => bundelVan(m) === b && !ms.includes(m)),
      Z = ms.map(m => ({ id: 'm|' + m.id, b: '' })),
      bd = V('b|' + b).d;
    // blijft er maar één over, dan houdt die de datum van de bundel
    if (rest.length === 1) Z.push({ id: 'm|' + rest[0].id, b: '', ...(bd ? { d: bd } : {}) });
    if (ms.length > 1 && bd) Z.push(...ms.filter(m => V('m|' + m.id).d == null).map(m => ({ id: 'm|' + m.id, b: '', d: bd })));
    const terug = zetVolg(Z);
    herteken();
    meld(ms.length > 1 ? 'Bundel losgemaakt' : 'Uit de bundel gehaald', terugNaar(f, terug));
  }
  // de dag dat je een mail of bundel nodig hebt
  function kiesDatum(anker, x, klaar = herteken) {
    const id = x.b ? 'b|' + x.b : 'm|' + x.ms[0].id,
      nu = x.b ? x.w : wd(x.ms[0]),
      auto = x.b ? wd(x.ms[0]) : x.ms[0].wn,
      vak = $('div', 'kiesd'),
      zet = (d, t) => {
        const f = foto(),
          terug = zetVolg([{ id, d }]);
        klaar();
        meld(t, () => {
          terugNaar(f, terug)();
        });
      };
    let P;
    vak.append(
      $('b', '', 'Wanneer heb je dit nodig?'),
      K.kalender(
        nu ? nu[0] : NU,
        d => {
          setTimeout(
            () => {
              P.dicht();
              zet(dagS(d), 'Nodig op ' + dt(d));
            },
            rm.matches ? 0 : 220,
          );
        },
        NU,
      ),
    );
    const L = $('div', 'k-lijst'),
      optie = (t, d, m) => {
        const k = $('button', 'k-optie', t);
        k.onclick = () => {
          P.dicht();
          zet(d, m);
        };
        L.append(k);
      };
    if (V(id).d != null && auto) optie((x.b ? 'Eerste datum in de bundel, ' : 'Datum uit de mail, ') + dt(auto[0]), null, 'Nodig op ' + dt(auto[0]));
    if (nu) optie('Geen datum', '', 'Datum weg');
    if (L.children.length) vak.append(L);
    P = K.pop(anker, vak);
  }
  // het rondje vooraan is de datum: tik erop om ze te kiezen
  function datumRond(w) {
    const o = $('span', 'rond dd' + (!w ? ' geen' : w[0] - NU < 3 * 864e5 && w[0] >= NU ? ' gauw' : ''));
    if (w) o.append(w[0].getDate(), $('small', '', dt(w[0]).split(' ')[2]));
    else o.append(ic('cal'));
    o.title = w ? 'Datum aanpassen' : 'Datum kiezen';
    return o;
  }
  const volgMenu = (anker, x, naar) => {
    const ms = x.ms,
      in_ = !x.b && bundelVan(ms[0]) && st.opv.filter(m => bundelVan(m) === bundelVan(ms[0])).length > 1;
    K.actiemenu(anker, [
      ['Datum kiezen', () => setTimeout(() => kiesDatum(anker.querySelector('.dd') || anker, x), 180)],
      ...(x.b ? [['Bundel losmaken', () => losmaken(ms)]] : in_ ? [['Uit de bundel halen', () => losmaken(ms)]] : []),
      ...Object.keys(DOEL)
        .filter(q => q !== 'opv')
        .map(q => [(q === 'arch' ? 'Naar ' : 'Bij ') + DOEL[q][1], () => naar(q)]),
      ['Terug naar Mail', () => naar('in')],
      ...(x.b ? [] : [['Naar Import op Drive', () => importeer(ms[0])]]),
    ]);
  };
  function bundelEl(x) {
    const v = $('div', 'veeg bundel'),
      r = $('button', 'rij' + (x.ms.some(m => m.nieuw) ? ' nieuw' : '')),
      d = $('span', 'mid'),
      wie = $('span', 'wie'),
      eerst = x.ms.reduce((a, b) => (b.ts < a.ts ? b : a)),
      open = () => st.bo.has(x.b) || (pc() && x.ms.some(m => m.id === st.open));
    st.bo ??= new Set();
    wie.append($('span', '', [...new Set(x.ms.map(m => m.n))].join(', ')), ic('neer'));
    d.append(wie, $('span', 'ow', eerst.s), $('span', 'k-klein', x.ms.length + ' mails' + (x.w ? ', ' + dagen(x.w[0]).toLowerCase() : '')));
    r.append(datumRond(x.w), d);
    v.append(r);
    v._k = x.b;
    v._ms = x.ms;
    v.dataset.volg = '';
    const leden = () => {
      v.querySelector('.leden')?.remove();
      r.setAttribute('aria-expanded', open());
      if (!open()) return;
      const l = $('div', 'leden');
      l.append(...x.ms.map(m => rijEl(m, false)));
      v.append(l);
      return l;
    };
    leden();
    const naar = q => {
      const f = foto(),
        L = x.ms.map(m => zoekM(m.id));
      if (L.some(m => m.id === st.open)) st.open = null;
      for (const m of L) {
        bestem(m, q);
        plaatsIn(m, q);
      }
      bewaar();
      if (pc() && st.open == null && st.map === 'opv') {
        st.map = 'in';
        mail();
      } else herteken();
      meld(L.length + ' mails ' + { arch: 'gearchiveerd', actie: 'bij Actie', lijst: 'op je leeslijst', in: 'terug in Mail' }[q], terugNaar(f));
    };
    const sl = sleepbaar(r, x.ms, 'opv', naar, () => volgMenu(r, x, naar));
    r.onclick = e => {
      if (sl()) return;
      if (e.target.closest('.dd')) return kiesDatum(r.querySelector('.dd'), x);
      if (st.bo.has(x.b) || open()) st.bo.delete(x.b);
      else st.bo.add(x.b);
      if (st.bo.has(x.b) || !open()) {
        const l = leden();
        if (l)
          speel(
            l,
            [
              { opacity: 0, transform: 'translateY(-8px)' },
              { opacity: 1, transform: 'none' },
            ],
            220,
          );
      }
    };
    return v;
  }
  // slepen: naar een lijst, of bij Opvolgen op een andere mail om ze te bundelen. Op gsm eerst even ingedrukt houden
  function sleepbaar(r, ms, mp, naar, menu) {
    let x0 = null,
      y0,
      G = null,
      lang = 0,
      stil = false,
      bewogen = false,
      rol = 0,
      yNu = 0;
    const opv = mp === 'opv' && st.q == null,
      inG = !!app.querySelector('.overz'),
      p = pc();
    const pak = (e, vinger) => {
      G = $('div', 'k sleepk' + (vinger ? ' vinger' : ''), ms.length > 1 ? ms.length + ' mails' : ms[0].s);
      document.body.append(G);
      try {
        r.setPointerCapture(e.pointerId);
      } catch {}
      app.classList.add('sleept');
      r.classList.add('vast');
      if (inG && p && norm(mp) === 'in') {
        const a = $('div', 'sarch');
        a.dataset.naar = 'arch';
        a.append(ic('arch'), 'Archief');
        app.append(a);
      }
      const sc = r.closest('.zijde,.bak'),
        stap = () => {
          if (!G) return;
          const b = sc?.getBoundingClientRect();
          if (b && bewogen) sc.scrollTop += yNu < b.top + 50 ? -7 : yNu > b.bottom - 50 ? 7 : 0;
          rol = requestAnimationFrame(stap);
        };
      stap();
    };
    const volg = e => {
      yNu = e.clientY;
      G.style.transform = G.classList.contains('vinger') ? `translate(calc(${e.clientX}px - 50%),${e.clientY - 74}px)` : `translate(${e.clientX + 12}px,${e.clientY + 10}px)`;
      const o = document.elementFromPoint(e.clientX, e.clientY),
        v = o?.closest('[data-volg]'),
        g = o?.closest('[data-naar]'),
        op = v && !v._ms.every(m => ms.includes(m)) && !(mp === 'opv' && bundelVan(ms[0]) && ms.length === 1 && v._ms.some(m => bundelVan(m) === bundelVan(ms[0]))) ? v : null,
        n = op || !g ? null : inG ? g.dataset.naar : opv ? 'opv' : null,
        los = n === 'opv' && opv && ms.length === 1 && !v && st.opv.filter(m => bundelVan(m) && bundelVan(m) === bundelVan(ms[0])).length > 1;
      for (const q of app.querySelectorAll('[data-volg]')) q.classList.toggle('op', q === op);
      for (const q of app.querySelectorAll('[data-naar]')) q.classList.toggle('hier', q === g && !op && (los || (n && n !== mp)));
      G._op = op;
      G._n = los ? 'los' : n === mp ? null : n;
    };
    r.onpointerdown = e => {
      if (e.button) return;
      stil = bewogen = false;
      x0 = e.clientX;
      y0 = e.clientY;
      clearTimeout(lang);
      if (!p || e.pointerType === 'touch')
        lang = setTimeout(() => {
          stil = true;
          try {
            navigator.vibrate?.(8);
          } catch {}
          if (opv) {
            pak(e, true);
            volg(e);
          } else {
            x0 = null;
            menu();
          }
        }, 430);
    };
    r.addEventListener('touchmove', e => G && e.cancelable && e.preventDefault(), { passive: false });
    r.onpointermove = e => {
      if (x0 == null) return;
      const a = Math.hypot(e.clientX - x0, e.clientY - y0);
      if (a > 9) {
        clearTimeout(lang);
        bewogen = true;
      }
      if (p && (inG || opv) && e.pointerType !== 'touch' && a > 9 && !G) pak(e);
      if (G) volg(e);
    };
    r.onpointerup = r.onpointercancel = e => {
      clearTimeout(lang);
      x0 = null;
      if (!G) return;
      const { _n: n, _op: op } = G;
      G.remove();
      G = null;
      cancelAnimationFrame(rol);
      stil = true;
      setTimeout(() => {
        stil = false;
      }, 80);
      app.classList.remove('sleept');
      app.querySelector('.sarch')?.remove();
      r.classList.remove('vast');
      for (const q of app.querySelectorAll('.hier,.op')) q.classList.remove('hier', 'op');
      if (e.type !== 'pointerup') return;
      if (!bewogen)
        setTimeout(menu, 90); // na de klik die op het loslaten volgt
      else if (op) bundel(ms, op._ms);
      else if (n === 'los') losmaken(ms);
      else if (n) naar(n);
    };
    r.oncontextmenu = e => {
      if (!p) e.preventDefault();
      else if (opv) {
        e.preventDefault();
        menu();
      }
    };
    // was dit een sleep of een lange druk, dan telt de klik niet
    return () => {
      const s = stil;
      stil = false;
      return s;
    };
  }
  function merk(m) {
    if (m.imp && waar(m) !== 'opv') {
      const e = $('span', 'k-klein merk');
      e.append(ic('import'), 'In Import');
      return e;
    }
    const w = waar(m) === 'opv' && wd(m);
    if (w) return $('span', 'k-klein', dagen(w[0]) + (w[1] ? ', ' + w[1] : ''));
    if (m.min && waar(m) === 'lijst') return $('span', 'k-klein', m.min + ' min lezen');
    if (m.klad) {
      const e = $('span', 'k-klein merk');
      e.append(ic('pen'), 'Concept');
      return e;
    }
    if (!m.taak && !m.afs) return null;
    const e = $('span', 'k-klein merk');
    e.append(ic(m.taak ? 'taak' : 'cal'), m.taak ? 'Taak, ' + m.taak[1] : dt(m.afs[1]) + ' ' + m.afs[2]);
    return e;
  }
  /* vegen in de lijst: links is archief, rechts kies je een van de drie vakken door je vinger wat hoger of lager te houden */
  function veegbaar(r, v, naar) {
    const KEUS = ['actie', 'opv', 'lijst'],
      MIN = 76;
    let s = null;
    const weg_ = () => {
      s?.vak?.remove();
      s?.arch?.remove();
      s = null;
    };
    const kies = k => {
      if (k === s.k) return;
      s.k = k;
      if (k)
        try {
          navigator.vibrate?.(6);
        } catch {}
      s.arch.classList.toggle('hier', k === 'arch');
      [...s.vak.children].forEach((e, i) => e.classList.toggle('hier', KEUS[i] === k));
    };
    const begin = () => {
      s.vast = true;
      s.arch = $('div', 'varch');
      s.arch.append('Archief', ic('arch'));
      v.prepend(s.arch);
      s.vak = $('div', 'vdrie');
      for (const k of KEUS) {
        const e = $('div');
        e.append(ic(DOEL[k][2]), DOEL[k][1]);
        s.vak.append(e);
      }
      app.append(s.vak);
      const A = app.getBoundingClientRect(),
        L = v.closest('.lijf').getBoundingClientRect(),
        b = v.getBoundingClientRect(),
        h = s.vak.offsetHeight;
      s.top = Math.max(L.top + 4, Math.min(b.top + b.height / 2 - h / 2, L.bottom - h - 12));
      s.h = h;
      s.vak.style.top = s.top - A.top + 'px';
    };
    r.addEventListener('pointerdown', e => {
      if (e.button || (pc() && e.pointerType === 'mouse')) return;
      weg_();
      s = { x: e.clientX, y: e.clientY, id: e.pointerId, k: null };
    });
    r.addEventListener('pointermove', e => {
      if (!s || e.pointerId !== s.id) return;
      const dx = e.clientX - s.x,
        dy = e.clientY - s.y;
      if (!s.vast) {
        if (document.querySelector('.k-dek')) return weg_();
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return;
        if (Math.abs(dy) > Math.abs(dx)) return weg_();
        begin();
        try {
          r.setPointerCapture(e.pointerId);
        } catch {}
      }
      s.dx = dx;
      r.style.transform = `translateX(${dx}px)`;
      s.vak.classList.toggle('open', dx > 20);
      kies(dx < -MIN ? 'arch' : dx > MIN ? KEUS[Math.max(0, Math.min(2, Math.floor(((e.clientY - s.top) / s.h) * 3)))] : null);
    });
    const los = e => {
      if (!s || e.pointerId !== s.id) return;
      const { vast, k, dx } = s;
      if (!vast) return weg_();
      const van = `translateX(${dx}px)`;
      r.style.transform = '';
      if (e.type === 'pointerup') {
        // de klik na het vegen opent de mail niet
        r.addEventListener('click', stop, true);
        setTimeout(() => r.removeEventListener('click', stop, true), 80);
      }
      if (k && e.type === 'pointerup') {
        const a = s.arch;
        s.arch = null;
        if (k !== 'arch') a.remove();
        weg_();
        naar(k, van);
      } else {
        const x = s;
        s = null;
        x.vak.remove();
        speel(r, [{ transform: van }, { transform: 'none' }], 220).then(() => {
          x.arch.remove();
          r.getAnimations().forEach(a => a.cancel());
        });
      }
    };
    const stop = e => {
      e.stopImmediatePropagation();
      e.preventDefault();
    };
    r.addEventListener('pointerup', los);
    r.addEventListener('pointercancel', los);
  }
  function rijEl(m, zk) {
    const mp = waar(m),
      v = $('div', 'veeg'),
      r = $('button', 'rij' + (m.nieuw ? ' nieuw' : '')),
      d = $('span', 'mid'),
      wie = $('span', 'wie'),
      p = pc();
    wie.append(
      kleur($('span'), (m.uitg ? 'Aan ' : '') + m.n + (m.aantal > 1 ? ' (' + m.aantal + ')' : '')),
      $('span', 'k-klein', (zk && mp !== 'in' ? MAPPEN[mp] + ', ' : '') + wanneer(m.ts)),
    );
    d.append(
      wie,
      kleur($('span', 'ow'), m.s),
      (!zk && merk(m)) || kleur($('span', 'k-klein'), zk ? alsTekst(m).replace(/\s+/g, ' ') + ' ' + m.bij.map(b => b.n).join(' ') : (m.laatstIk ? 'Jij: ' : '') + m.snip, zk),
    );
    let ro = $('span', 'rond', m.i);
    if (mp === 'opv' && !zk) ro = datumRond(wd(m));
    r.append(ro, d);
    if (p) r.setAttribute('aria-current', m.id === st.open);
    v.append(r);
    v._id = m.id;
    if (mp === 'opv' && !zk) {
      v._ms = [m];
      v.dataset.volg = '';
    }
    const naar = (q, van) => {
      if (q === mp) return;
      const f = foto(),
        z = zoekM(m.id),
        t = bestem(z, q);
      weg(z, t, f, van, q);
    };
    if (norm(mp) === 'in' && !zk) veegbaar(r, v, naar);
    const sl = sleepbaar(r, [m], mp, naar, () => {
      if (mp === 'opv' && !zk) return volgMenu(r, { b: '', ms: [m], w: wd(m) }, naar);
      K.actiemenu(r, [
        ...Object.keys(DOEL)
          .filter(q => q !== mp && mp !== 'uit')
          .map(q => [(q === 'arch' ? 'Naar ' : 'Bij ') + DOEL[q][1], () => naar(q)]),
        ...(!['in', 'uit', 'rest'].includes(mp) ? [['Terug naar Mail', () => naar('in')]] : []),
        [
          m.nieuw ? 'Gelezen' : 'Ongelezen',
          () => {
            const z = zoekM(m.id);
            z.nieuw = z.nieuw ? 0 : 1;
            bewaar();
            lijst();
          },
        ],
        ['Naar Import op Drive', () => importeer(m)],
      ]);
    });
    r.onclick = e => {
      if (sl()) return;
      if (e.target.closest('.dd')) return kiesDatum(ro, { b: '', ms: [m], w: wd(m) });
      m.nieuw = 0;
      bewaar();
      if (p) {
        if (openM(m)) return;
        if (st.open === m.id && (st.map === 'in' || GR.includes(st.map))) return dichtM();
        st.open = m.id;
        for (const q of bak.querySelectorAll('.veeg')) {
          const b = q.querySelector('.rij');
          b.setAttribute('aria-current', q._id === m.id);
          if (q._id === m.id) b.classList.remove('nieuw');
        }
        leesM();
      } else {
        st.open = m.id;
        r.classList.remove('nieuw');
        leesM(1);
      }
    };
    return v;
  }
  function groepen() {
    if (!zij) return;
    const O = volgorde();
    zij.replaceChildren();
    for (const g of GR) {
      const s = $('section', 'groep'),
        h = $('h3', '', MAPPEN[g]),
        L = g === 'opv' ? O : st[DOOS[g]].map(m => ({ ms: [m] }));
      s.dataset.naar = g;
      h.append($('span', '', st[DOOS[g]].length || ''));
      s.append(h);
      const al = st['al' + g] || L.length <= 3;
      for (const x of al ? L : L.slice(0, 3)) s.append(x.b ? bundelEl(x) : rijEl(x.ms[0], false));
      if (L.length > 3) {
        const b = $('button', 'nog', al ? 'Minder tonen' : 'Nog ' + (L.length - 3) + ' tonen');
        b.onclick = () => {
          st['al' + g] = !al;
          groepen();
        };
        s.append(b);
      }
      if (!L.length) s.append($('p', 'k-klein niets', 'Niets'));
      zij.append(s);
    }
  }
  // bijlage, of de mail zelf als pdf, in de map Import op Drive
  const DRIVE =
    '<svg class="drive" viewBox="0 0 87.3 78" aria-hidden="true"><path fill="#0066da" d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8h-27.5c0 1.55.4 3.1 1.2 4.5z"/><path fill="#00ac47" d="m43.65 25-13.75-23.8c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44a9.06 9.06 0 0 0 -1.2 4.5h27.5z"/><path fill="#ea4335" d="m73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5h-27.502l5.852 11.5z"/><path fill="#00832d" d="m43.65 25 13.75-23.8c-1.35-.8-2.9-1.2-4.5-1.2h-18.5c-1.6 0-3.15.45-4.5 1.2z"/><path fill="#2684fc" d="m59.8 53h-32.3l-13.75 23.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z"/><path fill="#ffba00" d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3l-13.75 23.8 16.15 28h27.45c0-1.55-.4-3.1-1.2-4.5z"/></svg>';
  function driveKnop(m, uitleg, deel) {
    const in_ = m.imp?.[deel ? deel.msg + deel.deel : 'pdf'];
    const b = $('button', 'drk');
    b.innerHTML = DRIVE;
    if (in_) b.append(ic('vink'));
    b.title = in_ ? 'Staat in Import op Drive' : uitleg;
    b.setAttribute('aria-label', b.title);
    b.setAttribute('aria-pressed', !!in_);
    b.onclick = () => importeer(m, deel);
    return b;
  }
  // een ticket uit een mail: de bijlage rechtstreeks in de Wallet
  function walletKnop(x) {
    const W = parent.journalApp?.wallet;
    if (!W || !(/\.(pdf|pkpass|png|jpe?g|webp)$/i.test(x.n) || /pdf|pkpass/.test(x.type))) return [];
    const b = $('button', 'drk naarw');
    b.append(ic('ticket'));
    b.title = x.n + ' in je Wallet';
    b.setAttribute('aria-label', b.title);
    b.onclick = async () => {
      b.disabled = true;
      try {
        const r = await D.roep('bijlage', { msg: x.msg, deel: x.deel });
        W.neem(new File([D.b64(r.data)], x.n, { type: x.type }));
      } catch (e) {
        fout(e);
      }
      b.disabled = false;
    };
    return [b];
  }
  async function importeer(m, deel) {
    m = zoekM(m.id);
    deel = deel || m.bij[0];
    const k = deel ? deel.msg + deel.deel : 'pdf';
    if (m.imp?.[k]) {
      meld('Staat al in Import');
      return;
    }
    const toon = () => {
      lijst();
      if (app.querySelector('.sch')) ververs?.();
      else if (app.querySelector('.door')) doorV?.();
      else if (st.open === m.id) leesM();
    };
    const zet = v => {
      const z = zoekM(m.id);
      if (!z) return;
      z.imp = { ...z.imp, [k]: v };
      if (!v) delete z.imp[k];
      if (!Object.keys(z.imp).length) z.imp = null;
      toon();
    };
    zet('…');
    meld('Naar Import op Drive…');
    try {
      let r;
      if (deel) r = await D.roep('importeer', { msg: deel.msg, deel: deel.deel });
      else {
        await haalTekst([m]);
        const b = zoekM(m.id).msgs.at(-1);
        r = await D.roep('importeer', { msg: b.id, naam: m.s, html: alsPdf(m, b) });
      }
      zet(r.id);
      if (r.al) meld('Stond al in Import');
      else
        K.melding(meldH, 'In Import gezet', {
          knop: 'Ongedaan maken',
          actie: () => {
            zet(null);
            D.roep('importWeg', { id: r.id }).catch(fout);
          },
        });
    } catch (e) {
      zet(null);
      fout(e);
    }
  }
  // zijpaneel links: mappen, en het archief per afzender
  function paneel() {
    const dek = $('div', 'dek'),
      n = $('nav', 'paneel'),
      oud = document.activeElement;
    n.setAttribute('aria-label', 'Mappen');
    const dicht = () => {
        removeEventListener('keydown', tk);
        dek.style.pointerEvents = n.style.pointerEvents = 'none';
        oud?.isConnected && oud.focus({ preventScroll: true });
        speel(dek, [{ opacity: 1 }, { opacity: 0 }], 180).then(() => dek.remove());
        speel(n, [{ transform: 'none' }, { transform: 'translateX(-105%)' }], 220).then(() => n.remove());
      },
      tk = e => {
        if (e.key === 'Escape') dicht();
      };
    const ga = (k, a = null) => {
      dicht();
      st.q = null;
      st.zr = null;
      st.map = k;
      st.afz = a;
      st.open = null;
      st.blz = 0;
      const DD = [dek, n];
      mail();
      app.append(...DD);
      speel(
        bak,
        [
          { opacity: 0, transform: 'translateY(8px)' },
          { opacity: 1, transform: 'none' },
        ],
        240,
      );
    };
    const pi = (voor, t, na, aan, f) => {
      const b = $('button', 'pi'),
        v = voor instanceof Element ? voor : $('span');
      if (v !== voor) v.append(ic(voor));
      b.append(v, $('span', '', t));
      if (na) b.append($('span', '', na));
      b.setAttribute('aria-current', !!aan);
      b.onclick = f;
      return b;
    };
    n.append(
      pi('mail', 'Mail', st.m.length, st.map === 'in', () => ga('in')),
      pi('stuur', 'Verzonden', 0, st.map === 'uit', () => ga('uit')),
      pi('arch', 'Archief', 0, st.map === 'arch' && !st.afz, () => ga('arch')),
      pi('bak', 'Reclame opruimen', 0, false, () => {
        dicht();
        opruimBlad(null);
      }),
      $('h3', '', 'Archief per afzender'),
    );
    if (!GEH.afz)
      D.roep('afzenders')
        .then(r => {
          GEH.afz = r.afz.map(x => {
            const p = D.adressen(x.van)[0] || { n: x.a };
            return { a: x.a, n: p.n, c: x.c };
          });
          if (n.isConnected) vul();
        })
        .catch(() => {
          GEH.afz = null;
          if (n.isConnected) L.replaceChildren($('p', 'k-klein niets', 'Je afzenders laden lukt nu niet'));
        });
    const z = $('label', 'k-veld zoek'),
      i = $('input'),
      L = $('div', 'afz');
    z.append(ic('zoek'), i);
    i.placeholder = 'Zoek een afzender';
    i.setAttribute('aria-label', 'Zoek een afzender');
    const vul = () => {
      const q = i.value.trim().toLowerCase(),
        R = (GEH.afz || []).filter(x => x.n.toLowerCase().includes(q) || x.a.includes(q)).slice(0, 60);
      L.replaceChildren(...R.map(x => pi($('span', 'rond', D.kopje(x.n)), x.n, x.c, st.afz?.a === x.a && st.map === 'arch', () => ga('arch', x))));
      if (!GEH.afz) L.append($('p', 'k-klein niets', 'Laden…'));
      else if (q)
        L.append(
          pi('zoek', 'Zoek ' + i.value.trim() + ' in heel je archief', 0, false, () => {
            ga('in');
            st.q = 'from:' + i.value.trim();
            mail();
            zoekStraks();
          }),
        );
    };
    i.oninput = vul;
    vul();
    n.append(
      z,
      L,
      pi('uit', 'Uitloggen bij Google', 0, false, () => {
        zetNu().then(() => {
          if (!J.weg()) return meld('Er vertrekt nog een mail');
          uit = true;
          J.dicht();
        });
      }),
      pi('terug', 'Boekenplank', 0, false, () => {
        dicht();
        J.dicht();
      }),
    );
    dek.onclick = dicht;
    addEventListener('keydown', tk);
    app.append(dek, n);
    speel(dek, [{ opacity: 0 }, { opacity: 1 }], 220);
    speel(n, [{ transform: 'translateX(-105%)' }, { transform: 'none' }], 300);
    n.querySelector('.pi').focus({ preventScroll: true });
  }
  function lijst() {
    bak.replaceChildren();
    const nu = bak,
      O = st.q == null && st.map === 'opv' ? volgorde() : null;
    const L = rijen(),
      zk = st.q != null;
    const wacht = laadt();
    if (!L.length && (!zk || st.q.trim())) {
      const e = $('div', 'leeg'),
        d = !zk && st.map === 'in';
      e.append(
        ic(zk ? 'zoek' : d ? 'mail' : 'arch'),
        $('b', '', wacht ? (zk ? 'Zoeken in Gmail…' : 'Je mail laden…') : zk ? 'Niets gevonden' : d ? 'Niets meer te doen' : 'Hier staat nog niets'),
        $('span', '', wacht || zk ? '' : d ? 'Fijne ' + ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'][NU.getDay()] + ' nog.' : ''),
      );
      e.style.height = zk ? 'auto' : st.map === 'in' && st.rest.length ? '240px' : '';
      if (zk) e.style.paddingTop = '60px';
      nu.append(e);
    }
    if (!zk && st.map === 'in' && GEH.opruim && telO(GEH.opruim) >= 5) nu.prepend(opruimKaart());
    if (O) for (const x of O) nu.append(x.b ? bundelEl(x) : rijEl(x.ms[0], false));
    else for (const m of L) nu.append(rijEl(m, zk));
    groepen();
    if (zk) K.rol(cijfer, L.length);
    const vg = GEH.blad[bladS()];
    if (vg && (!zk || st.q.trim())) {
      const b = $('button', 'nog', 'Oudere mails tonen');
      b.onclick = () => {
        b.textContent = 'Laden…';
        b.disabled = true;
        haalLijst(true);
      };
      nu.append(b);
    }
    if (!pc() || zk) {
      const g = $('div', 'meer'),
        a = gmail();
      if (zk) {
        a.firstChild.textContent = 'Verder zoeken in Gmail';
        if (st.q.trim()) a.href = gmailUrl('#search/' + encodeURIComponent(st.q.trim()));
        a.setAttribute('aria-label', 'Verder zoeken in Gmail');
      } else a.firstChild.textContent = 'Openen in Gmail';
      g.append(a);
      if (!zk || st.q.trim()) queueMicrotask(() => bak === nu && nu.append(g));
    }
    // nieuwsbrieven en meldingen: gewone mails, onder de andere
    if (!zk && st.map === 'in' && st.rest.length) {
      const k = $('div', 'restk'),
        t = $('h3', '', 'Nieuwsbrieven');
      t.append($('span', '', st.rest.length));
      k.append(
        t,
        knop('stil', '', 'Alles archiveren', () => {
          const f = foto();
          if (st.rest.some(m => m.id === st.open)) st.open = null;
          for (const m of st.rest.slice()) {
            m.nieuw = 0;
            plaatsIn(m, 'arch');
          }
          bewaar();
          mail();
          meld('Opgeruimd', terugNaar(f));
        }),
      );
      nu.append(k, ...st.rest.map(m => rijEl(m, false)));
    }
  }
  function plaatsIn(m, naar) {
    for (const d of Object.values(DOOS)) st[d] = st[d].filter(x => x !== m);
    const L = st[DOOS[naar]];
    L.push(m);
    L.sort((a, b) => b.ts - a.ts);
  }
  // wat er met een mail gebeurt als je ze een bestemming geeft; geeft de melding terug
  function bestem(m, naar) {
    m.nieuw = 0;
    if (naar === 'opv') {
      if (!m.wn && m.a && m.a[1] >= NU) m.wn = [m.a[1], m.a[2]];
      return 'Bij Opvolgen' + (wd(m) ? ', ' + dt(wd(m)[0]) : '');
    }
    return { actie: 'Bij Actie gezet', lijst: 'Op je leeslijst', arch: 'Gearchiveerd', in: 'Terug in Mail' }[naar];
  }
  async function weg(m, t, f, van = 'none', naar, ook) {
    if (!f) f = foto();
    m = zoekM(m.id);
    const mp = waar(m);
    if (mp === 'uit') return;
    const rij = () => (st.q == null && st.map === 'in' ? [...st.m, ...st.rest] : rijen()),
      i = rij().indexOf(m),
      v = [...app.querySelectorAll('.lijf .veeg')].find(e => e._id === m.id),
      blijft = st.q != null;
    t = t || (mp === 'arch' ? 'Teruggezet in Mail' : 'Gearchiveerd');
    naar = naar || (mp === 'arch' ? 'in' : 'arch');
    if (naar === mp) return;
    plaatsIn(m, naar);
    bewaar();
    doorV?.();
    if (st.open === m.id && !(blijft && pc())) {
      const N = rij();
      st.open = pc() ? ((N[i] || N[i - 1])?.id ?? null) : null;
      if (st.open) {
        zoekM(st.open).nieuw = 0;
        bewaar();
      } else if (pc()) {
        if (st.map !== 'arch') st.map = 'in';
        meld(t, terugNaar(f, ook));
        mail();
        return;
      }
      sluit();
    }
    if (blijft) {
      meld(t, terugNaar(f, ook));
      lijst();
      if (pc()) leesM();
      return;
    }
    K.rol(cijfer, rijen().length, -1);
    meld(t, terugNaar(f, ook));
    if (v) {
      await speel(v.querySelector('.rij'), [{ transform: van }, { transform: `translateX(${van.includes('(-') ? -105 : 105}%)` }], 200);
      await speel(v, [{ height: v.offsetHeight + 'px' }, { height: 0 }], 180);
    }
    if (!v || v.isConnected) lijst();
  }
  function sluit() {
    if (pc()) return leesM();
    const l = lees;
    lees = null;
    app.classList.remove('leest');
    if (l) {
      l.inert = true;
      speel(l, [{ transform: 'none' }, { transform: 'translateX(100%)' }], 220).then(() => l.remove());
    }
  }
  function leesM(schuif) {
    const m = zoekM(st.open),
      n = $('section', 'lees');
    app.classList.toggle('leest', !!m);
    app.classList.toggle('nul', st.q == null && !rijen().length);
    if (!m) {
      const e = $('div', 'leeg');
      e.append($('span', '', 'Kies een mail om te lezen'));
      if (!rijen().length) e.firstChild.textContent = st.q != null ? 'Zoekt in al je mappen' : '';
      n.append(e);
      plaats(n);
      return;
    }
    if (m.nieuw) {
      m.nieuw = 0;
      bewaar();
    }
    const wm = waar(m),
      h = $('div', 'lkop'),
      t = $('div', 'tekst');
    h.append(
      knop(
        'rond stil',
        'terug',
        '',
        () => {
          st.open = null;
          lijst();
          sluit();
        },
        'Terug naar de lijst',
      ),
      gmail(m),
    );
    h.firstChild.classList.add('sluit');
    inhoud(m, t);
    const o = $('div', 'doe'),
      ac = $('div', 'acties'),
      f = $('button', 'antw');
    ac.append(
      knop('', 'taak', 'Taak', () => lade('taak', m)),
      knop('', 'cal', 'Afspraak', () => lade('afs', m)),
      knop(
        '',
        wm === 'arch' ? 'mail' : 'arch',
        wm === 'arch' ? (pc() ? 'Terugzetten' : 'Terug') : pc() ? 'Archiveren' : 'Archief',
        () => weg(m),
        wm === 'arch' ? 'Terugzetten in Mail' : 'Archiveren',
      ),
    );
    if (wm === 'uit') ac.lastChild.remove();
    else if (!m.bij.length) ac.lastChild.before(driveKnop(m, 'Mail als pdf naar Import op Drive'));
    if (m.klad) f.append($('b', '', 'Concept'), kort(m.klad.h) || 'nog zonder tekst');
    else f.append(m.uitg ? 'Nog iets sturen' : m.laatstIk ? 'Nog iets antwoorden' : 'Antwoorden');
    f.onclick = () => schrijf(m, f);
    o.append(ac, f);
    n.append(h, t, o);
    plaats(n);
    if (schuif) speel(n, [{ transform: 'translateX(100%)' }, { transform: 'none' }], 320);
  }
  // een alinea gewone tekst: een dag die nog komt is een knop, een webadres een link
  function alinea(m, b, z) {
    const p = $('p'),
      T = [];
    p.style.whiteSpace = 'pre-line';
    for (const x of D.datums(z, b.ts))
      if (x.d >= NU)
        T.push([
          x.i,
          x.n,
          () => {
            const k = $('button', 'datum', z.substr(x.i, x.n));
            k.setAttribute('aria-label', k.textContent + ', in agenda zetten');
            k.onclick = () => lade('afs', m, [m.s, x.d, x.u]);
            return k;
          },
        ]);
    for (const x of z.matchAll(/https?:\/\/[^\s<>()"]+[^\s<>()".,;:!?]/g))
      T.push([
        x.index,
        x[0].length,
        () => {
          const a = $('a', 'web', x[0].replace(/^https?:\/\/(www\.)?/, '').slice(0, 42) + (x[0].length > 52 ? '…' : ''));
          a.href = x[0];
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          return a;
        },
      ]);
    let i = 0;
    for (const [q, n, f] of T.sort((a, b) => a[0] - b[0])) {
      if (q < i) continue;
      p.append(z.slice(i, q), f());
      i = q + n;
    }
    p.append(z.slice(i));
    return p;
  }
  /* een mail met opmaak: een afgesloten kader zonder scripts, dat niets van buiten laadt tot je om de beelden vraagt
   (zo weet een nieuwsbrief niet dat je ze opende) */
  function kader(m, b) {
    const w = $('div', 'kader'),
      f = $('iframe');
    f.setAttribute('sandbox', 'allow-same-origin allow-popups allow-popups-to-escape-sandbox');
    f.title = 'Mail van ' + m.n;
    f.referrerPolicy = 'no-referrer';
    const extern = /<img[^>]+src\s*=\s*["']?https?:|background\s*[=:][^>]*https?:/i.test(b.html);
    const zet = () => {
      const beeld = b.beeld || J.beeld();
      w.classList.remove('kaal');
      f.srcdoc = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:${beeld ? ' https: http:' : ''}"><meta name="referrer" content="no-referrer"><style>html{color-scheme:light}body{margin:0;padding:2px;font:16px/1.55 system-ui,sans-serif;color:#26221e;background:#fff;overflow-wrap:break-word;overflow:hidden}img{max-width:100%}img:not([width]){height:auto}${beeld ? '' : 'img[src^=http i],img:not([src]){visibility:hidden}'}pre{white-space:pre-wrap}.smal :is(table,td,th,div,img,p){max-width:100%!important;min-width:0!important}.smal :is(table,td,div):is([width],[style*=width]){width:auto!important}</style></head><body>${D.schoon(b.html, true)}</body></html>`;
      knopB.hidden = !extern || beeld;
      f.onload = () => {
        // enkel beelden: geen leeg wit vlak, maar zeggen wat er is
        if (extern && !beeld && f.contentDocument?.body && f.contentDocument.body.innerText.trim().length < 40) w.classList.add('kaal');
        klaar();
      };
    };
    const knopB = knop('stil', '', 'Beelden tonen', () =>
      K.actiemenu(knopB, [
        [
          'Voor deze mail',
          () => {
            b.beeld = true;
            zet();
          },
        ],
        [
          'Altijd, voor elke mail',
          () => {
            J.beeld(true);
            zet();
          },
        ],
      ]),
    );
    const klaar = () => {
      const d = f.contentDocument;
      if (!d?.body) return;
      const maat = () => {
        if (!f.isConnected) return;
        const R = d.documentElement,
          br = f.clientWidth,
          breed = () => Math.max(R.scrollWidth, d.body.scrollWidth);
        d.body.style.zoom = 1;
        d.body.classList.remove('smal');
        if (breed() > br + 2) d.body.classList.add('smal'); // vaste breedtes loslaten, zodat de letters leesbaar blijven
        if (breed() > br + 2) d.body.style.zoom = br / breed(); // en wat dan nog te breed is, verkleinen
        f.style.height = '0';
        f.style.height = Math.ceil(Math.max(R.scrollHeight, d.body.getBoundingClientRect().bottom, d.body.scrollHeight * (+d.body.style.zoom || 1))) + 4 + 'px';
      };
      maat();
      setTimeout(maat, 60);
      d.addEventListener('load', maat, true);
      let W = f.clientWidth;
      new ResizeObserver(() => {
        if (f.clientWidth !== W) {
          W = f.clientWidth;
          maat();
        }
      }).observe(f);
      d.addEventListener('keydown', e =>
        document.body.dispatchEvent(new KeyboardEvent('keydown', { key: e.key, ctrlKey: e.ctrlKey, metaKey: e.metaKey, altKey: e.altKey, bubbles: true, cancelable: true })),
      );
      for (const i of d.querySelectorAll('img[src^="cid:"]')) {
        const x = b.bij.find(q => q.cid === i.getAttribute('src').slice(4));
        if (x && /^image\/(png|jpe?g|gif|webp)$/.test(x.type) && x.maat < 4e6)
          D.roep('bijlage', { msg: x.msg, deel: x.deel })
            .then(r => {
              i.src = 'data:' + x.type + ';base64,' + r.data.replace(/-/g, '+').replace(/_/g, '/');
            })
            .catch(() => {});
        else i.remove();
      }
    };
    w.append($('p', '', 'Deze mail bestaat uit beelden.'), knopB, f);
    zet();
    return w;
  }
  function lichaam(m, b) {
    const L = $('div', 'lichaam');
    const vul = () => {
      L.replaceChildren();
      if (!b.v) return L.append($('p', 'k-klein', 'Laden…'));
      if (b.rijk && !b.gewoon) L.append(kader(m, b));
      else for (const z of b.v) L.append(alinea(m, b, z));
      const r = $('div', 'bijk');
      if (b.html && (b.rijk || /<(table|img|b|strong|ul|a)\b/i.test(b.html)))
        r.append(
          knop('stil', '', b.rijk && !b.gewoon ? 'Enkel tekst' : 'Met opmaak', () => {
            if (b.rijk) b.gewoon = !b.gewoon;
            else {
              b.rijk = true;
              b.gewoon = false;
            }
            vul();
          }),
        );
      if (b.oud && !(b.rijk && !b.gewoon)) {
        const o = knop('stil', '', 'Wat eronder hing', () => {
          const x = $('div', 'oudt', b.oud.replace(/^>+ ?/gm, ''));
          o.replaceWith(x);
        });
        r.append(o);
      }
      if (r.children.length) L.append(r);
    };
    vul();
    if (!b.v)
      haalTekst([m]).then(vul, e => {
        L.replaceChildren($('p', 'k-klein', 'Deze mail laden lukt nu niet.'));
        fout(e);
      });
    return L;
  }
  // pdf en foto's openen in een nieuw tabblad, al de rest wordt gedownload
  function openBij(x, k) {
    const type = x.type.toLowerCase() === 'application/octet-stream' && /\.pdf$/i.test(x.n) ? 'application/pdf' : x.type.toLowerCase(),
      kijk = /^(application\/pdf|image\/(png|jpe?g|gif|webp))$/.test(type),
      w = kijk ? window.open('about:blank', '_blank') : null;
    k.classList.add('bezig');
    D.roep('bijlage', { msg: x.msg, deel: x.deel })
      .then(r => {
        const u = URL.createObjectURL(new Blob([D.b64(r.data)], { type: kijk ? type : 'application/octet-stream' }));
        if (w) w.location.href = u;
        else {
          const a = $('a');
          a.href = u;
          a.download = x.n;
          a.click();
        }
        setTimeout(() => URL.revokeObjectURL(u), 120000);
      })
      .catch(e => {
        w?.close();
        fout(e);
      })
      .finally(() => k.classList.remove('bezig'));
  }
  const lang = b => {
    const d = new Date(b.ts),
      n = wanneer(b.ts);
    return /^\d\du/.test(n) ? 'vandaag, ' + n : n + (n === 'gisteren' || NU - d < 7 * 864e5 ? ', ' + uur(d) : '');
  };
  function inhoud(m, t) {
    const h = hoofd(m),
      i = m.msgs.indexOf(h),
      van = $('div', 'van'),
      vt = $('div'),
      cc = D.adressen(h.cc),
      wie = $('b', '', (m.uitg ? 'Aan ' : '') + m.n);
    wie.title = m.a_;
    vt.append(wie, $('span', 'k-klein', lang(h) + (cc.length ? ', cc ' + cc.map(x => x.n).join(', ') : '')));
    van.append($('div', 'rond', m.i), vt);
    t.append($('h2', 'k-titel', m.s), van);
    if (waar(m) === 'opv' && !app.querySelector('.sch')) {
      const tx = $('span'),
        k = knop('klein nodig', 'cal', '', () => {
          kiesDatum(k, { b: '', ms: [zoekM(m.id)], w: wd(m) }, () => {
            vul();
            herteken();
          });
        }),
        vul = () => {
          const w = wd(zoekM(m.id));
          tx.textContent = w ? dt(w[0]) + ', ' + dagen(w[0]).toLowerCase() : 'Datum kiezen';
        };
      k.append(tx);
      vul();
      t.append(k);
    }
    for (const x of m.bij.slice(0, 20)) {
      const w = $('div', 'bijrij'),
        a = $('button', 'bijl');
      a.append(ic('clip'), $('span', '', x.n), ic('uit'));
      a.setAttribute('aria-label', x.n + ' openen');
      a.onclick = () => openBij(x, a);
      w.append(a, ...walletKnop(x), driveKnop(m, x.n + ' naar Import op Drive', x));
      t.append(w);
    }
    t.append(lichaam(m, h));
    const ander = (b, L) => {
      const u = $('div', 'uit');
      u.append($('span', 'k-klein', (b.ik ? 'Jij' : D.adressen(b.van)[0]?.n || '') + ', ' + (b.bezig ? 'vertrekt zo' : lang(b))), lichaam(m, b));
      L.append(u);
    };
    for (const b of m.msgs.slice(i + 1)) ander(b, t);
    if (i > 0) {
      const k = knop('stil eerder', '', i === 1 ? '1 eerder bericht' : i + ' eerdere berichten', () => {
        const L = $('div');
        for (const b of m.msgs.slice(0, i).reverse()) ander(b, L);
        k.replaceWith(L);
      });
      t.append(k);
    }
    if (m.taak || m.afs) {
      const a = $('div', 'afl' + (m.afs?.[3] ? ' po' : '')),
        x = m.taak || [m.afs[0], dt(m.afs[1]) + ', ' + m.afs[2]];
      a.append(ic(m.taak ? 'taak' : 'cal'), $('b', '', x[0]), $('span', 'k-klein', x[1]));
      t.append(a);
    }
  }
  function plaats(n) {
    if (lees) lees.replaceWith(n);
    else (app.querySelector('.lijf').after(n), pc() ? app.querySelector('.lijf').append(n) : app.querySelector('.scherm').append(n));
    lees = n;
  }

  /* doornemen: elke mail krijgt één beslissing, dan komt de volgende */
  function door() {
    const L = [...st.m.map(m => m.id), ...(st.rest.length ? ['rest'] : [])],
      oud = [],
      n = $('div', 'door'),
      kop = $('div', 'dkop'),
      tel = $('div', 'teller'),
      tb = $('b'),
      ts = $('span', 'k-klein'),
      bar = $('div', 'voort'),
      bi = $('i'),
      S = $('div', 'stapel'),
      V = {},
      uit = { actie: 0, opv: 0, lijst: 0, arch: 0, over: 0 };
    let i = 0,
      kaart = null,
      bezig = false;
    const dicht = () => {
      doorV = null;
      removeEventListener('keydown', toets);
      st.open = null;
      app.classList.remove('deur');
      speel(n, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(16px)' }], 200).then(() => mail());
    };
    const terug = knop(
        'rond stil',
        'undo',
        '',
        () => {
          const o = oud.pop();
          if (!o) return;
          Object.assign(st, o.f);
          bewaar();
          i = o.i;
          Object.assign(uit, o.uit);
          zeg('Teruggezet');
          toon(o.kant);
        },
        'Vorige beslissing terugnemen',
      ),
      over = knop('stil', '', 'Overslaan', () => ga('over'));
    tel.append(tb, ts);
    kop.append(knop('rond stil sluit', 'terug', '', dicht, 'Doornemen stoppen'), tel, terug, over);
    bar.append(bi);
    const zeg = t => {
      ts.textContent = t;
      speel(
        ts,
        [
          { opacity: 0, transform: 'translateY(6px)' },
          { opacity: 1, transform: 'none' },
        ],
        220,
      );
    };
    const stand = () => {
      tb.textContent = i < L.length ? i + 1 + ' van ' + L.length : 'Klaar';
      bi.style.transform = `scaleX(${i / L.length})`;
      terug.disabled = !oud.length;
      over.hidden = i >= L.length;
      S.classList.toggle('zonder', L[i] === 'rest' || i >= L.length);
    };
    for (const d of ['arch', 'actie', 'opv', 'lijst']) {
      const [t, naam, ico] = DOEL[d],
        b = (V[d] = $('button', 'vak ' + d));
      b.append(ic(ico), $('span', '', naam));
      if (pc()) b.append($('kbd', '', t.toUpperCase()));
      b.setAttribute('aria-label', naam);
      b.onclick = () => ga(d);
    }
    const toon = kant => {
      S.replaceChildren(...Object.values(V));
      S.classList.remove('links', 'rechts');
      stand();
      if (i >= L.length) return slot();
      for (let q = 1; q < Math.min(3, L.length - i); q++) S.append($('div', 'ondr'));
      const m = L[i] === 'rest' ? null : zoekM(L[i]),
        k = (kaart = $('div', 'kaart')),
        t = $('div', 'tekst');
      k._m = m;
      k.append(t);
      S.append(k);
      if (m) {
        inhoud(m, t);
        const a = knop('stil antk', '', m.klad ? 'Concept' : 'Antwoorden', () => {
          st.open = m.id;
          lijst();
          leesM();
          schrijf(m, a);
        });
        t.querySelector('.van').append(a);
        sleep(k);
      } else {
        t.append($('h2', 'k-titel', st.rest.length + ' nieuwsbrieven en meldingen'));
        const p = $('p', 'k-klein', 'Vink aan wat je wilt lezen. De rest gaat naar je archief.');
        p.style.margin = '6px 0 8px';
        const u = $('div', 'nbr');
        for (const r of st.rest) {
          const w = $('label', 'k-af'),
            c = $('input', 'k-vink'),
            x = $('span');
          c.type = 'checkbox';
          c._id = r.id;
          x.append($('b', '', r.n), r.s);
          w.append(c, x);
          u.append(w);
        }
        const f = $('div', 'voet');
        f.style.marginTop = '18px';
        const kn = knop('hoofd', '', 'Alles archiveren', () => ga('rest'));
        u.onchange = () => {
          const z = u.querySelectorAll(':checked').length;
          kn.textContent = z ? z + ' naar leeslijst, rest archiveren' : 'Alles archiveren';
        };
        f.append(kn);
        t.append(p, u, f);
      }
      speel(
        k,
        kant
          ? [{ transform: `translate(${kant[0] * 110}%,${kant[1] * 110}%) rotate(${kant[0] * 8}deg)` }, { transform: 'none' }]
          : [
              { transform: 'translateY(10px) scale(.965)', opacity: 0.6 },
              { transform: 'none', opacity: 1 },
            ],
        kant ? 320 : 220,
      ).then(() => k.getAnimations().forEach(a => a.cancel()));
    };
    const ga = (d, van) => {
      if (bezig || i >= L.length) return;
      const m = kaart._m;
      if (!m && !['rest', 'over'].includes(d)) return;
      const f = foto(),
        kant = d === 'over' ? [0, 1] : d === 'rest' ? [1, 0] : DOEL[d].slice(3);
      oud.push({ f, i, uit: { ...uit }, kant });
      if (d === 'rest') {
        const g = new Set([...kaart.querySelectorAll('.k-vink:checked')].map(c => c._id));
        for (const r of st.rest.slice()) {
          const n = g.has(r.id) ? 'lijst' : 'arch';
          if (n === 'arch') r.nieuw = 0;
          plaatsIn(r, n);
          uit[n]++;
        }
        bewaar();
        zeg('Nieuwsbrieven opgeruimd');
      } else if (d === 'over') {
        uit.over++;
        zeg('Blijft in Mail');
      } else {
        const z = zoekM(m.id);
        zeg(bestem(z, d));
        plaatsIn(z, d);
        bewaar();
        uit[d]++;
        const b = V[d];
        b.classList.remove('hier');
        b.classList.add('druk');
        if (!van) S.classList.add(d === 'arch' ? 'links' : 'rechts');
        setTimeout(() => {
          b.classList.remove('druk');
          S.classList.remove('links', 'rechts');
        }, 260);
      }
      i++;
      const w = kaart;
      w.style.zIndex = 5;
      w.inert = true;
      bezig = true;
      const verder = () => {
        bezig = false;
        toon();
      };
      const z = V[d] && m ? V[d] : null;
      let naar = `translate(${kant[0] * 120}%,${kant[1] * 115}%) rotate(${kant[0] * 9}deg)`;
      // de kaart verdwijnt in het vak
      if (z) {
        const q = S.getBoundingClientRect(),
          x = z.offsetLeft + z.offsetWidth / 2 + q.left,
          y = z.offsetTop + z.offsetHeight / 2 + q.top,
          o = van ? van.o : [q.left + q.width / 2, q.top + q.height / 2];
        if (!van) w.style.transformOrigin = '50% 50%';
        naar = `translate(${x - o[0]}px,${y - o[1]}px) scale(.06)`;
      }
      speel(
        w,
        [
          { transform: van ? van.t : 'none', opacity: 1 },
          { opacity: 1, offset: 0.7 },
          { transform: naar, opacity: 0 },
        ],
        z ? 240 : 190,
      ).then(verder);
    };
    // slepen: links is archief, rechts kiest de hoogte van je vinger het vak
    function sleep(k) {
      let x0 = null,
        y0,
        aan = false,
        doel = null,
        t = '';
      k.addEventListener(
        'click',
        e => {
          if (aan) {
            e.preventDefault();
            e.stopPropagation();
            aan = false;
          }
        },
        true,
      );
      k.ondragstart = e => e.preventDefault();
      k.onpointerdown = e => {
        if (e.button || bezig) return;
        x0 = e.clientX;
        y0 = e.clientY;
        aan = false;
        doel = null;
      };
      k.onpointermove = e => {
        if (x0 == null) return;
        const dx = e.clientX - x0,
          dy = e.clientY - y0;
        if (!aan) {
          if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy)) return;
          aan = true;
          k.setPointerCapture(e.pointerId);
          const q = k.getBoundingClientRect();
          k.style.transformOrigin = x0 - q.left + 'px ' + (y0 - q.top) + 'px';
          k.classList.add('vast');
          k.getAnimations().forEach(a => a.cancel());
        }
        const f = Math.min(1, Math.abs(dx) / (pc() ? 260 : 130));
        t = `translate(${dx}px,${dy}px) scale(${1 - f * 0.5}) rotate(${dx / 60}deg)`;
        k.style.transform = t;
        S.classList.toggle('links', dx < -12);
        S.classList.toggle('rechts', dx > 12);
        const q = S.getBoundingClientRect(),
          h = (e.clientY - q.top) / q.height,
          ver = Math.abs(dx) > (pc() ? 110 : 64),
          n = !ver ? null : dx < 0 ? 'arch' : h < 1 / 3 ? 'actie' : h < 2 / 3 ? 'opv' : 'lijst';
        if (n !== doel) {
          doel = n;
          for (const d in V) V[d].classList.toggle('hier', d === n);
          if (n)
            try {
              navigator.vibrate?.(6);
            } catch {}
        }
      };
      k.onpointerup = k.onpointercancel = e => {
        if (x0 == null) return;
        const o = [x0, y0];
        x0 = null;
        if (!aan) return;
        k.classList.remove('vast');
        k.style.transform = '';
        for (const d in V) V[d].classList.remove('hier');
        if (e.type === 'pointerup' && doel) ga(doel, { t, o });
        else {
          S.classList.remove('links', 'rechts');
          speel(k, [{ transform: t }, { transform: 'none' }], 260).then(() => k.getAnimations().forEach(a => a.cancel()));
        }
      };
    }
    const slot = () => {
      const e = $('div', 'slot'),
        u = $('ul'),
        R = [
          ['actie', 'taak', 'bij Actie'],
          ['opv', 'klok', 'bij Opvolgen'],
          ['lijst', 'boek', 'op je leeslijst'],
          ['arch', 'arch', 'in je archief'],
          ['over', 'mail', 'nog in Mail'],
        ];
      for (const [k, ico, t] of R)
        if (uit[k]) {
          const li = $('li');
          li.append(ic(ico), $('b', '', uit[k]), $('span', '', t));
          u.append(li);
        }
      const b = knop('hoofd', '', 'Terug naar Mail', dicht);
      e.append($('h2', 'k-titel', 'Je bent erdoor'), u, b);
      S.append(e);
      e.style.height = '100%';
      speel(
        e,
        [
          { opacity: 0, transform: 'translateY(12px)' },
          { opacity: 1, transform: 'none' },
        ],
        300,
      );
      b.focus({ preventScroll: true });
    };
    const toets = e => {
      if (!n.isConnected) {
        removeEventListener('keydown', toets);
        return;
      }
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.target.closest?.('[contenteditable],textarea,input:not([type=checkbox])') ||
        app.querySelector('.dek,.sch') ||
        document.querySelector('.k-dek')
      )
        return;
      const k = e.key.toLowerCase(),
        d = Object.keys(DOEL).find(d => DOEL[d][0] === k) || { arrowleft: 'arch' }[k];
      if (d) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!e.repeat) ga(d);
      } else if (k === 'z') {
        e.preventDefault();
        terug.click();
      } else if (k === 'i') {
        if (kaart?._m) importeer(kaart._m);
      } else if (k === 's') ga('over');
      else if (k === 'r') {
        e.preventDefault();
        kaart?.querySelector('.antk')?.click();
      } else if (k === 'escape') dicht();
    };
    doorV = () => {
      if (bezig || i >= L.length) return;
      const m = kaart._m,
        z = m && zoekM(m.id);
      if (m && waar(z) !== 'in') {
        oud.length = 0;
        uit[waar(z)] != null && uit[waar(z)]++;
        i++;
      }
      toon();
    };
    addEventListener('keydown', toets);
    n.append(kop, bar, S);
    if (meldH) meldH.replaceChildren();
    app.classList.add('deur');
    app.append(n);
    ts.textContent = pc() ? 'Sleep de kaart, of gebruik één toets' : 'Sleep naar een vak';
    toon();
    speel(
      n,
      [
        { opacity: 0, transform: 'translateY(16px)' },
        { opacity: 1, transform: 'none' },
      ],
      260,
    );
  }
  // dezelfde toetsen werken ook gewoon in de lijst op pc
  addEventListener('keydown', e => {
    if (
      !app ||
      !pc() ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.repeat ||
      e.target.closest?.('[contenteditable],textarea,input,select') ||
      app.querySelector('.dek,.sch,.door') ||
      document.querySelector('.k-dek,.k-pop.los')
    )
      return;
    const m = zoekM(st.open),
      k = e.key.toLowerCase(),
      d = Object.keys(DOEL).find(d => DOEL[d][0] === k);
    if (!m) {
      if (k === 'arrowdown') {
        e.preventDefault();
        bak.querySelector('.rij')?.click();
      }
      return;
    }
    if (k === 'escape' && (st.map === 'in' || GR.includes(st.map))) dichtM();
    else if (k === 'i') importeer(m);
    else if (d && waar(m) !== 'uit' && waar(m) !== d) {
      e.preventDefault();
      const f = foto(),
        t = bestem(m, d);
      weg(m, t, f, 'none', d);
    } else if (k === 'r') {
      e.preventDefault();
      lees.querySelector('.antw')?.click();
    } else if (k === 'arrowdown' || k === 'arrowup' || k === 'j') {
      const R = [...bak.querySelectorAll('.rij')],
        q = R.findIndex(x => x.getAttribute('aria-current') === 'true') + (k === 'arrowup' ? -1 : 1);
      if (R[q]) {
        e.preventDefault();
        R[q].click();
        R[q].scrollIntoView({ block: 'nearest' });
      }
    }
  });

  /* schrijven: antwoord (met de mail erbij) of een nieuwe mail */
  let ververs = null;
  const zelf = x => x.a.toLowerCase() === (GEH.wie || '').toLowerCase();
  const naarWie = m => {
    const h = hoofd(m);
    return m.uitg ? D.adressen(h.aan) : D.adressen(h.antw || h.van).slice(0, 1);
  };
  const ookNaar = m => {
    const h = hoofd(m),
      al = new Set(naarWie(m).map(x => x.a.toLowerCase()));
    return [...D.adressen(m.uitg ? '' : h.aan), ...D.adressen(h.cc)].filter(x => !zelf(x) && !al.has(x.a.toLowerCase()) && al.add(x.a.toLowerCase()));
  };
  // iedereen die je kent: je contacten, en wie je mailde
  function mensenLijst() {
    const T = new Map();
    for (const x of [...J.mensen(), ...alle().flatMap(m => m.msgs.flatMap(b => D.adressen(b.van)))])
      if (/@/.test(x.a) && !/no-?reply|donotreply/i.test(x.a) && !zelf(x) && !T.has(x.a.toLowerCase())) T.set(x.a.toLowerCase(), { n: x.n, a: x.a });
    return [...T.values()];
  }
  const citaat = (m, b, door) => {
    const kop = door
        ? `---------- Doorgestuurd bericht ----------<br>Van: ${esc(b.van)}<br>Datum: ${dt(new Date(b.ts))} ${new Date(b.ts).getFullYear()}, ${uur(new Date(b.ts))}<br>Onderwerp: ${esc(b.ond)}<br>Aan: ${esc(b.aan)}<br><br>`
        : `Op ${dt(new Date(b.ts))} ${new Date(b.ts).getFullYear()} om ${uur(new Date(b.ts))} schreef ${esc(b.van)}:<br>`,
      h = b.html ? D.schoon(b.html) : tekstHtml((b.v || []).join('\n\n')),
      z = h.replace(/<img[^>]+src="cid:[^>]*>/gi, '');
    return '<br><div class="gmail_quote">' + kop + (door ? z : '<blockquote style="margin:0 0 0 .8ex;border-left:1px solid #ccc;padding-left:1ex">' + z + '</blockquote>') + '</div>';
  };
  function schrijf(m, van) {
    const k = (m ? m.klad : st.nw) || { h: '', soort: 0, hand: true, aan: m ? naarWie(m) : [], cc: [], bcc: [], bij: [], ond: '' },
      MENSEN = mensenLijst(),
      s = $('div', 'sch' + (m ? '' : ' los')),
      ap = $('div', 'ap'),
      kop = $('div', 'skop'),
      blok = $('div', 'blok'),
      aan = $('div', 'aan'),
      blad = $('div', 'blad2'),
      bijs = $('div', 'bijs'),
      balk = $('div', 'balk'),
      stand = $('span', 'k-klein rek'),
      A = app.getBoundingClientRect(),
      R = van.getBoundingClientRect(),
      gsm = !pc();
    const vol = () => plat(k.h) || k.bij.length || (!m && (k.aan.length || k.cc.length || k.bcc.length || k.ond));
    // wat er naar Gmail gaat; je concept staat daar ook bij je concepten
    const pakket = () => {
      const h = m && hoofd(m),
        door = k.soort === 2;
      return {
        aan: k.aan,
        cc: k.cc,
        bcc: k.bcc,
        ond: m ? (door ? 'Fwd: ' : 'Re: ') + m.s : k.ond,
        html: '<div>' + D.schoon(k.h) + '</div>' + (k.hand && GEH.hand ? '<br>' + GEH.hand : '') + (m ? citaat(m, h, door) : ''),
        tekst:
          D.plat(k.h) +
          (k.hand && GEH.hand ? '\n\n' + D.plat(GEH.hand) : '') +
          (m && h.v ? '\n\n' + (door ? 'Doorgestuurd bericht van ' : 'Eerder schreef ') + h.van + ':\n' + h.v.join('\n\n').replace(/^/gm, '> ') : ''),
        bij: k.bij.map(({ n, type, b64, msg, deel }) => (msg ? { n, msg, deel } : { n, type, b64 })),
        op: m && !door ? h.id : '',
        gesprek: m && !door && !/^lokaal/.test(m.id) ? m.id : '',
        concept: k.concept,
      };
    };
    let gewist = false;
    const inGmail = () => {
      clearTimeout(cT);
      if (gewist || !cN) return k.cp;
      cN = 0;
      const p = () =>
        vol() && !gewist
          ? D.roep('concept', { ...pakket(), bij: [] }).then(r => {
              k.concept = r.concept;
            })
          : k.concept
            ? D.roep('conceptWeg', { concept: k.concept }).then(() => {
                k.concept = '';
              })
            : 0;
      return (k.cp = Promise.resolve(k.cp)
        .then(p)
        .then(
          () => {
            if (s.isConnected && vol() && !cN) stand.textContent = 'Concept bewaard';
          },
          e => {
            console.warn('concept', e);
            if (s.isConnected) stand.textContent = 'Concept nog niet bewaard';
          },
        ));
    };
    let cT = 0,
      cN = 0;
    const bewaar = () => {
      cN++;
      clearTimeout(cT);
      cT = setTimeout(inGmail, 3000);
      k.h = blad.innerHTML;
      blad.classList.toggle('leeg2', !plat(k.h) && !blad.querySelector('ul,blockquote'));
      const v = vol() ? k : null;
      if (m) m.klad = v;
      else st.nw = v;
      stand.textContent = '';
    };
    const weg_ = () => {
      inGmail();
      ververs = null;
      removeEventListener('keydown', toets);
      document.body.classList.remove('schrijft');
      zetHoogte();
      lijst();
      if (m) leesM();
      doorV?.();
      s.inert = true;
      const doel = (m ? lees?.querySelector('.antw') : app.querySelector('.kop>:last-child'))?.getBoundingClientRect(),
        B = app.getBoundingClientRect();
      speel(
        s,
        [
          { clipPath: 'inset(0 0 0 0 round 26px)', opacity: 1 },
          (doel && { clipPath: `inset(${doel.top - B.top}px ${B.right - doel.right}px ${B.bottom - doel.bottom}px ${doel.left - B.left}px round 26px)`, opacity: 0 }) || { opacity: 0 },
        ],
        260,
      ).then(() => s.remove());
    };
    const toets = e => {
      if (!s.isConnected) {
        removeEventListener('keydown', toets);
        return;
      }
      if (app.querySelector('.dek') || document.querySelector('.k-dek')) return;
      if (e.key === 'Escape') weg_();
      else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        stuur();
      }
    };
    // het vliegtuigje vertrekt uit de knop
    const vlieg = () => {
      if (rm.matches) return;
      const q = balk.querySelector('.hoofd svg').getBoundingClientRect(),
        v = $('span', 'k vlucht');
      v.append(ic('stuur'));
      v.style.left = q.left + 'px';
      v.style.top = q.top + 'px';
      document.body.append(v);
      const x = Math.min(170, innerWidth - q.left - 30);
      v.animate(
        [
          { transform: 'none', opacity: 1 },
          { transform: `translate(${x * 0.35}px,-40px) scale(1.25) rotate(4deg)`, opacity: 1, offset: 0.45 },
          { transform: `translate(${x}px,-230px) scale(.7) rotate(-12deg)`, opacity: 0 },
        ],
        { duration: 760, easing: 'cubic-bezier(.45,.05,.6,1)' },
      ).finished.finally(() => v.remove());
    };
    const stuur = arch => {
      for (const w in RIJ) {
        const x = RIJ[w].querySelector('input');
        if (x?.value.trim() && !erbij(w, x.value)) return;
      }
      if (!k.aan.length) {
        blok.classList.remove('dicht');
        const inp = aan.querySelector('input');
        schud(aan);
        inp.focus();
        return;
      }
      if (!vol() || (m && k.soort !== 2 && !plat(k.h) && !k.bij.length)) {
        blad.focus();
        return;
      }
      if (m && !hoofd(m).v) {
        meld('De mail laadt nog, probeer zo opnieuw');
        return;
      }
      if (!navigator.onLine) {
        meld('Geen internet: verstuur ze zodra je weer online bent');
        return;
      }
      const fo = foto(),
        oud = { ...k },
        opnieuw = () => {
          Object.assign(st, fo);
          const z = m && zoekM(m.id);
          if (m) {
            if (z) z.klad = oud;
          } else st.nw = oud;
          bewaarAlles();
          mail();
          if (z) {
            if (!pc() || st.open !== z.id) {
              st.open = z.id;
              if (pc() && app.querySelector('.overz')) openM(z);
              else leesM();
            }
            schrijf(z, lees.querySelector('.antw'));
          } else schrijf(null, app.querySelector('.kop .k-knop:last-child'));
        };
      gewist = true;
      clearTimeout(cT);
      vlieg();
      const lk = {
        id: 'lokaal' + Date.now(),
        ik: true,
        ts: Date.now(),
        van: GEH.wie,
        aan: k.aan.map(x => x.n + ' <' + x.a + '>').join(', '),
        cc: '',
        ond: m ? m.s : k.ond,
        v: D.plat(k.h).split(/\n{2,}/),
        oud: '',
        html: '',
        bij: [],
        woorden: 0,
        dag: null,
        bezig: true,
      };
      if (m) {
        m.klad = null;
        const z = zoekM(m.id);
        z.klad = null;
        if (k.soort !== 2) {
          z.msgs = [...z.msgs, lk];
          z.laatstIk = !z.uitg;
          z.snip = lk.v.join(' ');
        }
      } else st.nw = null;
      const p = pakket(),
        wacht = Promise.resolve(k.cp).then(() => ({ ...p, concept: k.concept })),
        post = J.stuur(wacht, 7000);
      post.klaar.then(
        r => {
          lk.bezig = false;
          delete GEH.blad.uit;
          if (r.gesprek)
            D.roep('lijst', { map: 'uit', blad: '' })
              .then(x => {
                const z = x.mails.filter(t => t.id === r.gesprek);
                if (z.length) {
                  neem(z);
                  if (!bezet()) {
                    lijst();
                    if (st.open === r.gesprek && !lees?.contains(document.activeElement)) leesM();
                  }
                }
              })
              .catch(() => {});
        },
        e => {
          if (e.message === 'geannuleerd') return;
          fout(new Error('je mail is niet verstuurd, ' + e.message));
          opnieuw();
        },
      );
      weg_();
      const terug = async () => {
        if (!post.annuleer()) {
          meld('Te laat, je mail is al vertrokken');
          return;
        }
        opnieuw();
      };
      const arch_ = m && arch && waar(zoekM(m.id)) === 'in';
      if (arch_) weg(m, ' ', fo);
      else if (m && lees) leesM();
      setTimeout(
        () =>
          K.melding(meldH, (m ? 'Antwoord vertrekt' : 'Mail vertrekt') + (arch_ ? ', in archief' : ''), {
            knop: 'Ongedaan maken',
            actie: terug,
            ms: 6500,
          }),
        0,
      );
    };
    const schud = e => speel(e, [{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], 200);
    // aan wie
    const RIJ = { aan, cc: $('div', 'aan'), bcc: $('div', 'aan') },
      open = { cc: !!k.cc.length, bcc: !!k.bcc.length },
      NAAM = { aan: 'Aan', cc: 'Cc', bcc: 'Bcc' };
    aan.style.zIndex = 5;
    RIJ.cc.style.zIndex = 4;
    RIJ.bcc.style.zIndex = 3;
    const erbij = (w, n) => {
      const L = typeof n === 'string' ? D.adressen(n.replace(/[;,]\s*$/, '')).filter(x => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x.a)) : [n];
      if (!L.length) {
        schud(RIJ[w]);
        RIJ[w].querySelector('input')?.focus();
        return false;
      }
      for (const x of L) if (!k[w].some(q => q.a.toLowerCase() === x.a.toLowerCase())) k[w].push(x);
      mensen();
      bewaar();
      RIJ[w].querySelector('input').focus();
      return true;
    };
    const som = $('button', 'som');
    som.setAttribute('aria-label', 'Ontvangers aanpassen');
    som.onclick = () => {
      blok.classList.remove('dicht');
    };
    const mensen = () => {
      blok.classList.remove('dicht');
      for (const w in RIJ) rij(w);
    };
    const rij = w => {
      const R = RIJ[w];
      R.hidden = w !== 'aan' && !open[w] && !k[w].length;
      R.replaceChildren($('span', '', NAAM[w]));
      if (R.hidden) return;
      for (const n of k[w]) {
        const c = $('span', 'chip'),
          x = $('button');
        x.append(ic('kruis'));
        c.title = n.a;
        x.setAttribute('aria-label', n.n + ' weghalen');
        x.onclick = () => {
          k[w] = k[w].filter(q => q !== n);
          mensen();
          bewaar();
        };
        c.append($('span', '', n.n), x);
        R.append(c);
      }
      const i = $('input');
      i.placeholder = k[w].length ? '' : 'Naam of e-mailadres';
      i.setAttribute('aria-label', NAAM[w] + ', ontvanger toevoegen');
      i.autocomplete = 'off';
      let L;
      const dicht = () => {
        L?.remove();
        L = null;
      };
      i.oninput = () => {
        dicht();
        const q = i.value.trim().toLowerCase(),
          g = q
            ? MENSEN.filter(
                n =>
                  ![...k.aan, ...k.cc, ...k.bcc].some(x => x.a === n.a) &&
                  (n.a.toLowerCase().startsWith(q) ||
                    n.n.toLowerCase().startsWith(q) ||
                    n.n
                      .toLowerCase()
                      .split(' ')
                      .some(x => x.startsWith(q))),
              ).slice(0, 4)
            : [];
        if (!g.length) return;
        L = $('div', 'k-pop wie2');
        for (const n of g) {
          const b = $('button', 'k-optie', n.n);
          if (n.n !== n.a) b.append($('small', '', n.a));
          b.onpointerdown = e => e.preventDefault();
          b.onclick = () => erbij(w, n);
          L.append(b);
        }
        R.append(L);
      };
      i.onkeydown = e => {
        if ((e.key === 'Enter' && !e.ctrlKey && !e.metaKey) || e.key === ',') {
          e.preventDefault();
          const b = L?.querySelector('button');
          if (b) b.click();
          else if (i.value.trim()) erbij(w, i.value);
        } else if (e.key === 'Backspace' && !i.value) {
          if (k[w].length) k[w].pop();
          else if (w !== 'aan') open[w] = false;
          else return;
          e.preventDefault();
          mensen();
          bewaar();
          (R.hidden ? blad : R.querySelector('input')).focus();
        } else if (e.key === 'Escape' && L) {
          e.stopPropagation();
          dicht();
        }
      };
      i.onblur = () =>
        setTimeout(() => {
          dicht();
          if (i.isConnected && /@.+\./.test(i.value)) {
            const f = document.activeElement;
            if (erbij(w, i.value) && f?.isConnected && f !== document.body) {
              f.focus();
              if (f === blad) blad.onfocus();
            }
          }
        }, 150);
      R.append(i);
      if (w === 'aan')
        for (const c of ['cc', 'bcc'])
          if (!open[c] && !k[c].length) {
            const b = $('button', 'ccb', NAAM[c]);
            b.setAttribute('aria-label', NAAM[c] + ' toevoegen');
            b.onclick = () => {
              open[c] = true;
              mensen();
              speel(RIJ[c], [{ opacity: 0 }, { opacity: 1 }], 200);
              RIJ[c].querySelector('input').focus();
            };
            R.append(b);
          }
    };
    // tekst
    blad.contentEditable = 'true';
    blad.setAttribute('role', 'textbox');
    blad.setAttribute('aria-multiline', 'true');
    blad.setAttribute('aria-label', m ? 'Antwoord aan ' + m.n : 'Tekst van je mail');
    blad.dataset.ph = m ? 'Schrijf je antwoord' : 'Schrijf je mail';
    blad.innerHTML = D.veilig(k.h);
    blad.oninput = () => {
      bewaar();
      aanuit();
    };
    blad.onpaste = e => {
      e.preventDefault();
      document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
    };
    const einde = () => {
      blad.focus();
      const g = getSelection();
      g.selectAllChildren(blad);
      g.collapseToEnd();
    };
    const citeer = t => {
      const q = $('blockquote', '', t),
        n = $('div');
      n.append($('br'));
      if (!plat(blad.innerHTML) && !blad.querySelector('blockquote')) blad.replaceChildren();
      const l = blad.lastElementChild;
      if (l && l.tagName === 'DIV' && !l.textContent) l.remove();
      blad.append(q, n);
      bewaar();
      einde();
      blad.lastChild.scrollIntoView?.({ block: 'nearest' });
      speel(
        q,
        [
          { opacity: 0, transform: gsm ? 'translateY(-14px)' : 'translateX(24px)' },
          { opacity: 1, transform: 'none' },
        ],
        280,
      );
    };
    const opm = (i, c, l) => {
        const b = knop(
          'rond stil',
          i,
          '',
          () => {
            blad.focus();
            document.execCommand(c);
            bewaar();
            aanuit();
          },
          l,
        );
        b.onpointerdown = e => e.preventDefault();
        b.onmousedown = e => e.preventDefault();
        b._c = c;
        b.setAttribute('aria-pressed', 'false');
        return b;
      },
      bv = opm('vet', 'bold', 'Vet'),
      bl = opm('lijst', 'insertUnorderedList', 'Lijst'),
      aanuit = () => {
        for (const b of [bv, bl]) b.setAttribute('aria-pressed', document.activeElement === blad && document.queryCommandState(b._c));
      };
    blad.onkeyup = blad.onpointerup = aanuit;
    const vak = $('input');
    vak.type = 'file';
    vak.multiple = true;
    vak.hidden = true;
    vak.onchange = async () => {
      const F = [...vak.files];
      vak.value = '';
      for (const f of F) {
        if (k.bij.reduce((n, x) => n + (x.maat || 0), f.size) > 18e6) {
          meld('Samen te groot voor een mail (meer dan 18 MB)');
          break;
        }
        const b64 = await new Promise((ja, nee) => {
          const l = new FileReader();
          l.onload = () => ja(l.result.split(',')[1] || '');
          l.onerror = nee;
          l.readAsDataURL(f);
        });
        k.bij.push({ n: f.name, type: f.type || 'application/octet-stream', b64, maat: f.size });
      }
      bijl();
      bewaar();
    };
    const bijl = () => {
      bijs.replaceChildren();
      k.bij.forEach(({ n }, i) => {
        const c = $('span', 'chip'),
          x = $('button');
        x.append(ic('kruis'));
        x.setAttribute('aria-label', n + ' weghalen');
        x.onclick = () => {
          k.bij.splice(i, 1);
          bijl();
          bewaar();
        };
        const p = ic('clip');
        c.append(p, $('span', '', n), x);
        bijs.append(c);
      });
    };
    const meer = knop(
      'rond stil',
      'neer',
      '',
      () =>
        K.actiemenu(meer, [
          ...(m && waar(zoekM(m.id)) === 'in' ? [['Versturen en archiveren', () => stuur(true)]] : []),
          ...(k.hand
            ? []
            : [
                [
                  'Handtekening terugzetten',
                  () => {
                    k.hand = true;
                    teken_();
                    bewaar();
                  },
                ],
              ]),
          [
            'Concept weggooien',
            () => {
              const o = { ...k };
              k.h = blad.innerHTML = '';
              k.bij = [];
              k.aan = [];
              k.cc = [];
              k.bcc = [];
              k.ond = '';
              if (m) m.klad = null;
              else st.nw = null;
              cN++;
              weg_();
              o.concept = '';
              meld('Concept weggegooid', () => {
                if (m) m.klad = o;
                else st.nw = o;
                mail();
                if (m && !pc()) {
                  st.open = m.id;
                  leesM();
                }
              });
            },
            true,
          ],
        ]),
      'Meer manieren om te versturen',
    );
    balk.append(
      knop('rond stil', 'clip', '', () => vak.click(), 'Bijlage toevoegen'),
      bv,
      bl,
      vak,
      $('i'),
      knop('hoofd', 'stuur', 'Verstuur', () => stuur()),
      meer,
    );
    kop.append(knop('rond stil sluit', m && gsm ? 'neer' : 'terug', '', weg_, 'Sluiten, je concept blijft bewaard'));
    if (m) {
      const sel = $('select');
      sel.setAttribute('aria-label', 'Soort antwoord');
      ['Antwoorden', ...(ookNaar(m).length ? ['Allen antwoorden'] : []), 'Doorsturen'].forEach(t => sel.append(new Option(t, t === 'Doorsturen' ? 2 : t === 'Antwoorden' ? 0 : 1)));
      sel.value = k.soort;
      kop.append(sel);
      K.kies(sel);
      sel.onchange = () => {
        k.soort = +sel.value;
        k.aan = k.soort === 2 ? [] : naarWie(m);
        k.cc = k.soort === 1 ? ookNaar(m) : [];
        k.bij = k.bij.filter(x => !x.msg);
        if (k.soort === 2)
          k.bij.push(
            ...hoofd(m)
              .bij.filter(x => m.bij.some(q => q.deel === x.deel && q.msg === x.msg))
              .map(x => ({ n: x.n, msg: x.msg, deel: x.deel, maat: x.maat })),
          );
        bijl();
        mensen();
        teken_();
        if (k.soort === 2) aan.querySelector('input').focus();
        bewaar();
      };
    } else kop.append($('span', 'k-titel', 'Nieuwe mail'));
    kop.append(stand);
    mensen();
    bijl();
    blok.append(som, aan, RIJ.cc, RIJ.bcc);
    blad.onfocus = () => {
      if (!gsm || !(k.cc.length || k.bcc.length) || !k.aan.length) return;
      som.textContent = ['aan', 'cc', 'bcc']
        .filter(w => k[w].length)
        .map(w => NAAM[w] + ' ' + k[w].map(x => x.n).join(', '))
        .join(', ');
      blok.classList.add('dicht');
    };
    if (!m) {
      const o = $('input', 'ond');
      o.placeholder = 'Onderwerp';
      o.setAttribute('aria-label', 'Onderwerp');
      o.value = k.ond;
      o.oninput = () => {
        k.ond = o.value;
        bewaar();
      };
      blok.append(o);
    }
    const rol = $('div', 'rol');
    rol.append(blad);
    const teken_ = () => {
      rol.querySelectorAll('.handr,.eronder').forEach(e => e.remove());
      if (k.soort === 2) rol.append($('p', 'k-klein eronder', 'De mail van ' + m.n + ' komt hieronder mee.'));
      if (!k.hand || !GEH.hand) return;
      const g = $('div', 'handr'),
        x = $('button');
      g.innerHTML = '<div class="hand">' + GEH.hand + '</div>';
      x.append(ic('kruis'));
      x.setAttribute('aria-label', 'Handtekening weglaten in deze mail');
      x.onclick = () => {
        k.hand = false;
        teken_();
        bewaar();
        blad.focus();
      };
      g.append(x);
      rol.append(g);
    };
    teken_();
    blok.append(bijs, rol, balk);
    blad.classList.toggle('leeg2', !plat(k.h) && !blad.querySelector('ul,blockquote'));
    if (m) {
      const mp = $('div', 'mp'),
        mk = $('div', 'skop'),
        t = $('div', 'tekst'),
        g = $('div', 'greep');
      ververs = () => {
        t.replaceChildren();
        inhoud(zoekM(m.id) || m, t);
        const h = $('span', 'k-klein', (gsm ? 'Tik' : 'Klik') + ' op een alinea om ze te citeren.');
        h.style.cssText = 'display:block;margin-top:14px';
        t.append(h);
      };
      t.onclick = e => {
        const p = e.target.closest('.lichaam>p');
        if (p && !e.target.closest('.datum,a') && !String(getSelection())) citeer(p.textContent);
      };
      ververs();
      if (gsm) mk.append(...kop.childNodes);
      else mk.append($('span', 'rek'), gmail(m));
      mp.append(mk, t);
      g.tabIndex = 0;
      g.setAttribute('role', 'separator');
      g.setAttribute('aria-orientation', 'horizontal');
      g.setAttribute('aria-label', 'Verdeling tussen mail en antwoord');
      let v = 44;
      const zv = n => {
        v = Math.max(16, Math.min(74, n));
        s.style.setProperty('--v', v + '%');
      };
      g.onpointerdown = e => {
        g.setPointerCapture(e.pointerId);
        g._a = 1;
        e.preventDefault();
      };
      g.onpointermove = e => {
        if (g._a) {
          const q = s.getBoundingClientRect();
          zv(((e.clientY - q.top) / q.height) * 100);
        }
      };
      g.onpointerup = g.onpointercancel = () => {
        g._a = 0;
      };
      g.onkeydown = e => {
        const d = { ArrowUp: -5, ArrowDown: 5 }[e.key];
        if (d) {
          e.preventDefault();
          zv(v + d);
        }
      };
      if (!gsm) ap.append(kop);
      ap.append(blok);
      s.append(ap, g, mp);
    } else {
      if (gsm) ap.style.paddingTop = '12px';
      ap.append(kop, blok);
      if (gsm) blok.style.marginTop = '10px';
      s.append(ap);
    }
    meldH.replaceChildren();
    document.body.classList.add('schrijft');
    app.append(s);
    addEventListener('keydown', toets);
    if (m) einde();
    else (k.aan.length ? blad : aan.querySelector('input')).focus({ preventScroll: true });
    // het vakje blaast op vanaf de plek waar je tikte
    const B = blok.getBoundingClientRect(),
      mpE = s.querySelector('.mp');
    speel(
      blok,
      [
        { clipPath: `inset(${Math.max(0, R.top - A.top - (B.top - A.top))}px ${Math.max(0, B.right - R.right)}px 0 ${Math.max(0, R.left - B.left)}px round 26px)`, opacity: 0.5 },
        { clipPath: 'inset(0 0 0 0 round 26px)', opacity: 1 },
      ],
      380,
    ).then(() => blok.getAnimations().forEach(a => a.cancel()));
    if (mpE && !gsm) speel(mpE, [{ transform: `translateX(${-(A.width / 2 - 440)}px)` }, { transform: 'none' }], 380);
  }
  // op gsm telt enkel wat boven het toetsenbord zichtbaar is
  function zetHoogte() {
    const v = window.visualViewport;
    document.body.style.height = !pc() && v && document.body.classList.contains('schrijft') ? v.height + 'px' : '';
  }
  window.visualViewport?.addEventListener('resize', () => {
    zetHoogte();
    if (!pc()) scrollTo(0, 0);
  });

  const plus = (n, d = NU) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n),
    bewaarAlles = () => bewaar();
  const na = z => {
    lijst();
    if (document.querySelector('.sch,.door')) {
      ververs?.();
      doorV?.();
    } else if (st.open === z.id) leesM();
  };
  // een blad van onderen (gsm) of een venster (pc)
  function paneelBlad(titel) {
    const dek = $('div', 'dek'),
      l = $('div', 'lade'),
      oud = document.activeElement;
    meldH.replaceChildren();
    l.setAttribute('role', 'dialog');
    l.setAttribute('aria-modal', 'true');
    l.setAttribute('aria-label', titel);
    const p = pc(),
      dicht = () => {
        removeEventListener('keydown', toets);
        dek.style.pointerEvents = l.style.pointerEvents = 'none';
        oud?.isConnected && oud.focus({ preventScroll: true });
        speel(dek, [{ opacity: 1 }, { opacity: 0 }], 200).then(() => dek.remove());
        speel(l, p ? [{ opacity: 1 }, { opacity: 0, transform: 'scale(.96)' }] : [{ transform: 'none' }, { transform: 'translateY(100%)' }], 220).then(() => l.remove());
      };
    const toets = e => {
      if (document.querySelector('.k-dek')) return;
      if (e.key === 'Escape') dicht();
      else if (e.key === 'Tab') {
        const q = [...l.querySelectorAll('button,input,textarea')].filter(x => x.offsetParent),
          i = q.indexOf(document.activeElement),
          n = e.shiftKey ? -1 : 1;
        if (i < 0 || !q[i + n]) {
          e.preventDefault();
          q[n > 0 ? 0 : q.length - 1].focus();
        }
      }
    };
    addEventListener('keydown', toets);
    dek.onclick = dicht;
    app.append(dek, l);
    l.append($('h2', 'k-titel', titel));
    const toon = () => {
      speel(dek, [{ opacity: 0 }, { opacity: 1 }], 240);
      speel(
        l,
        p
          ? [
              { opacity: 0, transform: 'scale(.94)' },
              { opacity: 1, transform: 'none' },
            ]
          : [{ transform: 'translateY(100%)' }, { transform: 'none' }],
        340,
      );
      l.querySelector('.hoofd')?.focus({ preventScroll: true });
    };
    return { l, dicht, toon };
  }
  /* oude reclame weggooien in plaats van bewaren: Mail stelt het om de week voor, jij kiest per afzender */
  const opr = () => J.volg.van('opruim'),
    groepeer = L => {
      const T = new Map();
      for (const x of L) {
        const a = D.adressen(x.van)[0] || { n: x.van, a: x.van },
          k = a.a.toLowerCase();
        if (!T.has(k)) T.set(k, { k, n: a.n, L: [] });
        T.get(k).L.push(x);
      }
      return [...T.values()].sort((a, b) => b.L.length - a.L.length);
    },
    // enkel een code van het adres, zodat er niets leesbaars bewaard wordt
    code = async t =>
      'h|' +
      [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))]
        .slice(0, 10)
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
  async function haalOpruim() {
    const r = await D.roep('opruimlijst'),
      ken = new Set(J.mensen().map(x => x.a.toLowerCase())),
      G = [];
    for (const g of groepeer(r.mails)) {
      if (ken.has(g.k)) continue;
      g.code = await code(g.k);
      g.houd = !!J.volg.van(g.code).houd;
      G.push(g);
    }
    return G;
  }
  const telO = G => G.reduce((n, g) => n + g.L.length, 0);
  async function opruimVoorstel() {
    const om = opr().om ?? 7;
    if (!om || GEH.opruim || (opr().t && Date.now() - Date.parse(opr().t) < om * 864e5 - 36e5)) return;
    GEH.opruim = [];
    GEH.opruim = (await haalOpruim()).filter(g => !g.houd);
    if (telO(GEH.opruim) >= 5) straks(() => st.q == null && st.map === 'in' && lijst());
  }
  const opruimKlaar = () => {
    J.volg.zet([{ id: 'opruim', t: new Date().toISOString() }]);
    GEH.opruim = [];
  };
  function opruimKaart() {
    const k = $('div', 'opk'),
      n = telO(GEH.opruim),
      t = $('div');
    t.append($('b', '', 'Oude reclame weggooien?'), $('span', 'k-klein', n + ' mails van ' + GEH.opruim.length + (GEH.opruim.length === 1 ? ' afzender' : ' afzenders')));
    k.append(
      t,
      knop('stil', '', 'Later', () => {
        opruimKlaar();
        lijst();
      }),
      knop('', '', 'Bekijken', () => opruimBlad(GEH.opruim)),
    );
    return k;
  }
  function opruimBlad(G) {
    const { l, dicht, toon } = paneelBlad('Oude reclame weggooien'),
      in_ = $('div', 'opr'),
      uitleg = $('p', 'k-klein', 'Reclame en mails van sociale media, ouder dan twee weken. Vink uit wat je wil houden, dan stel ik die afzender niet meer voor.'),
      ga = knop('hoofd', '', 'Weggooien', async () => {
        const weg = G.filter(g => g.aan),
          L = weg.flatMap(g => g.L),
          ids = L.map(x => x.id);
        dicht();
        J.volg.zet(G.filter(g => g.houd === g.aan).map(g => ({ id: g.code, houd: g.aan ? 0 : 1 })));
        opruimKlaar();
        lijst();
        if (!ids.length) return;
        meld('Weggooien…');
        try {
          await zetNu();
          await D.roep('weggooi', { ids });
          const w = new Set(ids);
          for (const d of Object.values(DOOS)) st[d] = st[d].filter(m => !w.has(m.id));
          if (w.has(st.open)) st.open = null;
          wijz++;
          mail();
          meld(ids.length + ' mails in de prullenbak', () => {
            D.roep('terughalen', { mails: L })
              .then(() => herlaad())
              .catch(fout);
          });
        } catch (e) {
          fout(e);
        }
      });
    const tel = () => {
        const n = telO(G.filter(g => g.aan));
        ga.textContent = n ? n + ' weggooien' : 'Alles houden';
      },
      vul = () => {
        in_.replaceChildren();
        ga.disabled = !G?.length;
        if (!G) return in_.append($('p', 'k-klein', 'Zoeken in Gmail…'));
        if (!G.length) return in_.append($('p', 'k-klein', 'Er is geen oude reclame om weg te gooien.'));
        const u = $('div', 'nbr');
        for (const g of G) {
          const w = $('label', 'k-af'),
            c = $('input', 'k-vink'),
            t = $('span');
          c.type = 'checkbox';
          c.checked = g.aan = g.aan ?? !g.houd;
          c.onchange = () => {
            g.aan = c.checked;
            tel();
          };
          t.append($('b', '', g.n), $('span', 'k-klein', g.L.length + (g.L.length === 1 ? ' mail, ' : ' mails, ') + (g.L[0].s || 'zonder onderwerp')));
          w.append(c, t);
          u.append(w);
        }
        in_.append(u);
        tel();
      };
    const om = seg(
        [
          [7, 'Per week'],
          [30, 'Per maand'],
          [0, 'Nooit'],
        ],
        opr().om ?? 7,
        n => J.volg.zet([{ id: 'opruim', om: n }]),
        'Hoe vaak voorstellen',
      ),
      vaak = $('div', 'vaak'),
      v = $('div', 'voet');
    vaak.append($('span', 'k-klein', 'Zelf voorstellen'), om);
    v.append(knop('stil', '', 'Annuleren', dicht), ga);
    l.append(uitleg, in_, $('p', 'k-klein', 'Weggegooide mails blijven nog 30 dagen in de prullenbak van Gmail.'), vaak, v);
    vul();
    toon();
    if (!G)
      haalOpruim().then(
        x => {
          G = x;
          vul();
        },
        e => {
          dicht();
          fout(e);
        },
      );
  }
  /* taak of afspraak maken uit een mail */
  function lade(soort, m, wat) {
    const mk_ = [m.s, 0],
      taak = soort === 'taak',
      { l, dicht, toon: toonBlad } = paneelBlad(taak ? 'Taak in fieldnotes' : 'Afspraak in agenda');
    const zet = (t, aan) => {
        const x = $('label', 'k-lijn zet'),
          c = $('input', 'k-schakel');
        c.type = 'checkbox';
        c.checked = aan;
        x.append(t, c);
        return [x, c];
      },
      voet = (t, f) => {
        const v = $('div', 'voet');
        v.append(knop('stil', '', 'Annuleren', dicht), knop('hoofd', '', t, f));
        l.append(v);
      };
    const kiesDag = (b, d, bij) => {
      const q = K.pop(
        b,
        K.kalender(
          d,
          x => {
            bij(x);
            setTimeout(() => q.dicht(), rm.matches ? 0 : 220);
          },
          NU,
        ),
      );
    };
    if (taak) {
      const g = $('div', 'k-bujo'),
        r = $('div', 'k-regel'),
        b = $('button'),
        inp = $('input');
      inp.value = mk_[0];
      inp.setAttribute('aria-label', 'Taak');
      r.append(b, inp);
      g.append(r);
      l.append(g);
      let kt = '•';
      K.teken(b, {
        naam: 'taak',
        wissel: k => {
          kt = k;
        },
      });
      let d = NU;
      const rij = $('div', 'drie'),
        kd = knop(
          '',
          'cal',
          '',
          () =>
            kiesDag(kd, d, x => {
              d = x;
              toon();
            }),
          '',
        ),
        tx = $('span'),
        s2 = seg(
          [
            [0, 'Vandaag'],
            [1, 'Morgen'],
          ],
          mk_[1],
          n => {
            d = plus(n);
            toon();
          },
          'Dag',
        );
      kd.append(tx);
      const toon = () => {
        const n = Math.round((d - NU) / 864e5);
        K.rol(tx, dt(d));
        kd.setAttribute('aria-label', 'Andere dag, nu ' + dt(d));
        for (const q of s2.querySelectorAll('button')) q.setAttribute('aria-pressed', q._w === n);
        s2.querySelector('.k-segblok').style.opacity = n >= 0 && n < 2 ? 1 : 0;
      };
      rij.append(s2, kd);
      l.append(rij);
      toon();
      const [z, c] = zet('Mail daarna archiveren', true);
      l.append(z);
      voet('In fieldnotes', () => {
        const f = foto(),
          n = Math.round((d - NU) / 864e5),
          tekst = inp.value.trim() || mk_[0];
        dicht();
        J.taak(tekst, d, kt)
          .then(terug => {
            if (c.checked && waar(zoekM(m.id)) !== 'arch') weg(m, 'In fieldnotes, mail gearchiveerd', f, 'none', null, terug);
            else {
              const z = zoekM(m.id);
              z.taak = ['Taak: ' + tekst, n === 0 ? 'vandaag' : n === 1 ? 'morgen' : dt(d)];
              na(z);
              meld('In fieldnotes gezet', terugNaar(f, terug));
            }
          })
          .catch(fout);
      });
    } else {
      let [ti, d, u] = wat || (m.a && m.a[1] >= NU ? m.a : [m.s, plus(1), '10u00']),
        duur = u ? 1 : 24;
      u = u || '10u00';
      const v = $('label', 'k-veld'),
        inp = $('input');
      inp.placeholder = ' ';
      inp.value = ti;
      v.append(inp, $('span', '', 'Wat'));
      l.append(v);
      const rij = $('div', 'drie'),
        kd = knop(
          '',
          'cal',
          '',
          () =>
            kiesDag(kd, d, x => {
              d = x;
              toon();
            }),
          '',
        ),
        tx = $('span'),
        su = $('select'),
        sd = $('select');
      kd.append(tx);
      for (const x of [...new Set(['09u00', '10u00', '12u00', '14u00', '16u00', '19u00', u])].sort()) {
        su.append(new Option(x, x, false, x === u));
      }
      for (const [x, n] of [
        ['30 min', 0.5],
        ['1 uur', 1],
        ['2 uur', 2],
        ['hele dag', 24],
      ])
        sd.append(new Option(x, n, false, n === duur));
      su.setAttribute('aria-label', 'Uur');
      sd.setAttribute('aria-label', 'Duur');
      rij.append(kd, su, sd);
      l.append(rij);
      K.kies(su);
      K.kies(sd);
      const lijstje = $('div', 'dag'),
        AG = {},
        haal = () => {
          const x = +d;
          if (AG[x]) return;
          AG[x] = [];
          J.dag(new Date(x))
            .then(L => {
              AG[x] = L;
              if (+d === x && l.isConnected) toon();
            })
            .catch(() => {});
        };
      l.append(lijstje);
      const toon = () => {
        K.rol(tx, dt(d));
        kd.setAttribute('aria-label', 'Dag, nu ' + dt(d));
        const heel = duur === 24,
          al = (haal(), AG[+d] || []),
          alle = [...al.map(x => [...x, 0]), [heel ? 'dag' : u, inp.value || ti, 1]].sort((a, b) => (a[0] === 'dag' ? -1 : b[0] === 'dag' ? 1 : a[0] < b[0] ? -1 : 1));
        lijstje.replaceChildren();
        for (const [a, b, n] of alle) lijstje.append($('span', n ? 'nu' : '', a), $('span', n ? 'nu' : '', b));
        if (!al.length) lijstje.append($('span'), $('span', 'bots', 'Verder nog niets die dag'));
      };
      su.onchange = () => {
        u = su.value;
        toon();
      };
      sd.onchange = () => {
        duur = +sd.value;
        toon();
      };
      inp.oninput = toon;
      toon();
      const [z1, pot] = zet('In potlood, nog niet zeker', false),
        [z2, c] = zet('Mail daarna archiveren', false);
      const zz = $('div');
      zz.append(z1, z2);
      z1.classList.remove('zet');
      z2.classList.remove('zet');
      zz.style.margin = '-8px 0';
      l.append(zz);
      voet('In agenda', () => {
        const f = foto(),
          titel = inp.value.trim() || ti,
          heel = duur === 24,
          [a, b] = u.split('u').map(Number),
          s = heel ? d : new Date(d.getFullYear(), d.getMonth(), d.getDate(), a, b),
          e = heel ? plus(1, d) : new Date(+s + duur * 36e5),
          po = pot.checked;
        dicht();
        meld('In je agenda zetten…');
        J.afspraak({ titel, s, e, heel, po, mail: { id: m.id, s: m.s } })
          .then(() => {
            if (c.checked && waar(zoekM(m.id)) !== 'arch') weg(m, 'In agenda, mail gearchiveerd', f);
            else {
              const z = zoekM(m.id);
              z.afs = [titel, d, heel ? 'hele dag' : u, po];
              na(z);
              meld('In agenda gezet');
            }
          })
          .catch(fout);
      });
    }
    toonBlad();
  }

  /* ---------- starten ---------- */
  if (GEH.st) Object.assign(st, GEH.st);
  thema();
  teken();
  let W = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth !== W) {
      const was = W >= 900;
      W = innerWidth;
      if (was !== pc() && !document.querySelector('.sch')) {
        st.open = null;
        teken();
      }
    }
  });
  // Escape sluit eerst wat openstaat; pas als er niets openstond, sluit Mail zelf
  let wasDiep = false;
  addEventListener(
    'keydown',
    () => {
      wasDiep = dieper() || st.q != null || (pc() && !!st.open) || !!document.querySelector('.k-pop.los,.k-dek');
    },
    true,
  );
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !e.defaultPrevented && !wasDiep) J.dicht();
  });
  const kijk = () => {
    const d = dag0();
    if (+d !== +NU) {
      NU = d;
      if (!bezet()) mail();
    }
    if (J.geldig()) gevraagd = false;
    if (navigator.onLine && !parent.document.hidden && GEH.klaar && Date.now() - laatst > 100000 && !bezet()) J.geldig() ? laad() : window.mailLogin();
  };
  volgP = J.volg.laad();
  volgP.then(() => straks(() => GEH.klaar && st.q == null && lijst()));
  if (J.geldig() || J.eerder())
    hierLees()
      .catch(e => console.warn('mail', e))
      .then(() => (navigator.onLine || !GEH.klaar) && laad());
  else koppel();
  const netAnders = () => {
    standBij();
    if (!navigator.onLine) return;
    laatst = 0;
    J.klaar()
      .catch(() => {})
      .then(kijk);
  };
  addEventListener('online', netAnders);
  addEventListener('offline', netAnders);
  setInterval(kijk, 20000);
  parent.document.addEventListener('visibilitychange', kijk);
  addEventListener('pagehide', () => parent.document.removeEventListener('visibilitychange', kijk));
}
