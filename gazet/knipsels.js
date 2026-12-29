/* De map Knipsels: stukken die je uit De Gazet knipte, per maand opgeplakt. Bewaard als logboek "knipsels". */
{
const J = parent.journalApp.knipsels, $ = s => document.querySelector(s), app = $('#app'), map = $('#map'), lees = $('#lees'), kn = $('.knipsel'), rust = matchMedia('(prefers-reduced-motion:reduce)').matches;
const MND = 'januari februari maart april mei juni juli augustus september oktober november december'.split(' '), norm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const RAND = J.rand(); app.style.setProperty('--balk', 52 + RAND.top + 'px'); app.style.setProperty('--onder', RAND.onder + 'px');
let open = null, bronEl = null;
const maat = () => { app.classList.toggle('dubbel', innerWidth >= 700); app.classList.toggle('breed', innerWidth >= 700); };
const kleur = () => { root.dataset.theme = J.nacht() ? 'dark' : 'light'; }; kleur(); setInterval(kleur, 60000);
/* elk knipsel ligt altijd even scheef: de hoek komt uit zijn id */
const scheef = id => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997; return ((h % 9) - 4) * .28; };
const kaart = a => `<article class="art" data-id="${esc(a.id)}" style="rotate:${scheef(a.id)}deg">${plaat(a)}<h3><button>${esc(a.kop)}</button></h3><p class="tx">${esc(a.tekst[0])}</p><p class="bron">${esc(a.bron)}, ${+a.dag.slice(8)} ${MND[a.dag.slice(5, 7) - 1]}</p></article>`;
function teken() { const L = J.knipsels(), q = norm($('#zoek').value).trim(), R = q ? L.filter(a => q.split(/\s+/).every(w => norm(a.kop + ' ' + a.rubriek + ' ' + a.bron + ' ' + a.tekst.join(' ')).includes(w))) : L, per = new Map();
  $('#zoekv').hidden = L.length < 6; for (const a of R) { const k = a.dag.slice(0, 7); per.has(k) ? per.get(k).push(a) : per.set(k, [a]); }
  map.innerHTML = [...per].map(([k, A]) => `<section><h2>${MND[k.slice(5) - 1]} ${k.slice(0, 4)}</h2><div class="plak">${A.map(kaart).join('')}</div></section>`).join('') || `<p class="leeg">${L.length ? 'Niets gevonden.' : 'Nog geen knipsels. Open een stuk in De Gazet en kies Knip uit.'}</p>`;
  schik(); }
/* kolommen zoals een plakboek: elk knipsel in de kortste kolom */
function schik() { maat(); const W = map.querySelector('.plak')?.clientWidth || 0, K = Math.max(2, Math.min(4, Math.floor(W / 250))), G = W < 560 ? 14 : 26, w = (W - G * (K - 1)) / K;
  map.querySelectorAll('.plak').forEach(p => { const A = [...p.children], h = Array(K).fill(0); A.forEach(a => a.style.width = w + 'px'); A.map(a => a.offsetHeight).forEach((H, i) => { const k = h.indexOf(Math.min(...h)); A[i].style.left = k * (w + G) + 'px'; A[i].style.top = h[k] + 'px'; h[k] += H + G; }); p.style.height = Math.max(...h) + 'px'; });
  map.querySelectorAll('canvas').forEach(raster); }
for (const s of ['load', 'error']) app.addEventListener(s, e => { const i = e.target, f = i.closest?.('.plaat'); if (i.tagName !== 'IMG' || !f) return; if (s === 'load') return f.classList.add('ja'); if (f.classList.contains('enkel')) { f.remove(); schik(); } else { i.remove(); f.querySelector('figcaption').remove(); } }, true);
const van = () => { if (!bronEl?.isConnected) return 'scale(.92)'; const a = bronEl.getBoundingClientRect(), b = kn.getBoundingClientRect(); return `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`; };
function toon(id) { const a = J.knipsels().find(x => x.id === id); if (!a) return; open = id; bronEl = map.querySelector(`[data-id="${CSS.escape(id)}"]`); $('#lrub').textContent = a.krant; $('.rol').innerHTML = stuk(a, '<button class="k-knop" id="weg">Haal weg</button>'); lees.hidden = false; $('.rol').scrollTop = 0; $('.rol').querySelectorAll('canvas').forEach(raster); J.nest(true); map.inert = $('.mkop').inert = true;
  if (!rust) kn.animate([{ transform: van(), opacity: .2 }, { opacity: 1, offset: .4 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }); requestAnimationFrame(() => lees.classList.add('open')); kn.focus({ preventScroll: true }); }
function dicht() { if (!open) return; open = null; J.nest(false); lees.classList.remove('open'); map.inert = $('.mkop').inert = false; const klaar = () => { lees.hidden = true; (bronEl?.isConnected ? bronEl.querySelector('button') : map).focus({ preventScroll: true }); }; if (rust) return klaar(); const k = kn.animate([{ transform: 'none', opacity: 1 }, { transform: van(), opacity: 0 }], { duration: 210, easing: 'ease-in', fill: 'forwards' }); k.onfinish = () => { klaar(); k.cancel(); }; }
map.onclick = e => { const a = e.target.closest('.art'); if (a) toon(a.dataset.id); };
$('.rol').addEventListener('click', e => { if (e.target.closest('#weg')) { const id = open; dicht(); J.plak(id, true); teken(); } });
$('#ldicht').onclick = lees.querySelector('.k-dek').onclick = dicht; $('#terug').onclick = () => J.dicht(); if (J.naastKan && J.naastKan()) { $('#naast').hidden = false; $('#naast').onclick = () => J.naast(); } $('#zoek').oninput = teken;
addEventListener('keydown', e => { if (e.key !== 'Escape') return; e.preventDefault(); if (open) dicht(); else J.dicht(); });
window.gazetTerug = dicht; window.gazetNieuw = () => { if (!open) teken(); }; window.gazetSluit = k => k();
let br = 0, t; addEventListener('resize', () => { if (innerWidth === br) return; br = innerWidth; clearTimeout(t); t = setTimeout(schik, 80); }); br = innerWidth;
document.fonts.ready.then(() => { teken(); const id = J.start(); if (id) toon(id); }); teken(); document.fonts.addEventListener?.('loadingdone', schik);
}
