/* Meekijken met een reis (mee.html), zonder account. De link is mee.html#<script>.<sleutel van die persoon>.<reis die meteen opengaat>.
   Het Google-script geeft enkel de reizen die Kwinten met die persoon deelt (reisGast in index.html, OCR_SCRIPT). Alles is enkel lezen: REISGAST zet reis.js in leesstand.
   Deze pagina staat op hetzelfde adres als de journal. Daarom kuisen we alles wat binnenkomt: een nagemaakte link mag hier niets kunnen. */
(()=>{
if(matchMedia('(prefers-color-scheme:dark)').matches)document.documentElement.dataset.uur='nacht';
const wacht=document.querySelector('.wacht'),zeg=(t,knop)=>{wacht.replaceChildren();const p=document.createElement('p');p.textContent=t;wacht.append(p);if(knop){const b=document.createElement('button');b.className='knop';b.textContent='Opnieuw proberen';b.onclick=()=>location.reload();wacht.append(b)}};
addEventListener('hashchange',()=>location.reload());
const m=location.hash.match(/^#([\w-]{20,120})\.([a-f0-9]{32})(?:\.([\w-]{1,60}))?$/);
if(!m)return zeg('Deze link is niet volledig. Vraag Kwinten om ze opnieuw te sturen.');
const url=`https://script.google.com/macros/s/${m[1]}/exec?gast=${m[2]}`;
const vraag=async(q='')=>{const r=await fetch(url+q+'&t='+Date.now(),{credentials:'omit',signal:AbortSignal.timeout(40000)});return r.json()};
const tk=(x,n=200)=>typeof x=='string'?x.slice(0,n):'',ID=/^[\w-]{1,60}$/,DAG=/^\d{4}-\d\d-\d\d$/,UUR=/^([01]\d|2[0-3]):[0-5]\d$/;
const xy=a=>Array.isArray(a)&&a.length==2&&a.every(Number.isFinite)&&Math.abs(a[0])<=180&&Math.abs(a[1])<=90?[a[0],a[1]]:null;
const img=i=>typeof i=='string'&&(ID.test(i)||/^https:\/\/[^\s"'<>]{4,900}$/.test(i))?i:'',haven=h=>h&&typeof h=='object'?{c:tk(h.c,4).replace(/\W/g,''),n:tk(h.n,80),...(xy(h.xy)?{xy:xy(h.xy)}:{})}:null;
function plaats(p){
  if(!p||!ID.test(p.id))return null;const q={id:p.id,n:tk(p.n,120),d:Number.isInteger(p.d)?p.d:-1,u:tk(p.u,400),tx:tk(p.tx,20000),img:(Array.isArray(p.img)?p.img:[]).map(img).filter(Boolean)};
  if(xy(p.xy))q.xy=xy(p.xy);if(p.a)q.a=tk(p.a,200);if(['slapen','eten','doen','vlucht'].includes(p.s))q.s=p.s;if(['boot','vlucht'].includes(p.v))q.v=p.v;
  for(const k of['t','tu','ta'])if(UUR.test(p[k]))q[k]=p[k];if(Number.isInteger(p.nn)&&p.nn>0&&p.nn<400)q.nn=p.nn;if(p.ok)q.ok=true;if(p.td)q.td=1;if(p.vn)q.vn=tk(p.vn,12);
  for(const k of['vv','vt']){const h=haven(p[k]);if(h)q[k]=h}return q}
function reis(r){
  if(!r||!ID.test(r.id)||!DAG.test(r.start)||!DAG.test(r.end)||r.end<r.start||(new Date(r.end)-new Date(r.start))/864e5>400)return null;
  return{id:r.id,name:tk(r.name,80),start:r.start,end:r.end,met:['auto','camper','trein','fiets','voet','vlucht'].includes(r.met)?r.met:'auto',lijn:!!r.lijn,...(img(r.cover)?{cover:img(r.cover)}:{}),pl:(Array.isArray(r.pl)?r.pl:[]).map(plaats).filter(Boolean)}}
let L=[],wie='',laatst=0;
const neem=d=>{L=(Array.isArray(d.reizen)?d.reizen:[]).map(reis).filter(Boolean);wie=tk(d.mens,60);laatst=Date.now()};
const FOTO=new Map(),nee=()=>{};
window.REISGAST={gast:true,wie:()=>wie,lijst:()=>L,
  foto(id){if(/^https:/.test(id))return Promise.resolve(id);if(!FOTO.has(id))FOTO.set(id,vraag('&foto='+encodeURIComponent(id)).then(d=>{const u=d&&d.data;if(!/^data:image\/(jpeg|png|webp|gif);base64,/.test(u||''))throw new Error('foto');return u}).catch(e=>{FOTO.delete(id);throw e}));return FOTO.get(id)},
  zet:nee,wis:nee,projecten:()=>[],klaar:()=>[],bladen:()=>[],dagfotos:()=>[],taken:()=>null,pak:()=>null,zetPak:nee,dicht:nee,nest:nee,start:()=>L.some(r=>r.id==m[3])?m[3]:L.length==1?L[0].id:''};
const laad=s=>new Promise((ja,fout)=>{const e=document.createElement('script');e.src=s;e.onload=ja;e.onerror=()=>fout(new Error(s));document.body.append(e)});
(async()=>{
  let d;try{d=await vraag()}catch{return zeg(navigator.onLine?'De reis openen lukt nu niet.':'Je hebt nu geen internet.',1)}
  if(!d||d.error)return zeg('Deze link werkt niet meer. Vraag Kwinten om een nieuwe.');
  neem(d);if(!L.length)return zeg('Kwinten deelt nu geen reis met jou.');
  try{for(const s of['kaart','hulp','bol','detail','paklijst','delen','reis'])await laad(s+'.js')}catch{return zeg('De reis openen lukt nu niet.',1)}
  wacht.remove();
  /* kom je later terug naar dit tabblad, dan kijken we of er iets veranderde */
  document.addEventListener('visibilitychange',async()=>{if(document.hidden||Date.now()-laatst<6e4)return;laatst=Date.now();try{const voor=JSON.stringify(L),n=await vraag();if(n&&n.error)return location.reload();neem(n);if(!L.length)return location.reload();if(JSON.stringify(L)!=voor)window.reisNieuw()}catch{}});
})();
})();
