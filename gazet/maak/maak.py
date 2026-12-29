"""Maakt van een kladversie (klad.json) een editie van De Gazet: puzzels erbij, alles nagekeken, klaar voor Drive.
   python3 maak.py klad.json 2026-12-30   ->  log-gazet<letters>.json + naam en sha256. Uitleg over het formaat: LEESMIJ.md"""
import json, random, re, sys, time, hashlib, os
klad, dag = sys.argv[1], sys.argv[2]
HOSTS = ('images.cdn.nos.nl', 'api.brusselstimes.com', 'images.euronews.com', 'www.rtv.be', 'scientias.nl', 'r.testifier.nl')
BEELD = 'tafel haven woud garage cross sterren hindernis circus olifant kaarsen kerk berg pan'.split()
SOORT = ('net', 'uit', 'recept', 'woord', 'kruis', 'sudoku', 'kort')
ZINNEN = '''DAT WAS HET|KLAAR IS KEES|GOED GEZOCHT|TOT MORGEN WEER|FIJNE DAG NOG|LEES RUSTIG VERDER|TIJD VOOR KOFFIE|JE HEBT ZE ALLEMAAL|NU NOG DE SUDOKU
MOOI ZO DAT IS ALLES|HET NIEUWS IS UIT VANDAAG|DE KRANT KAN TOEGEPLOOID|ZO DE DAG KAN BEGINNEN|WIE ZOEKT DIE VINDT ALTIJD|EN NU NAAR BUITEN MET JOU|JE BENT EEN ECHTE SPEURNEUS
GOED GEVONDEN TOT DE VOLGENDE|WIE DIT LEEST HEEFT DE KRANT UIT|NEEM NOG EEN KOFFIE JE VERDIENT HET|MORGEN LIGT ER WEER EEN NIEUWE KRANT|GEEN LETTER BLIJFT OVER ALLES IS GEVONDEN|NU ALLES GEVONDEN IS MAG DE KRANT WEER DICHT'''.replace('\n', '|').split('|')
fout = []
def eis(ok, wat):
    if not ok: fout.append(wat)
R8 = [(1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)]
def zoeker(woorden, n=11, tijd=30):
    """letters die overblijven vormen een zin: woorden bijleggen tot het aantal lege vakjes bij een zin past"""
    t = time.time(); per = {}
    for z in ZINNEN: per.setdefault(len(z.replace(' ', '')), []).append(z)
    beste = None
    while time.time() - t < tijd:
        g, uit = {}, []; W = sorted(woorden, key=lambda w: -len(w) + random.random() * 4)
        for w in W:
            c = []
            for dx, dy in R8:
                for x in range(n):
                    for y in range(n):
                        X, Y = x + dx * (len(w) - 1), y + dy * (len(w) - 1)
                        if not (0 <= X < n and 0 <= Y < n): continue
                        p = [(x + dx * k, y + dy * k) for k in range(len(w))]
                        s = sum(q in g for q in p)
                        if s < len(w) and all(g.get(q, l) == l for q, l in zip(p, w)): c.append(p)
            if not c: continue
            g.update(zip(random.choice(c), w)); uit.append(w); rest = n * n - len(g)
            if rest in per and len(uit) >= 11:
                zin = random.choice(per[rest]); z = iter(zin.replace(' ', '')); r = [''.join(g.get((x, y)) or next(z) for x in range(n)) for y in range(n)]
                tel = lambda w: sum(all(0 <= x + dx * k < n and 0 <= y + dy * k < n and r[y + dy * k][x + dx * k] == w[k] for k in range(len(w))) for dx, dy in R8 for x in range(n) for y in range(n))
                if all(tel(w) == (2 if w == w[::-1] else 1) for w in uit) and not any(a != b and (a in b or a[::-1] in b) for a in uit for b in uit) and (beste is None or len(uit) > len(beste['woorden'])):
                    beste = {'rooster': r, 'woorden': uit[:], 'zin': zin[0] + zin[1:].lower() + '.'}
        if beste and (len(beste['woorden']) >= 14 or time.time() - t > tijd / 3): break
    return beste
def kruis(V, n=10, tijd=12):
    t = time.time(); best = None
    while time.time() - t < tijd:
        W = list(V); random.shuffle(W); W.sort(key=lambda w: -len(w) + random.random() * 3); g = {}; out = []
        def past(w, x, y, d):
            dx, dy = (1, 0) if d == 0 else (0, 1); e = (x + dx * len(w), y + dy * len(w))
            if x < 0 or y < 0 or x + dx * (len(w) - 1) >= n or y + dy * (len(w) - 1) >= n or (x - dx, y - dy) in g or e in g: return -1
            s = 0
            for k, l in enumerate(w):
                q = (x + dx * k, y + dy * k)
                if q in g:
                    if g[q] != l: return -1
                    s += 1
                elif (q[0] + dy, q[1] + dx) in g or (q[0] - dy, q[1] - dx) in g: return -1
            return s if s < len(w) else -1
        def leg(w, x, y, d):
            for k, l in enumerate(w): g[(x + k * (d == 0), y + k * (d == 1))] = l
            out.append((w, x, y, d))
        leg(W[0], 0, random.randrange(n), 0)
        for w in W[1:]:
            c = [(past(w, x, y, d), random.random(), x, y, d) for d in (0, 1) for x in range(n) for y in range(n)]; c = [q for q in c if q[0] > 0]
            if c: s, _, x, y, d = max(c); leg(w, x, y, d)
        xs = [q[0] for q in g]; ys = [q[1] for q in g]; sc = (sum(len(o[0]) for o in out) - len(g)) * 3 + len(g)
        if best is None or sc > best[0]: best = (sc, out, min(xs), min(ys), max(xs), max(ys))
    _, out, a, b, c, d = best
    return dict(b=c - a + 1, h=d - b + 1, woorden=[[w, x - a, y - b, r, V[w]] for w, x, y, r in out])
def sudoku():
    def ok(g, i, v): r, c = divmod(i, 9); return all(g[r * 9 + k] != v and g[k * 9 + c] != v and g[(r // 3 * 3 + k // 3) * 9 + c // 3 * 3 + k % 3] != v for k in range(9))
    def los(g, lim, out, rnd=False):
        best = None
        for i in range(81):
            if g[i] == 0:
                o = [v for v in range(1, 10) if ok(g, i, v)]
                if best is None or len(o) < len(best[1]): best = (i, o)
                if len(o) < 2: break
        if best is None: out.append(g[:]); return
        i, o = best
        if rnd: random.shuffle(o)
        for v in o:
            g[i] = v; los(g, lim, out, rnd); g[i] = 0
            if len(out) >= lim: return
    o = []; los([0] * 81, 1, o, True); s = o[0]; p = s[:]; idx = list(range(41)); random.shuffle(idx)
    for i in idx:
        if sum(x > 0 for x in p) <= 34: break
        a, b = p[i], p[80 - i]; p[i] = p[80 - i] = 0; o = []; los(p[:], 2, o)
        if len(o) != 1: p[i], p[80 - i] = a, b
    return [''.join(map(str, p)), ''.join(map(str, s))]

e = json.load(open(klad, encoding='utf8')); random.seed(dag)
eis(re.fullmatch(r'20\d\d-\d\d-\d\d', dag), 'dag moet jjjj-mm-dd zijn')
for k in ('naam', 'datum', 'lang', 'nr', 'slot'): eis(isinstance(e.get(k), str) and e[k], f'{k} ontbreekt')
S, B = e.get('stukken') or {}, e.get('bladen') or []
eis(len(B) == 12, f'12 bladen nodig, het zijn er {len(B)}')
https = lambda u: isinstance(u, str) and u.startswith('https://') and not re.search(r'[\s<>"]', u)
gebruikt, groot = set(), set()
for b in B:
    eis(len(b) in (2, 3) and isinstance(b[1], list) and (len(b) < 3 or b[2] in SOORT), f'blad {b[0]}: verkeerde vorm')
    s = b[2] if len(b) > 2 else ''
    for i in b[1]: eis(i in S, f'blad {b[0]}: stuk {i} bestaat niet'); gebruikt.add(i)
    if s not in ('woord', 'kruis', 'sudoku'): eis(b[1], f'blad {b[0]} is leeg')
    if s in ('', 'uit', 'recept', 'kort') and b[1]: groot.add(b[1][0]); eis(len(b[1]) <= 3, f'blad {b[0]}: hoogstens 3 stukken')
    if s == 'net': eis(4 <= len(b[1]) <= 6 and all(S.get(i, {}).get('uur') for i in b[1]), f'blad {b[0]}: 4 tot 6 stukken met een uur')
    if s == 'uit': eis(e.get('uit') and all(len(u) == 3 and https(u[2]) for u in e['uit']), 'uit: [[plaats, tekst, https-link]]')
    if s == 'kort': eis(e.get('kort') and all(len(u) == 3 and https(u[2]) for u in e['kort']), 'kort: [[tekst, bron, https-link]]')
    if s == 'recept': eis(S.get(b[1][0], {}).get('nodig') and S[b[1][0]].get('stappen'), 'recept heeft nodig en stappen')
for i in set(S) - gebruikt: del S[i]; print('ongebruikt stuk weg:', i)
met = 0
for i, a in S.items():
    for k in ('rubriek', 'kop', 'bron'): eis(isinstance(a.get(k), str) and a[k], f'{i}: {k} ontbreekt')
    eis(len(a.get('kop', '')) <= 60, f'{i}: kop langer dan 60 tekens')
    eis(isinstance(a.get('tekst'), list) and a['tekst'] and all(isinstance(t, str) and t.strip() for t in a['tekst']), f'{i}: tekst moet een lijst alinea\'s zijn')
    eis(not re.search('[\u2014<>]|https?://', ' '.join(a.get('tekst') or [])), f'{i}: geen gedachtestreepjes, html of links in de tekst')
    if i in groot and not a.get('nodig'): eis(len(' '.join(a.get('tekst') or [])) >= 380, f'{i}: staat groot, dan minstens 380 tekens tekst')
    if a.get('url') or not a.get('nodig'): eis(https(a.get('url')), f'{i}: url naar de bron ontbreekt')
    if a.get('beeld'): eis(a['beeld'] in BEELD, f'{i}: beeld bestaat niet')
    f = a.get('foto')
    if f:
        met += 1; eis(isinstance(f, list) and 3 <= len(f) <= 5 and https(f[0]) and f[0].split('/')[2] in HOSTS, f'{i}: foto van een host die niet mag'); eis(len(f) > 2 and f[1] and f[2], f'{i}: fotograaf of omschrijving ontbreekt')
    if i in groot: eis(f or a.get('beeld') or a.get('cijfers'), f'{i}: staat groot, dan een foto, tekening of cijfers')
eis(met >= 6, f'maar {met} foto\'s: zoek er meer')
if B and not (len(B[-1]) > 2): w = e.get('weer') or {}; eis(all(w.get(k) for k in ('plek', 'graden', 'kort', 'tekst')) and len(w.get('regen') or []) >= 12 and all(isinstance(v, (int, float)) for v in w['regen']) and isinstance(w.get('van'), int), 'weer: plek, graden, kort, tekst, regen (per uur, getallen) en van (eerste uur)')
P, soorten = {}, [b[2] for b in B if len(b) > 2]; k = e.get('puzzels') or {}
if 'woord' in soorten:
    w = [x for x in k.get('woord') or [] if re.fullmatch('[A-Z]{4,11}', x)]; eis(len(w) >= 18, 'puzzels.woord: minstens 18 woorden van 4 tot 11 hoofdletters (A-Z)')
if 'kruis' in soorten:
    x = {q: o for q, o in (k.get('kruis') or {}).items() if re.fullmatch('[A-Z]{2,9}', q)}; eis(len(x) >= 16, 'puzzels.kruis: minstens 16 woorden van 2 tot 9 hoofdletters met een omschrijving')
if fout: print('NIET KLAAR\n- ' + '\n- '.join(fout)); sys.exit(1)
if 'woord' in soorten:
    P['woord'] = zoeker(sorted(set(w)))
    if not P['woord']: print('NIET KLAAR\n- woordzoeker lukt niet: geef meer korte woorden'); sys.exit(1)
if 'kruis' in soorten:
    P['kruis'] = kruis(x)
    if len(P['kruis']['woorden']) < 9: print('NIET KLAAR\n- kruiswoord te klein: geef meer woorden met e, a, n, r, t'); sys.exit(1)
if 'sudoku' in soorten: P['sudoku'] = sudoku()
e['puzzels'] = P
naam = 'log-gazet' + ''.join('abcdefghij'[int(c)] for c in dag if c.isdigit()) + '.json'
t = json.dumps({'version': 1, 'items': [{'id': dag, 'updated': time.strftime('%Y-%m-%dT%H:%M:%S.000Z', time.gmtime()), 'ed': e}], 'pages': []}, ensure_ascii=False, separators=(',', ':')).encode()
open(naam, 'wb').write(t)
print(f'KLAAR\n{os.path.abspath(naam)}\nsha256:{hashlib.sha256(t).hexdigest()}\n{len(t)} bytes, {len(S)} stukken, {met} foto\'s', 'woordzoeker: %d woorden, "%s"' % (len(P['woord']['woorden']), P['woord']['zin']) if 'woord' in P else '', 'kruiswoord: %d woorden' % len(P['kruis']['woorden']) if 'kruis' in P else '')
