/* Schudden en mixtapes: enkel rekenen, geen scherm.
   Echt toeval voelt niet willekeurig: twee keer na elkaar dezelfde artiest, of weer dat nummer van daarnet. Daarom:
   1. wat je de laatste twee weken hoorde, komt achteraan, het langst geleden eerst;
   2. dezelfde artiest nooit twee keer na elkaar, zolang er een andere is. */
window.MuziekMix = (toeval = Math.random) => {
  const husselen = r => { const u = [...r]; for (let i = u.length - 1; i > 0; i--) { const j = Math.floor(toeval() * (i + 1)); [u[i], u[j]] = [u[j], u[i]]; } return u; };
  function spreid(r, na) {   // na = artiest die net speelde
    const uit = [], rest = [...r];
    while (rest.length) { let i = rest.findIndex(n => n.a !== na); if (i < 0) i = 0; const [n] = rest.splice(i, 1); uit.push(n); na = n.a; }
    // wat op het einde nog op een hoopje ligt, schuiven we naar voren tussen twee andere artiesten
    for (let i = 1; i < uit.length; i++) if (uit[i].a === uit[i - 1].a) {
      const n = uit[i], j = uit.findIndex((x, k) => k > 0 && k < i - 1 && x.a !== n.a && uit[k - 1].a !== n.a);
      if (j > 0) { uit.splice(i, 1); uit.splice(j, 0, n); }
    }
    return uit;
  }
  function schud(r, { gehoord = {}, na } = {}) {
    const h = husselen(r), nieuw = h.filter(n => !gehoord[n.id]), oud = h.filter(n => gehoord[n.id]).sort((a, b) => gehoord[a.id] - gehoord[b.id]);
    return spreid([...nieuw, ...oud], na);
  }
  // een mixtape van zoveel minuten: nooit langer, en het laatste nummer kiezen we zo dat hij goed vol zit
  function band(r, minuten, o) {
    const M = new Map(); for (const n of r) if (!n.dicht && n.d > 0) M.set(n.id, n);
    let rest = schud([...M.values()].filter(n => n.d <= 900), o), over = minuten * 60; const uit = [];   // langer dan een kwartier is meestal een concert of een mix
    while (rest.length && over > 480) { const n = rest.find(x => x.d <= over); if (!n) break; uit.push(n); over -= n.d; rest = rest.filter(x => x !== n); }
    // het laatste stuk: het nummer of het paar dat de band het best vult
    const past = rest.filter(n => n.d <= over).slice(0, 60); let best = [], som = 0;
    past.forEach((a, i) => { if (a.d > som) { som = a.d; best = [a]; } for (let j = i + 1; j < past.length; j++) { const t = a.d + past[j].d; if (t <= over && t > som) { som = t; best = [a, past[j]]; } } });
    uit.push(...best);
    return spreid(uit);
  }
  return { schud, band };
};
