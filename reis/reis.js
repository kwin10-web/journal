/* Reisboek: het scherm. Links het overzicht of een reis, rechts de bol (bol.js).
   Een reis staat in logboek "reizen":
   { id, name, start, end, met: auto|camper|trein|fiets|voet, lijn: route of losse pins, pj: project waar ze uit komt,
     pl: [{ id, n, xy: [lon, lat] of niets, d: dag vanaf 0 (-1 = wens), a: adres (naast de naam), u: korte notitie, tx: verhaal, img: [codes], v: boot|vlucht, ok: geregeld of gereserveerd,
            s: slapen|eten|doen of niets (gewone plaats), t: uur '19:30', bij slapen ook nn: aantal nachten en tu: uur van uitchecken,
            ag: code van de afspraak in Google Agenda die erbij hoort }], imgs: alle foto's }
   De volgorde binnen een dag is de volgorde in pl. Enkel een adres dat je zelf laat opzoeken gaat naar OpenStreetMap: afstanden zijn een schatting in vogelvlucht. */
let T=[],nu=null,zicht='over',aan=-1,open=null,OUD=[],actief=-1,wijs=null,vanZelf=0,kiesPlek=null,uitstel=false;
$('#app').insertAdjacentHTML('beforeend',`<div class="hoek">${J&&J.naastKan&&J.naastKan()?`<button class="knop rond" id="naast" aria-label="Een ander boek ernaast leggen" title="Een ander boek ernaast leggen">${IC.naast}</button>`:''}<button class="knop rond" id="wereld" aria-label="Toon de hele wereldbol">${IC.bol}</button><button class="knop rond zoomk" id="zin" aria-label="Inzoomen">${IC.plus}</button><button class="knop rond zoomk" id="zuit" aria-label="Uitzoomen">${IC.min}</button></div>
<div class="pan"></div><div class="db" hidden></div>`);
const box=$('.kv'),pan=$('.pan'),db=$('.db');

/* ---------- rekenen aan een reis ---------- */
const N=r=>tussen(r.start,r.end)+1,opDag=(r,j)=>r.pl.filter(p=>p.d==j),gepland=r=>Array.from({length:N(r)},(_,j)=>opDag(r,j)).flat();
const fase=r=>{const t=vandaag(),v=tussen(t,r.start),n=tussen(r.end,t);return v>0?{f:'voor',k:v,t:v==1?'morgen':`nog ${v} dagen`}:n>0?{f:'na',k:n,t:n==1?'gisteren terug':`${getal(n)} dagen geleden`}:{f:'nu',k:1-v,t:`dag ${1-v} van ${N(r)}`}};
const kmT=(a,b)=>{const p=vec(...a),q=vec(...b);return Math.acos(klem(p[0]*q[0]+p[1]*q[1]+p[2]*q[2],-1,1))*6371};
const boogV=(a,b)=>{const p=vec(...a),q=vec(...b),o=Math.acos(klem(p[0]*q[0]+p[1]*q[1]+p[2]*q[2],-1,1)),n=klem(Math.ceil(o/.012),2,120);if(o<1e-7)return[p,q];return Array.from({length:n+1},(_,i)=>{const A=Math.sin((1-i/n)*o)/Math.sin(o),B=Math.sin(i/n*o)/Math.sin(o);return[0,1,2].map(k=>p[k]*A+q[k]*B)})};
/* over land: een vloeiende lijn door je plaatsen, met een kleine bocht zodat ze niet hoekig is */
const bocht=(a,b,c,d)=>{a=a||b;d=d||c;const af=(p,q)=>Math.hypot(...p.map((x,i)=>x-q[i])),L=af(b,c),t1=.3*Math.min(1,L/(af(a,c)||1)),t2=.3*Math.min(1,L/(af(b,d)||1)),n=klem(Math.ceil(L/.004),16,120);return Array.from({length:n+1},(_,i)=>{const t=i/n,u=t*t,w=u*t,p=[0,1,2].map(k=>(2*w-3*u+1)*b[k]+(w-2*u+t)*t1*(c[k]-a[k])*1.4+(3*u-2*w)*c[k]+(w-u)*t2*(d[k]-b[k])*1.4),h=Math.hypot(...p);return p.map(x=>x/h)})};
/* de weg is langer dan de vogelvlucht: ongeveer 1,3 keer. Boot en vliegtuig tellen niet mee */
const weg=(a,b)=>Math.round(kmT(a.xy,b.xy)*1.3/5)*5;
function route(L){const S=L.filter(p=>p.xy&&p.s!='eten').map(p=>({p,v:p.v||'',km:0}));const P=S.map(q=>vec(...q.p.xy));for(let i=1;i<S.length;i++){const a=S[i-1].p,b=S[i].p;S[i].V=S[i].v?boogV(a.xy,b.xy):bocht(P[i-2],P[i-1],P[i],P[i+1]);if(!S[i].v)S[i].km=weg(a,b);if(S[i].km<=10&&(a.s=='slapen'||b.s=='slapen'))S[i].km=0}S.km=S.reduce((t,s)=>t+s.km,0);return S}
const uren=(km,met)=>{const h=km/(MET[met]||MET.auto)[2];return h<1?Math.max(5,Math.round(h*12)*5)+' min':Math.floor(Math.round(h*4)/4)+'u'+String(Math.round(h*4)%4*15).padStart(2,'0')};
function vak(r){let L=gepland(r).filter(p=>p.xy);if(!L.length)L=r.pl.filter(p=>p.xy);if(!L.length)return null;const x0=L[0].xy[0],X=L.map(p=>x0+((p.xy[0]-x0+540)%360)-180),Y=L.map(p=>p.xy[1]);return[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]}
const midden=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2],past=(b,o={})=>G.fit(b,{max:16000,...o});
/* in welk land ligt een plek, voor de teller en de kleur op de bol */
const LANDV=BOL.map(([n,L])=>({n,L:L.map(a=>{const P=[];let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i]/10;y+=a[i+1]/10;P.push([x,y])}return P})})),LANDM=new Map();
function land([x,y]){const k=x.toFixed(2)+','+y.toFixed(2);if(LANDM.has(k))return LANDM.get(k);let uit='',best=9;
  for(const l of LANDV)for(const P of l.L){let in_=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])in_=!in_;if(best>0){const d=Math.hypot((a[0]-x)*Math.cos(y*RD),a[1]-y);if(d<best){best=d;if(d<.6)uit=l.n}}}if(in_){LANDM.set(k,l.n);return l.n}}
  LANDM.set(k,uit);return uit}
const landen=r=>[...new Set((gepland(r).length?gepland(r):r.pl).filter(p=>p.xy).map(p=>land(p.xy)).filter(Boolean))];
const soort=r=>{const L=gepland(r),k=route(L).km;return r.lijn&&k?`ongeveer ${getal(k)} km ${(MET[r.met]||MET.auto)[1]}`:L.length?`${L.length} ${L.length==1?'plaats':'plaatsen'}`:'nog geen plaatsen'};
const dagen=n=>`${n} ${n==1?'dag':'dagen'}`,datums=r=>`${kort(r.start,0)} tot ${kort(r.end,0)} ${r.end.slice(0,4)}`;
const plek=id=>nu&&nu.pl.find(p=>p.id==id);

/* ---------- bewaren ---------- */
function bewaar(r=nu){if(!r)return;r.imgs=[...new Set(r.pl.flatMap(p=>p.img||[]))];if(!T.includes(r))T.push(r);J&&J.zet(kopie(r))}
const stap=()=>{OUD.push(JSON.stringify({pl:nu.pl,start:nu.start,end:nu.end}));if(OUD.length>50)OUD.shift()};
function terugStap(){if(!OUD.length||!nu)return;Object.assign(nu,JSON.parse(OUD.pop()));open=null;aan=-1;bewaar();teken()}
const klaarmaken=r=>{r=kopie(r);r.pl=(r.pl||[]).map(p=>({img:[],...p}));for(const p of r.pl)if(p.d>=N(r))p.d=N(r)-1;return r};
function lees(){T=(J?J.lijst():[]).filter(r=>r.start&&r.end).map(klaarmaken)}
/* er kwam iets nieuws van Drive: enkel hertekenen als je niets aan het invullen bent */
window.reisNieuw=()=>{if($('.dek')||kiesPlek||s){uitstel=true;return}uitstel=false;const id=nu&&nu.id;lees();if(id){const r=T.find(x=>x.id==id);if(!r)return overzicht();nu=r;OUD=[];if(open&&!plek(open))open=null;if(aan>=N(r))aan=-1}teken()};

/* ---------- foto's ---------- */
const kijker=new IntersectionObserver(L=>{for(const x of L)if(x.isIntersecting){const e=x.target;kijker.unobserve(e);J&&J.foto(e.dataset.img).then(d=>{if(!d||!e.isConnected)return;const i=new Image();i.alt=e.dataset.alt||'';i.draggable=false;i.src=d;e.replaceChildren(i)}).catch(()=>{})}},{rootMargin:'300px'});
const foto=(id,alt='')=>`<span class="foto" data-img="${esc(id)}" data-alt="${esc(alt)}"></span>`,laadFotos=o=>$$('[data-img]:empty',o).forEach(e=>kijker.observe(e));
const eerste=r=>r.cover||gepland(r).flatMap(p=>p.img||[])[0];
function vorm(r){const L=route(gepland(r)),P=L.map(s=>s.p.xy);if(!P.length)return`<span class="vorm">${IC.pin}</span>`;const m=midden(vak(r)),c=Math.cos(m[1]*RD),X=P.map(p=>[(((p[0]-m[0]+540)%360)-180)*c,m[1]-p[1]]),s=Math.min(60/Math.max(.02,...X.map(p=>Math.abs(p[0])*2)),40/Math.max(.02,...X.map(p=>Math.abs(p[1])*2)),400),f=X.map(p=>[(46+p[0]*s).toFixed(1),(34+p[1]*s).toFixed(1)]);return`<svg class="vorm" viewBox="0 0 92 68" aria-hidden="true">${r.lijn?`<path d="M${f.map(p=>p.join(' ')).join('L')}"/>`:''}${f.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.800"/>`).join('')}</svg>`}
function kijk(L,i=0){venster(`<div class="kijk" aria-label="Foto's"><div class="bd"></div><div class="on"><button class="knop rond" data-n="-1" aria-label="Vorige foto">${IC.terug}</button><span class="n"></span><button class="knop rond" data-n="1" aria-label="Volgende foto">${IC.rechts}</button><button class="knop rond" data-dicht aria-label="Sluiten">${IC.kruis}</button></div></div>`,d=>{
  const zet=()=>{const nr=i,x=L[i];$('.on span',d).textContent=`${x.t}${L.length>1?`, ${i+1} van ${L.length}`:''}`;$$('[data-n]',d).forEach(b=>b.hidden=L.length<2);J&&J.foto(x.id).then(u=>{if(nr!=i||!u)return;const m=new Image();m.alt=x.t;m.src=u;$('.bd',d).replaceChildren(m)})};
  const naar=n=>{i=(i+n+L.length)%L.length;zet()};$$('[data-n]',d).forEach(b=>b.onclick=()=>naar(+b.dataset.n));d.addEventListener('keydown',e=>{if(e.key=='ArrowLeft')naar(-1);if(e.key=='ArrowRight')naar(1)});let x0=null;const bd=$('.bd',d);bd.onpointerdown=e=>{x0=e.clientX};bd.onpointerup=e=>{if(x0!=null&&Math.abs(e.clientX-x0)>40&&L.length>1)naar(e.clientX<x0?1:-1);x0=null};bd.style.touchAction='pan-y';zet()})}

/* ---------- welk scherm ---------- */
const dieper=()=>zicht!='over'||!!$('.dek')||!!kiesPlek;
let nestT;function nest(){clearTimeout(nestT);nestT=setTimeout(()=>{J&&J.nest(dieper());if(uitstel&&!$('.dek')&&!kiesPlek)window.reisNieuw()},60)}
window.reisNest=nest;
window.reisTerug=()=>{const D=$$('.dek');if(D.length)D[D.length-1]._weg();else if(kiesPlek)stopKies();else if(open){open=null;kaartpop()}else if(zicht=='boek')naar('plan');else if(zicht!='over')overzicht();nest()};
function teken(){const y=$('.rol,.dagen3',pan)?.scrollTop||0;({over:tekenOver,plan:tekenPlan,kaart:tekenKaartjes,boek:tekenPlan})[zicht]();const q=$('.rol,.dagen3',pan);if(q)q.scrollTop=y;const eerst=db.hidden;db.hidden=zicht!='boek';if(zicht=='boek'){boekStil();if(eerst){const e=$('.dk.nu',db);db.scrollTo(e?e.offsetLeft-$('.hoek4',db).offsetWidth-14:0,0)}}G.vraag()}
function wisselScherm(z){const anders=zicht!=z;zicht=z;teken();const q=$('.rol,.dagen3',pan);if(q&&anders)q.scrollTop=0;if(anders&&!stil)$('.blz',pan).animate([{opacity:0,transform:`translateX(${z=='over'?-20:20}px)`},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.2,.8,.2,1)'});nest()}
const naar=z=>{open=null;aan=-1;actief=-1;wisselScherm(z);heel(900)};
const heel=(ms=900)=>{const b=nu&&vak(nu);if(b)G.vlieg(past(b),ms)};

/* ---------- overzicht ---------- */
const volgende=()=>T.filter(r=>fase(r).f!='na').sort((a,b)=>a.start<b.start?-1:1);
function tekenOver(){
  const L=volgende(),W=T.filter(r=>fase(r).f=='na').sort((a,b)=>a.start<b.start?1:-1),e=L[0],f=e&&fase(e),ls=new Set(W.concat(L.filter(r=>fase(r).f=='nu')).flatMap(landen)),onderweg=W.reduce((a,r)=>a+N(r),0);
  const rij=r=>`<button class="reis" data-r="${r.id}">${eerste(r)?foto(eerste(r)):vorm(r)}<span><b>${esc(r.name)}</b><small class="n">${kort(r.start,0)}${r.start.slice(0,4)!=vandaag().slice(0,4)&&fase(r).f!='na'?' '+r.start.slice(0,4):''}, ${dagen(N(r))}</small><small class="n">${soort(r)}</small><small class="n">${fase(r).t}</small></span></button>`;
  const jaren=[...new Set(W.map(r=>r.start.slice(0,4)))],P=J?J.projecten():[];
  pan.innerHTML=`<div class="blz"><div class="rol"><div class="kop">${KAFT}<div><h1>Reisboek</h1><small class="n">${W.length?`${W.length} ${W.length==1?'reis':'reizen'}, ${ls.size} ${ls.size==1?'land':'landen'}, ${dagen(onderweg)} onderweg`:'Je reizen op de wereldbol'}</small></div><button class="knop rond" id="sluit" aria-label="Reisboek sluiten">${IC.kruis}</button></div>
  ${e?`<button class="straks" data-r="${e.id}"><span class="dag">${f.k}</span><span><b>${f.f=='voor'?(f.k==1?'dag tot ':'dagen tot '):''}${esc(e.name)}</b><small class="n">${f.f=='voor'?datums(e):f.t}</small><small class="acc">${f.f=='voor'?'Verder plannen':'Bekijk vandaag'}</small></span></button>`:''}
  ${L.length>1?`<h2 class="jr">Daarna</h2>${L.slice(1).map(rij).join('')}`:''}${jaren.map(j=>`<h2 class="jr n">${j}</h2>${W.filter(r=>r.start.slice(0,4)==j).map(rij).join('')}`).join('')}
  ${T.length?'':`<p class="leegte">Nog geen reizen. Maak er een met een naam en een begin en einde, en zet daarna je plaatsen op de bol.</p>`}
  ${P.length?`<section class="over"><h2>Uit Projecten</h2><p>Deze projecten hebben een begin en een einde. Is het een reis, neem ze dan over. Je taken en notities blijven bewaard.</p>${P.map(p=>`<div class="rij"><span><b>${esc(p.name)}</b><small class="n">${kort(p.start,0)} tot ${kort(p.end,0)} ${p.end.slice(0,4)}</small></span><button class="knop" data-over="${esc(p.id)}">Overnemen</button><button class="knop rond stil" data-nee="${esc(p.id)}" aria-label="${esc(p.name)} is geen reis">${IC.kruis}</button></div>`).join('')}</section>`:''}
  </div><div class="voet"><button class="knop" id="nieuw">${IC.plus}Nieuwe reis</button></div></div>`;
  laadFotos(pan);$('#nieuw').onclick=()=>instellen(null);$('#sluit').onclick=()=>J&&J.dicht();
  for(const b of $$('[data-r]',pan)){b.onclick=()=>ga(b.dataset.r);const w=x=>{if(zicht!='over'||gsm())return;wijs=x?b.dataset.r:null;licht()};b.onpointerenter=x=>x.pointerType=='mouse'&&w(1);b.onpointerleave=()=>w(0);b.onfocus=()=>b.matches(':focus-visible')&&w(1);b.onblur=()=>w(0)}
  $$('[data-over]',pan).forEach(b=>b.onclick=()=>{const p=P.find(x=>x.id==b.dataset.over),r=klaarmaken({id:'r'+nid(),name:p.name,start:p.start,end:p.end,met:'auto',lijn:true,pj:p.id,pl:[],created:new Date().toISOString()});bewaar(r);J.neem(p.id,r.id);teken();meld(`${p.name} staat nu in je Reisboek`,'Openen',()=>ga(r.id))});
  $$('[data-nee]',pan).forEach(b=>b.onclick=()=>{const id=b.dataset.nee;J.neem(id,'nee');teken();meld('Blijft gewoon in Projecten','Ongedaan maken',()=>{J.neem(id,'');teken()})});
  bolMerk();
}
function bolMerk(){
  G.leeg();G.na=null;const V=volgende();G.was=new Set(T.filter(r=>fase(r).f!='voor').flatMap(landen));
  [...V,...T.filter(r=>!V.includes(r)).sort((a,b)=>a.start<b.start?1:-1)].forEach((r,i)=>{const b=vak(r);if(!b)return;const m=G.zet(midden(b),`<button class="rp${r==V[0]?' straks1':''}" aria-label="${esc(r.name)}"><i></i></button><button class="rnaam" tabindex="-1">${esc(r.name)}</button>`,{id:r.id,vv:99-i,voor:99-i,punt:7});$$('button',m.el).forEach(k=>k.onclick=()=>ga(r.id))});
  const L=T.filter(r=>r.lijn).map(r=>({id:r.id,stops:route(gepland(r))}));G.routes=()=>L.map(q=>({stops:q.stops,k:q.id==wijs?K.vlak:K.ink,w:q.id==wijs?5:3}));
}
function licht(){const r=wijs&&T.find(x=>x.id==wijs),b=r&&vak(r);G.licht=r?landen(r):null;G.boog=b?midden(b):null;for(const m of G.M){const on=m.id==wijs;m.el.classList.toggle('wijs',on);m.voor=on?199:m.vv}if(b&&!G.vliegt&&G.pr(midden(b))[2]<.35)G.vlieg({...G.v,lon:midden(b)[0],lat:klem(midden(b)[1]-8,-60,60)},900);G.vraag()}
const stilMeld=()=>{const m=$('.melding');if(m)m.hidden=true};
function overzicht(vlieg=1){stilMeld();nu=null;open=null;wijs=null;aan=actief=-1;OUD=[];G.licht=G.boog=null;$('.pk4',box)?.remove();wisselScherm('over');if(vlieg)G.vlieg(G.bol(G.v.lon,klem(G.v.lat-8,-40,45)),1300)}
function ga(id,vlieg=1){const r=T.find(x=>x.id==id);if(!r)return;stilMeld();nu=r;wijs=null;open=null;aan=actief=-1;OUD=[];G.boog=null;G.licht=landen(r);const f=fase(r);zicht='';wisselScherm(f.f=='voor'||!gepland(r).length?'plan':'kaart');if(vlieg)heel(1600);
  if(f.f=='nu'&&zicht=='kaart'){const L=gepland(r),i=L.findLastIndex(p=>p.d<=f.k-1);if(i>0)setTimeout(()=>nu==r&&zicht=='kaart'&&naarStop(i),vlieg?1700:0)}}
/* zelf inzoomen opent een reis, helemaal uitzoomen sluit ze. Liggen er meer reizen op die plek, dan kies je zelf */
G.rust=()=>{if(kiesPlek||$('.dek')||s)return;if(zicht!='over'){if(zicht!='boek'&&G.v.R<G.Rg()*1.35)overzicht(0);return}
  const C=T.filter(r=>{const b=vak(r);if(!b)return false;const q=G.pr(midden(b)),d=Math.hypot(q[0]-G.cx,q[1]-G.cy);return q[2]>0&&G.v.R>past(b).R*.62&&d<Math.min(G.vrij[2],G.vrij[3])*.6});if(C.length==1)ga(C[0].id,0)};

/* ---------- kop van een reis ---------- */
const TABS=[['plan','Dagen'],['kaart','Kaartjes'],['boek','Draaiboek']],SEG=`<div class="seg" role="group" aria-label="Weergave"><i></i>${TABS.map(([k,t])=>`<button data-z="${k}">${t}</button>`).join('')}</div>`;
function kop(){const f=fase(nu),t=nu.pj&&J?J.taken(nu.pj):null;return`<div class="pk3"><div class="r1"><button class="knop rond" data-terug aria-label="Terug naar alle reizen">${IC.terug}</button><div><h1>${esc(nu.name)}</h1><small class="n">${datums(nu)}, ${soort(nu)}</small><div class="fr"><small class="acc n">${f.t}</small>${t!=null&&zicht!='boek'?`<button class="blad" data-taken>${IC.blad}${t?`${t} ${t==1?'taak':'taken'} open`:'Taken'}</button>`:''}</div></div>${zicht=='kaart'?'':`<button class="knop rond" data-undo aria-label="Laatste stap ongedaan maken" ${OUD.length?'':'disabled'}>${IC.undo}</button>`}<button class="knop rond" data-inst aria-label="Instellingen van deze reis">${IC.meer}</button></div>${SEG}</div>`}
function kopDoen(o){$('[data-terug]',o).onclick=()=>zicht=='boek'&&o==db?naar('plan'):overzicht();$('[data-undo]',o)?.addEventListener('click',terugStap);$('[data-inst]',o)?.addEventListener('click',()=>instellen(nu));$('[data-taken]',o)?.addEventListener('click',()=>J.project(nu.pj));
  $$('[data-z]',o).forEach(b=>{b.setAttribute('aria-pressed',b.dataset.z==zicht);b.onclick=()=>{if(b.dataset.z!=zicht){naar(b.dataset.z);$(`${zicht=='boek'?'.db':'.pan'} [data-z=${zicht}]`)?.focus({preventScroll:true})}}});segZet(o)}
function segZet(o){const s=$('.seg',o),a=s&&$('[aria-pressed=true]',s),i=s&&$('i',s);if(a&&a.offsetWidth){i.style.width=a.offsetWidth+'px';i.style.transform=`translateX(${a.offsetLeft}px)`}}

/* ---------- dagen: plannen ---------- */
const teksoort=p=>p.s&&IC[p.s]||'',mini=p=>p.img&&p.img[0]?foto(p.img[0]):`<span class="pic">${teksoort(p)||(p.v?IC[p.v]:IC.pin)}</span>`;
const kaartje=p=>`<button class="pc" data-id="${p.id}">${mini(p)}<span><b>${esc(p.n)}</b>${inUit(p)||p.ok&&p.s=='eten'?`<small class="n">${[inUit(p),p.ok&&p.s=='eten'&&'gereserveerd'].filter(Boolean).join(', ')}</small>`:''}${p.xy||p.s?'':'<small>nog niet op de kaart</small>'}${p.u?`<small>${esc(p.u)}</small>`:''}</span></button>`;
/* waar je bent: de laatste gewone plaats, anders iets anders dan een restaurant */
const verblijf=(r,j)=>{for(let a=j;a>=0;a--){const D=opDag(r,a),L=D.filter(p=>!p.s),M=L.length?L:D.filter(p=>p.s!='eten');if(M.length)return{a,p:M[M.length-1]}}return null};
/* waar je slaapt in nacht j: een slaapplek die nog loopt, anders de laatste gewone plaats waar je aankwam. Niets als dat niet geweten is */
function slaapt(r,j){let h=null;for(const p of r.pl)if(p.s=='slapen'&&p.d>=0&&p.d<=j&&j<p.d+(p.nn||1)&&(!h||p.d>=h.d))h=p;if(h)return h;
  for(let a=j;a>=0;a--){const D=opDag(r,a),L=D.filter(p=>!p.s);if(L.length)return L[L.length-1];if(D.some(p=>p.s=='slapen'))return null}return null}
/* wie checkt er uit op dag j */
const uitDag=(r,j)=>r.pl.filter(p=>p.s=='slapen'&&p.tu&&p.d>=0&&Math.min(p.d+(p.nn||1),N(r)-1)==j&&p.d<j),inUit=p=>[p.t&&(p.s=='slapen'?'in ':'')+uurT(p.t),p.s=='slapen'&&p.tu&&'uit '+uurT(p.tu)].filter(Boolean).join(', ');
const nachten=(r,j)=>{const p=slaapt(r,j);let n=1;while(j+n<N(r)-1&&slaapt(r,j+n)==p)n++;return n},nieuweNacht=(r,j)=>j<N(r)-1&&(!j||slaapt(r,j)!=slaapt(r,j-1));
/* een slaapplek die op een dag komt, neemt eerst de nachten over die daar al vrij of gepland waren */
const zetNachten=(r,p)=>{if(p.s!='slapen'||p.d<0||p.nn)return;const d=p.d;p.d=-1;const n=d<N(r)-1?nachten(r,d):1;p.d=d;p.nn=n};
/* het uur bepaalt de volgorde tussen dingen met een uur */
const zetUur=(r,p)=>{if(!p.t||p.d<0)return;const D=opDag(r,p.d).filter(x=>x!=p),na=D.find(x=>x.t&&x.t>p.t),voor=D.findLast(x=>x.t&&x.t<=p.t),i=r.pl.indexOf(p);if(na&&i>r.pl.indexOf(na)){r.pl.splice(i,1);r.pl.splice(r.pl.indexOf(na),0,p)}else if(voor&&i<r.pl.indexOf(voor)){r.pl.splice(i,1);r.pl.splice(r.pl.indexOf(voor)+1,0,p)}};
const kmDag=(r,S)=>{const o=Array(N(r)).fill(0);for(const s of S)o[s.p.d]+=s.km;return o};
function tekenPlan(){
  const r=nu,S=route(gepland(r)),km=kmDag(r,S),max=r.met=='fiets'||r.met=='voet'?7:4.5,tem=(MET[r.met]||MET.auto)[2];
  const rij=(_,j)=>{const d=plus(r.start,j),L=opDag(r,j),v=verblijf(r,j),sl=nieuweNacht(r,j)&&slaapt(r,j),n=sl?nachten(r,j):0;return`<div class="d3${j==aan?' aan':''}" data-j="${j}"><button class="dk3" data-dag="${j}" aria-pressed="${j==aan}" aria-label="Toon ${kort(d)} op de kaart"><b>${dat(d).getDate()}</b><small>${WD[dat(d).getDay()]} ${MD[dat(d).getMonth()]}</small>${km[j]?`<div class="rijd n">${getal(km[j])} km<br><span class="${km[j]/tem>max?'lang':''}">${uren(km[j],r.met)}</span></div>`:''}</button><div class="dv3">${uitDag(r,j).map(p=>`<button class="uitc n" data-open3="${p.id}">${IC.slapen}<span>Uitchecken ${esc(p.n)}</span><b>${uurT(p.tu)}</b></button>`).join('')}${L.map(kaartje).join('')||`<button class="leeg3" data-voeg="${j}"><span>${v?`Nog een dag in ${esc(v.p.n)}`:'Nog niets gepland'}</span>${IC.plus}</button>`}${n?`<div class="nacht"><span>${IC.maan}${esc(sl.n)}</span><div class="tel"><button data-nacht="-1" data-j="${j}" aria-label="Nacht minder" ${n<2?'disabled':''}>${IC.min}</button><output class="n">${n} ${n==1?'nacht':'nachten'}</output><button data-nacht="1" data-j="${j}" aria-label="Nacht meer" ${sl.s=='slapen'&&(j+n>=N(r)-1||slaapt(r,j+n)?.s=='slapen')?'disabled':''}>${IC.plus}</button></div></div>`:''}</div></div>`};
  const W=r.pl.filter(p=>p.d<0),x=$('.wrij',pan)?.scrollLeft||0;
  pan.innerHTML=`<div class="blz">${kop()}<div class="dagen3">${Array.from({length:N(r)},rij).join('')}</div><div class="wensen"><div class="wrij"><button class="knop" id="bij">${IC.plus}Plaats</button>${W.map(kaartje).join('')||`<p>${r.pl.length?'Al je wensen staan in de planning':'Zoek een stad of adres, of plak een link'}</p>`}</div></div></div>`;
  $('.wrij',pan).scrollLeft=x;kopDoen(pan);laadFotos(pan);$('#bij').onclick=()=>zoeken(aan);pins(S);
}
function pins(S=route(gepland(nu))){
  G.leeg();G.na=popPlek;G.was=new Set(T.filter(r=>fase(r).f!='voor').flatMap(landen));box.classList.toggle('alles',aan<0);
  for(const p of nu.pl){if(!p.xy)continue;const in_=p.d>=0,n1=in_&&p.d==aan,m=G.zet(p.xy,`<button class="pp${in_?' in':''}${n1?' nu':''}" data-id="${p.id}" aria-label="${esc(p.n)}, ${in_?kort(plus(nu.start,p.d)):'nog niet gepland'}"><b>${teksoort(p)||(in_?dat(plus(nu.start,p.d)).getDate():IC.plus)}</b></button><span class="naam${in_?'':' vrij'}">${esc(p.n)}</span>`,{punt:15,voor:n1?99:in_?50:10});if(n1)m.el.style.zIndex=2}
  G.routes=()=>!nu||!nu.lijn?[]:aan<0?[{stops:S,k:K.vlak,w:5}]:[{stops:S,k:K.ink,w:3},{stops:S,k:K.vlak,w:6,tot:s=>s.p.d==aan?1:0}];kaartpop();
}
function popPlek(){const c=$('.pk4',box),p=open&&plek(open);if(!c||!p||!p.xy)return;const [x,y]=G.pr(p.xy),w=c.offsetWidth,h=c.offsetHeight,ond=gsm()?G.H*.4:G.H;let ty=y-h-26;if(ty<8)ty=y+28+h<ond?y+28:Math.max(8,ond-h-8);c.style.transform=`translate(${klem(x-w/2,gsm()?8:G.vrij[0]+12,G.W-w-8)}px,${ty}px)`}
/* waar past een wens het best: de kleinste omweg, liefst op een dag die nog leeg is */
function beste(p){const r=nu;if(p.xy&&(p.s=='eten'||p.s=='slapen')){let b=null;for(let j=0;j<N(r);j++){const D=opDag(r,j),B=[...D,slaapt(r,j)].filter(x=>x&&x.xy);if(!B.length)continue;const w=Math.min(...B.map(x=>kmT(x.xy,p.xy)))+D.filter(x=>x.s==p.s).length*3;if(!b||w<b.w-.5)b={w,j,i:D.length,om:0}}if(b)return b}
  const L=gepland(r),al=route(L).km;let b=null;for(let j=0;j<N(r);j++){const D=opDag(r,j);for(let i=0;i<=D.length;i++){const X=Array.from({length:N(r)},(_,k)=>{const d=opDag(r,k);if(k==j)d.splice(i,0,p);return d}).flat(),om=p.xy?route(X).km-al:0,w=om+(D.length>1?45*D.length:0)-(D.length?0:60)+(L.length&&j<L[0].d?80:0);if(!b||w<b.w)b={w,j,i,om}}}return b}
function kaartpop(){
  $('.pk4',box)?.remove();const p=open&&plek(open);if(!p||!p.xy||(zicht!='plan'&&zicht!='boek'))return;
  const d=document.createElement('div');d.className='pk4';let h=(p.img[0]?foto(p.img[0]):'')+`<h2>${esc(p.n)}</h2>${p.a?`<small>${esc(p.a)}</small>`:''}${p.u?`<small>${esc(p.u)}</small>`:''}`,b=null;
  if(p.d<0){b=beste(p);h+=`<div class="kn4"><button class="knop hoofd" data-b>Zet op ${kort(plus(nu.start,b.j))}</button>${b.om>4?`<small style="text-align:center">ongeveer ${getal(b.om)} km extra</small>`:''}<button class="knop" data-open>Openen</button></div>`}
  else h+=`<small class="n">${kort(plus(nu.start,p.d))}${inUit(p)?', '+inUit(p):''}</small><div class="kn4"><button class="knop" data-open>Openen</button><button class="knop stil" data-uit>Uit de planning</button></div>`;
  d.innerHTML=h;box.append(d);laadFotos(d);d.addEventListener('pointerdown',e=>e.stopPropagation());popPlek();
  d.onclick=e=>{const k=e.target.closest('button');if(!k)return;if('b' in k.dataset)zet(p.id,b.j,b.i);else if('uit' in k.dataset)zet(p.id,-1);else bewerk(p.id)};
}
/* een plaats verzetten: naar dag j, op plaats i in die dag; j = -1 is terug naar de wensen */
function zet(id,j,i){const r=nu,p=plek(id);if(!p)return;stap();const D=opDag(r,j).filter(x=>x!=p);if(p.d==j&&i!=null&&opDag(r,j).indexOf(p)<i)i--;r.pl=r.pl.filter(x=>x!=p);p.d=j;zetNachten(r,p);const voor=i!=null&&D[i];if(voor)r.pl.splice(r.pl.indexOf(voor),0,p);else r.pl.push(p);if(j>=0)aan=j;else if(aan>=0&&!opDag(r,aan).length)aan=-1;open=null;bewaar();teken();
  if(j>=0){const dl=$('.dagen3',pan),e=$(`.d3[data-j="${j}"]`,pan);if(dl&&e&&(e.offsetTop-dl.offsetTop<dl.scrollTop||e.offsetTop-dl.offsetTop+e.offsetHeight>dl.scrollTop+dl.clientHeight))dl.scrollTo({top:e.offsetTop-dl.offsetTop-20,behavior:stil?'auto':'smooth'})}}
/* een nacht erbij neemt eerst een vrije dag die nog volgt; is er geen, dan duurt de reis een dag langer */
function nacht(j,s){const r=nu,n=nachten(r,j),p=j+n,q=slaapt(r,j);stap();if(q&&q.s=='slapen'){q.nn=Math.max(1,j-q.d+n+s);bewaar();return teken()}
  if(s>0){let e=-1;for(let k=p;k<N(r);k++)if(!opDag(r,k).length){e=k;break}if(e<0){r.end=plus(r.end,1);for(const x of r.pl)if(x.d>=p)x.d++;meld(`Je reis duurt nu ${dagen(N(r))}`,'Ongedaan maken',terugStap)}else{for(const x of r.pl)if(x.d>=p&&x.d<e)x.d++}}
  else for(const x of r.pl)if(x.d>=p)x.d--;
  aan=-1;open=null;bewaar();teken()}
function toonDag(j){aan=aan==j?-1:j;open=null;teken();if(aan<0)return heel();const S=route(gepland(nu)),W=[];S.forEach((s,i)=>{if(s.p.d==aan){W.push(s.p.xy);if(i&&s.V)W.push(S[i-1].p.xy)}});for(const p of opDag(nu,aan))if(p.s=='eten'&&p.xy)W.push(p.xy);if(!W.length){const v=verblijf(nu,aan);if(v&&v.p.xy)W.push(v.p.xy)}if(!W.length)return;const X=W.map(p=>p[0]),Y=W.map(p=>p[1]);G.vlieg(G.fit([Math.min(...X)-.3,Math.min(...Y)-.12,Math.max(...X)+.3,Math.max(...Y)+.12],{max:14000}),900)}

/* slepen: van de kaart, uit de wensen en tussen dagen. Op gsm in de dagen eerst even vasthouden, zodat vegen gewoon scrolt */
let s=null,sleepte=0;
/* slepen naar en van de agenda in de andere helft (J.sleep, en reisSleep voor wat van daar komt) */
const buiten=(fase,x,y)=>!!(J&&J.sleep&&s&&s.g&&!s.gast&&J.sleep(fase,x,y,s.uit||(s.uit=naarAgenda(plek(s.id)))));
function naarAgenda(p){const rid=nu.id,id=p.id,zoek=()=>{const r=T.find(x=>x.id==rid);return[r,r&&r.pl.find(x=>x.id==id)]},oud={d:p.d,t:p.t,nn:p.nn,ag:p.ag};
  const doe=f=>{const[r,q]=zoek();if(!q)return;f(q,r);for(const k in q)if(q[k]===undefined)delete q[k];bewaar(r);if(nu==r)teken()};
  return{soort:'plek',id,n:p.n,a:p.a||'',u:[p.u,p.s=='slapen'&&[p.t&&'inchecken '+uurT(p.t),p.tu&&'uitchecken '+uurT(p.tu)].filter(Boolean).join(', ')].filter(Boolean).join('\n'),t:p.t||'',s:p.s||'',nn:p.nn,ag:p.ag,dag:p.d>=0?plus(nu.start,p.d):'',gezet(dag,t){doe((q,r)=>{const j=tussen(r.start,dag);if(j<0||j>=N(r))return meld(`${q.n} valt daar buiten je reis`);if(nu==r)stap();if(q.d!=j){q.d=j;r.pl=r.pl.filter(x=>x!=q).concat(q)}if(t)q.t=t;zetNachten(r,q);zetUur(r,q)})},vast(ag){doe(q=>{q.ag=ag})},terug(){doe(q=>Object.assign(q,oud))}}}
const SOORTW=[['slapen',/hotel|hostel|airbnb|camping|b&b|check.?in|incheck|overnacht|slapen|vakantiehuis|landal/i],['eten',/\beten\b|etentje|diner|lunch|brunch|ontbijt|restaurant|bistro|reserv|tafel|pizza|aperitief/i]];
/* de notitie van een afspraak: kort = korte notitie, lang = het verhaal. Google geeft soms opmaak mee */
function notitie(p,u){u=(u||'').replace(/<br\s*\/?>|<\/(p|div|li)>/gi,'\n');u=(new DOMParser().parseFromString(u.replace(/\n/g,'&#10;'),'text/html').body.textContent||'').replace(/\n{3,}/g,'\n\n').trim();if(!u)return;if(u.length<=120&&!u.includes('\n'))p.u=u;else p.tx=u}
function gastPlek(o){const p={id:'gast',n:o.n,d:-1,u:'',tx:'',img:[]};p.s=(SOORTW.find(([,w])=>w.test(o.n))||['doen'])[0];if(o.a)p.a=o.a;if(o.t)p.t=o.t;notitie(p,o.u);if(p.s=='slapen')p.nn=Math.max(1,o.nn);if(o.id)p.ag=o.id;return p}
window.reisSleep=(fase,x,y,o)=>{
  const op=()=>$$('.reis.op,.straks.op',pan).forEach(e=>e.classList.remove('op'));op();
  const stop=()=>{if(s&&s.gast){const q=s;s=null;clearInterval(q.r);q.g.remove();$('.streep',pan)?.remove();$$('.op',pan).forEach(z=>z.classList.remove('op'));if(uitstel)nest();return q}};
  if(fase=='uit'||o.soort!='afspraak'||$('.dek')||kiesPlek||(s&&!s.gast)){stop();return false}
  const kn=zicht=='over'&&document.elementFromPoint(x,y)?.closest('[data-r]');
  if(!nu&&!kn){if(fase=='los'){stop();return false}}
  if(!s){const p=gastPlek(o),h=document.createElement('div');h.innerHTML=kaartje(p);const g=h.firstChild;g.classList.add('geest');document.body.append(g);s={gast:p,g,o:[40,30],x,y};open=null;$('.pk4',box)?.remove()}
  s.g.style.transform=`translate(${x-40}px,${y-30}px) rotate(1deg)`;
  if(!nu){if(kn)kn.classList.add('op');if(fase=='over')return true;stop();op();ga(kn.dataset.r);return neemAfspraak(o,null)}
  const eigen=tussen(nu.start,o.dag),past1=eigen>=0&&eigen<N(nu);let doel={};
  if(zicht=='boek')doel=boekDoel(x,y)||{};
  else if(zicht=='plan'){beweeg(x,y);if(s.z)doel={j:+s.z.dataset.j,i:s.p};else if(s.w)doel={j:-1};else if(past1)$(`.d3[data-j="${eigen}"]`,pan)?.classList.add('op')}
  if(fase=='over')return true;
  $$('.op',db).forEach(e=>e.classList.remove('op'));stop();return neemAfspraak(o,doel)};
/* zonder aangewezen dag komt een afspraak op haar eigen dag; valt die buiten de reis, dan bij de wensen */
function neemAfspraak(o,doel){
  doel=doel||{};const eigen=tussen(nu.start,o.dag),j=doel.j!=null?doel.j:eigen>=0&&eigen<N(nu)?eigen:-1;let p=nu.pl.find(x=>x.ag&&o.ids.includes(x.ag));const al=!!p;
  stap();if(!p){p={...gastPlek(o),id:'p'+nid()};nu.pl.push(p)}else{if(o.t)p.t=o.t;else delete p.t;if(!p.a&&o.a)p.a=o.a;if(!p.u&&!p.tx)notitie(p,o.u)}
  if(doel.s&&(!al||doel.s!=p.s)){p.s=doel.s;if(p.s=='slapen')p.nn=p.nn||Math.max(1,o.nn);else{delete p.nn;delete p.tu}}if(p.nn)p.nn=Math.min(p.nn,Math.max(1,N(nu)-1-Math.max(0,j)));
  if(doel.t&&!o.t&&p.s!='slapen')p.t=doel.t;   /* een afspraak houdt haar eigen uur; enkel een hele dag krijgt het uur waar je loslaat */
  zet(p.id,j,doel.i);OUD.pop();zetUur(nu,p);bewaar();teken();
  const dag=j>=0&&plus(nu.start,j);if(j<0)meld(`${p.n} staat bij je wensen${doel.j==null?', de dag valt buiten je reis':''}`,'Ongedaan maken',terugStap);
  else if(dag!=o.dag&&o.verzet)meld(`${p.n} staat op ${kort(dag)}. In je agenda nog op ${kort(o.dag)}.`,'Ook daar verzetten',()=>o.verzet(dag));
  else meld(`${p.n} staat op ${kort(dag)}${dag!=o.dag?`. In je agenda op ${kort(o.dag)}`:''}`,'Ongedaan maken',terugStap);return true}
/* waar in het draaiboek: een uur in een dagkolom, 'zonder uur', de datum, of een nacht */
function boekDoel(x,y){$$('.op',db).forEach(e=>e.classList.remove('op'));const e=document.elementFromPoint(x,y)?.closest('.dkol,.zu,.dk,.bk[data-slaap]');if(!e)return null;e.classList.add('op');const j=+e.style.getPropertyValue('--a')-2,q=e.getBoundingClientRect();
  if('slaap' in e.dataset){const k=+e.style.getPropertyValue('--n')||1;return{j:j+klem(Math.floor((x-q.left)/q.width*k),0,k-1),s:'slapen'}}
  if(!e.dataset.dag3)return{j};const v=+e.dataset.van,m=Math.round((v+klem((y-q.top)/q.height,0,1)*(e.dataset.tot-v))/15)*15,u=Math.min(m,1425);return{j,t:String(Math.floor(u/60)).padStart(2,'0')+':'+String(u%60).padStart(2,'0')}}
function begin(){const p=plek(s.id),h=document.createElement('div');if(!p){s=null;return}h.innerHTML=kaartje(p);const g=h.firstChild;g.classList.add('geest');document.body.append(g);laadFotos(g);s.g=g;s.o=s.b.classList.contains('pp')?[125,30]:[Math.min(s.x-s.b.getBoundingClientRect().left,230),30];s.dy=zicht=='boek'&&s.b.closest('.dkol')?s.y-s.b.getBoundingClientRect().top:0;s.b.style.opacity=.35;open=null;$('.pk4',box)?.remove();if(s.touch&&navigator.vibrate)try{navigator.vibrate(12)}catch{}}
$('#app').addEventListener('pointerdown',e=>{const b=e.target.closest(zicht=='boek'?'.bk[data-id],.bk[data-slaap]':'.pc,.pp');if(!b||e.button||s||(zicht!='plan'&&zicht!='boek')||kiesPlek)return;const id=b.dataset.id||b.dataset.slaap;if(!id||zicht=='boek'&&e.pointerType!='mouse'&&!(J&&J.naastHelft&&J.naastHelft()))return;s={b,id,x:e.clientX,y:e.clientY,pid:e.pointerId,touch:e.pointerType!='mouse',lang:!!b.closest('.dagen3,.db')};if(s.touch&&s.lang)s.t=setTimeout(()=>{if(s&&!s.g){begin();s&&zicht!='boek'&&beweeg(s.x,s.y)}},300)});
function beweeg(x,y){s.g.style.transform=`translate(${x-s.o[0]}px,${y-s.o[1]}px) rotate(1deg)`;const dl=$('.dagen3',pan),o=document.elementFromPoint(x,y),z=o?.closest('.d3'),p=plek(s.id),w=(s.gast||p&&p.d>=0)&&(o?.closest('.wensen')||(!s.gast&&o?.closest('.kv')?$('.wensen',pan):null));$$('.op',pan).forEach(q=>q.classList.remove('op'));$('.streep',pan)?.remove();s.z=z;s.w=w;s.p=null;if(w)w.classList.add('op');
  if(z){z.classList.add('op');const L=$$('.pc',z);let i=L.findIndex(c=>{const r=c.getBoundingClientRect();return y<r.top+r.height/2});if(i<0)i=L.length;s.p=i;if(L.length){const t=document.createElement('div');t.className='streep';L[i]?L[i].before(t):L[L.length-1].after(t)}}
  s.x=x;s.y=y;const r=dl.getBoundingClientRect(),k=Math.min(44,r.height*.18),nr=x>r.left&&x<r.right?(y<r.top+k&&y>r.top-60?-6:y>r.bottom-k&&y<r.bottom+10?6:0):0;
  /* pas rollen als je even aan de rand blijft, niet als je er voorbij sleept */
  if(nr!=s.rol){s.rol=nr;s.wacht=performance.now()+260}if(s.rol&&!s.r)s.r=setInterval(()=>{if(!s||!s.rol||performance.now()<s.wacht)return;const v=dl.scrollTop;dl.scrollTop+=s.rol;if(dl.scrollTop!=v)beweeg(s.x,s.y)},16)}
addEventListener('pointermove',e=>{if(!s||s.gast||e.pointerId!=s.pid)return;if(!s.g){if(Math.hypot(e.clientX-s.x,e.clientY-s.y)<8)return;if(s.touch&&s.lang){clearTimeout(s.t);s=null;return}begin();if(!s)return;if(J&&J.naastHelft&&J.naastHelft())try{R.setPointerCapture(e.pointerId)}catch{}}
  if(buiten('over',e.clientX,e.clientY)){s.g.style.visibility='hidden';s.z=s.w=null;s.rol=0;$('.streep',pan)?.remove();$$('.op',pan).forEach(z=>z.classList.remove('op'));return}
  s.g.style.visibility='';if(zicht=='boek'){s.g.style.transform=`translate(${e.clientX-s.o[0]}px,${e.clientY-s.o[1]}px) rotate(1deg)`;s.doel=boekDoel(e.clientX,e.clientY-(s.dy||0))}else  beweeg(e.clientX,e.clientY)});
addEventListener('touchmove',e=>{if(s&&s.g)e.preventDefault()},{passive:false});addEventListener('contextmenu',e=>{if(s||e.target.closest('.pc,.pp'))e.preventDefault()});
function los(ok){if(!s)return;const q=s;s=null;clearTimeout(q.t);clearInterval(q.r);if(!q.g)return;sleepte=performance.now();q.g.remove();q.b.style.opacity='';$('.streep',pan)?.remove();$$('.op',pan).forEach(z=>z.classList.remove('op'));if(zicht=='boek'){$$('.op',db).forEach(z=>z.classList.remove('op'));const p=plek(q.id),w=q.doel;if(ok&&w&&p&&(w.j!=p.d||w.t&&w.t!=p.t&&p.s!='slapen')){if(w.t&&p.s!='slapen'){stap();p.t=w.t;zet(p.id,w.j);OUD.pop();zetUur(nu,p);bewaar();teken()}else zet(p.id,w.j)}}else if(ok&&q.z)zet(q.id,+q.z.dataset.j,q.p);else if(ok&&q.w)zet(q.id,-1);if(uitstel)nest()}
addEventListener('resize',()=>{if(nu&&zicht=='boek'&&!$('.dek'))boekStil()});
addEventListener('pointerup',e=>{if(s&&!s.gast&&e.pointerId==s.pid)los(!buiten('los',e.clientX,e.clientY))});addEventListener('pointercancel',e=>{if(s&&!s.gast&&e.pointerId==s.pid){buiten('uit',0,0);los(false)}});
$('#app').addEventListener('click',e=>{if(performance.now()-sleepte<80||kiesPlek)return;const t=e.target,b=t.closest('.pp'),c=t.closest('.pc'),n=t.closest('[data-nacht]'),d=t.closest('[data-dag]'),v=t.closest('[data-voeg]');if(b){open=open==b.dataset.id?null:b.dataset.id;kaartpop();G.schets()}else if(n)nacht(+n.dataset.j,+n.dataset.nacht);else if(d)toonDag(+d.dataset.dag);else if(v)zoeken(+v.dataset.voeg);else if(c)bewerk(c.dataset.id);else if(t.closest('[data-open3]'))bewerk(t.closest('[data-open3]').dataset.open3)});

/* ---------- kaartjes: terugkijken ---------- */
function tekenKaartjes(){
  const r=nu,L=gepland(r),S=route(L),kmVan=p=>S.find(s=>s.p==p)?.km||0,t=vandaag();
  const bladen=p=>{const van=plus(r.start,p.d),i=L.indexOf(p),laatste=!L[i+1]||L[i+1].d>p.d,tot=laatste?plus(r.start,(L[i+1]?L[i+1].d:N(r))-1):van;if(!J||van>t||!laatste)return'';return J.bladen(van,tot).map(b=>`<button class="blad" data-blad="${esc(b.k)}">${IC.boek}${esc(b.t)}</button>`).join('')};
  pan.innerHTML=`<div class="blz">${kop()}<div class="rol stops">${L.map((p,i)=>`<article class="sk3" data-i="${i}">${p.img.length?`<button class="fb" aria-label="Foto's van ${esc(p.n)} bekijken">${foto(p.img[0],p.n)}${p.img.length>1?`<span class="meer1 n">${p.img.length} foto's</span>`:''}</button>`:''}<div class="kr"><button class="kb"><span class="nr">${i+1}</span><span><b>${esc(p.n)}</b><small class="n">dag ${p.d+1}, ${kort(plus(r.start,p.d))}${inUit(p)?', '+inUit(p):''}${r.lijn&&kmVan(p)?`, ${getal(kmVan(p))} km`:p.v?`, ${LOS[p.v][1]}`:''}</small>${p.a?`<small>${esc(p.a)}</small>`:''}</span></button><button class="knop rond" data-pen aria-label="${esc(p.n)} aanpassen">${IC.pen}</button></div>${p.tx||p.u?`<p>${esc(p.tx||p.u)}</p>`:''}<div class="bl">${p.tx||p.img.length?'':`<button class="blad" data-pen>${IC.foto}Foto's of tekst toevoegen</button>`}${bladen(p)}</div></article>`).join('')||`<p class="leegte">Nog geen plaatsen op een dag. Voeg een plaats toe, of sleep je wensen naar een dag bij Dagen.</p>`}<button class="knop" id="bij" style="width:100%">${IC.plus}Plaats toevoegen</button><div class="lucht"></div></div></div>`;
  kopDoen(pan);laadFotos(pan);const rol=$('.stops',pan);
  $('#bij').onclick=()=>zoeken(L.length?L[L.length-1].d:0,1);
  $$('.sk3',rol).forEach((a,i)=>{$('.kb',a).onclick=()=>naarStop(i);$$('[data-pen]',a).forEach(b=>b.onclick=()=>bewerk(L[i].id));const f=$('.fb',a);if(f)f.onclick=()=>kijk(L[i].img.map(id=>({id,t:L[i].n})))});
  $$('[data-blad]',rol).forEach(b=>b.onclick=()=>J.blad(b.dataset.blad));
  G.leeg();G.na=null;$('.pk4',box)?.remove();L.forEach((p,i)=>{if(!p.xy)return;const m=G.zet(p.xy,`<button class="stop" aria-label="${esc(p.n)}" aria-pressed="${i==actief}"><b>${i+1}</b></button><span class="naam">${esc(p.n)}</span>`,{i,vv:50-i,voor:i==actief?99:50-i,punt:14});$('button',m.el).onclick=()=>naarStop(i)});
  G.routes=()=>!r.lijn?[]:[{stops:S,k:K.vlak,w:5}];if(actief>=0)$$('.sk3',rol)[actief]?.classList.add('aan');
  rol.addEventListener('scroll',()=>{if(performance.now()<vanZelf||zicht!='kaart')return;let i=-1;if(rol.scrollTop>24){const y=rol.scrollTop+rol.clientHeight*.3;$$('.sk3',rol).forEach((a,k)=>{if(a.offsetTop-rol.offsetTop<=y)i=k})}kies(i)},{passive:true});
}
function kies(i,ms=800){if(i==actief||!nu)return;actief=i;const L=gepland(nu),p=L[i];$$('.sk3',pan).forEach((a,k)=>a.classList.toggle('aan',k==i));for(const m of G.M){const on=m.i==i;$('button',m.el).setAttribute('aria-pressed',on);m.voor=on?99:m.vv;m.el.style.zIndex=on?3:''}if(i<0||!p)return heel(ms);if(!p.xy)return G.vraag();const b=vak(nu);G.vlieg({lon:p.xy[0],lat:p.xy[1],R:Math.min(past(b).R*(nu.lijn?1.9:2.6),nu.lijn?16000:26000)},ms)}
function naarStop(i){const rol=$('.stops',pan),a=rol&&$(`.sk3[data-i="${i}"]`,rol);if(!a)return;vanZelf=performance.now()+700;rol.scrollTo({top:a.offsetTop-rol.offsetTop-10,behavior:stil?'auto':'smooth'});kies(i,1000)}

/* ---------- draaiboek: bovenaan waar je slaapt, daaronder een tijdlijn per dag ---------- */
/* minuten vanaf middernacht; wat voor 5 uur valt, hoort nog bij de avond ervoor */
const minuten=u=>{const [a,b]=u.split(':'),m=a*60+ +b;return m<300?m+1440:m},DUUR={eten:90,doen:120,slapen:45};
/* de blokjes van een dag: alles met een uur, ook in- en uitchecken */
function blokken(r,j){const B=[];for(const p of opDag(r,j))if(p.t)B.push({p,s:p.s||'',m:minuten(p.t),d:DUUR[p.s]||60,n:p.n,x:(p.s=='slapen'?'in ':'')+uurT(p.t)+(p.ok&&p.s=='eten'?', gereserveerd':'')});for(const p of uitDag(r,j))B.push({p,s:'slapen',m:minuten(p.tu),d:DUUR.slapen,n:p.n,x:'uit '+uurT(p.tu)});return B.sort((a,b)=>a.m-b.m)}
const badge=s=>`<i class="bdg">${IC[s]||IC.pin}</i>`;
function tekenBoek(){
  const r=nu,n=N(r),km=kmDag(r,route(gepland(r))),B=[],A=Array.from({length:n},(_,j)=>blokken(r,j)),al=A.flat();
  const van=Math.floor(Math.min(540,...al.map(b=>b.m))/60),tot=Math.ceil(Math.max(1260,...al.map(b=>b.m+b.d))/60),U=gsm()?44:klem(Math.floor((innerHeight-330)/(tot-van)),40,60),px=m=>(m-van*60)/60*U,KL=46,KB=Math.max(120,(db.clientWidth-(gsm()?66:148))/n-10),nuM=new Date().getHours()*60+new Date().getMinutes();
  for(let j=0;j<n;j++){const D=opDag(r,j),los=D.find(p=>p.v),L=D.filter(p=>!p.t&&p.s!='slapen'),d=kort(plus(r.start,j)),K=A[j];
    if(nieuweNacht(r,j)){const p=slaapt(r,j),k=nachten(r,j);B.push(`<button class="bk n${p&&p.ok?'':' open'}" data-slaap="${p?p.id:''}" data-j="${j}" style="--l:2;--a:${j+2};--n:${k}">${p?`<span>${esc(p.n)}</span><small>${p.s&&inUit(p)?inUit(p)+', ':''}${p.ok?'geregeld':'nog regelen'}</small>${badge('slapen')}`:`<span class="ik">${IC.plus}</span><small>slaapplek kiezen</small>`}</button>`)}
    B.push(`<div class="zu" style="--l:3;--a:${j+2}">${km[j]||los?`<div class="ow n">${los?IC[los.v]:IC[r.met]||IC.auto}<span>${km[j]?`${getal(km[j])} km, ${uren(km[j],r.met)}`:LOS[los.v][0]}</span></div>`:''}${L.map(p=>`<button class="bk" data-id="${p.id}"><span>${esc(p.n)}</span>${p.u||p.ok&&p.s=='eten'?`<small>${esc(p.u||'gereserveerd')}</small>`:''}${badge(p.s)}</button>`).join('')}${L.length?'':`<button class="bij4" data-bij="${j}" aria-label="Iets toevoegen op ${d}" title="Iets toevoegen">${IC.plus}</button>`}</div>`);
    /* een blokje loopt hoogstens tot het volgende; liggen ze te dicht, dan naast elkaar, of onder elkaar als de kolom smal is */
    const G1=[];for(const b of K){b.y=px(b.m);const g=G1[G1.length-1];const v=g&&g[g.length-1];if(v&&b.y<v.y+KL&&KB/(g.length+1)>=115)g.push(b);else{if(v)b.y=Math.max(b.y,Math.max(...g.map(x=>x.y))+KL+3);G1.push([b])}}
    G1.forEach((g,k)=>{const na=G1[k+1]?G1[k+1][0].y-3:px(tot*60);g.forEach((b,q)=>{b.h=klem(Math.min(b.d/60*U,na-b.y),KL,400);b.l=q/g.length;b.w=1/g.length})});
    B.push(`<div class="dkol" data-dag3="${j}" data-van="${van*60}" data-tot="${tot*60}" style="--l:4;--a:${j+2};height:${px(tot*60)}px">${plus(r.start,j)==vandaag()&&nuM>=van*60&&nuM<=tot*60?`<i class="nulijn" style="top:${px(nuM)}px"></i>`:''}${K.map(b=>`<button class="bk n${b.h<62?' kl':''}" data-id="${b.p.id}" aria-label="${esc(b.n)}, ${b.x}" style="top:${b.y}px;height:${b.h}px;left:${b.l*100}%;width:${b.w*100}%"><span>${esc(b.n)}</span><small>${b.x}</small>${badge(b.s)}</button>`).join('')}${K.length||L.length?'':'<span class="vrij4">vrije dag</span>'}</div>`)}
  db.innerHTML=`<div class="kopr"><button class="knop rond" data-terug aria-label="Terug naar de dagen">${IC.terug}</button><div><h1>${esc(r.name)}</h1><small class="n">${fase(r).t}, ${soort(r)}</small></div>${SEG}</div><div class="rs" style="--dn:${n};--uh:${U}px"><span class="hoek4"></span><span class="ln" style="--l:2">Slapen</span><span class="ln zacht" style="--l:3">Zonder uur</span><div class="uren4 n" aria-hidden="true">${Array.from({length:tot-van},(_,i)=>`<span>${(van+i)%24}u</span>`).join('')}</div><div class="goot4"></div>${Array.from({length:n},(_,i)=>{const d=plus(r.start,i);return`${i?`<span class="st9" style="--a:${i+2}"></span>`:''}<button class="dk n${d==vandaag()?' nu':''}" data-naar="${i}" aria-label="${kort(d)}, toon bij Dagen" style="--a:${i+2}"><b>${dat(d).getDate()}</b>${WD[dat(d).getDay()]}</button>`}).join('')}${B.join('')}</div>`;
  kopDoen(db);$('.rs',db).onclick=e=>{if(performance.now()-sleepte<80)return;const k=q=>e.target.closest(q),a=k('[data-slaap]'),b=k('[data-naar]'),c=k('[data-id]'),f=k('[data-bij]'),g=k('.dkol');
    if(a){const p=plek(a.dataset.slaap);if(!p)zoeken(+a.dataset.j,1,'slapen');else if(p.s=='slapen')bewerk(p.id);else slaapKeuze(p,+a.dataset.j)}else if(c)bewerk(c.dataset.id);else if(f)zoeken(+f.dataset.bij,1);
    else if(g){const m=Math.floor((+g.dataset.van+(e.clientY-g.getBoundingClientRect().top)/U*60)/30)*30%1440,maal=m>=690&&m<840||m>=1080&&m<1290;zoeken(+g.dataset.dag3,1,maal?'eten':'doen',String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'))}
    else if(b){naar('plan');toonDag(+b.dataset.naar);const q=$(`.d3[data-j="${b.dataset.naar}"]`,pan),dl=$('.dagen3',pan);if(q)dl.scrollTop=q.offsetTop-dl.offsetTop}};
}
/* slapen in een gewone plaats: zet er een hotel of camping bij, of zeg dat het geregeld is */
function slaapKeuze(p,j){const n=nachten(nu,j),van=plus(nu.start,j);
  venster(`<div class="venster" aria-label="Slapen in ${esc(p.n)}"><h2>Slapen in ${esc(p.n)}</h2><p class="uit n">${kort(van)} tot ${kort(plus(van,n))}, ${n} ${n==1?'nacht':'nachten'}</p><div class="uitk"><button id="sh"><span class="pic">${IC.slapen}</span><span><b>Slaapplek toevoegen</b><small>Hotel, camping of een adres</small></span></button><button id="sg" role="checkbox" aria-checked="${!!p.ok}"><i class="vinkje">${ic('<path d="M5 13l5 5L19 7"/>')}</i><span><b>Slapen is geregeld</b></span></button></div><div class="vk"><button class="knop hoofd" data-dicht>Klaar</button></div></div>`,(d,weg)=>{
    $('#sh',d).onclick=()=>{weg();zoeken(j,1,'slapen')};$('#sg',d).onclick=e=>{stap();p.ok=!p.ok;e.currentTarget.setAttribute('aria-checked',p.ok);bewaar();boekStil()}});
}
const boekStil=()=>{if(zicht!='boek')return;const x=db.scrollLeft,y=db.scrollTop;tekenBoek();db.scrollTo(x,y)};

/* ---------- een reis maken of aanpassen ---------- */
function instellen(r0){
  const nieuw=!r0,r=r0||{id:'r'+nid(),name:'',start:plus(vandaag(),30),end:plus(vandaag(),36),met:'auto',lijn:true,pl:[],created:new Date().toISOString()};let a=r.start,b=r.end,met=r.met||'auto',lijn=!!r.lijn;
  venster(`<div class="venster" aria-label="${nieuw?'Nieuwe reis':'Instellingen van de reis'}"><h2>${nieuw?'Nieuwe reis':'Deze reis'}</h2><input class="veld groot1" id="rn" placeholder="Waar ga je naartoe?" aria-label="Naam van de reis" maxlength="60" value="${esc(r.name)}"><h3>Wanneer</h3><div id="per"></div><h3>Hoe reis je</h3><div class="chips" id="met">${Object.entries(MET).map(([k,v])=>`<button class="knop" data-k="${k}">${IC[k]}${v[0]}</button>`).join('')}</div><h3>Op de kaart</h3><div class="chips" id="lijn"><button class="knop" data-k="1">Route met een lijn</button><button class="knop" data-k="">Losse pins</button></div>${nieuw?'':`<h3>Meer</h3><div class="chips">${r.pj&&J?'<button class="knop" id="pjt">Taken en notities</button><button class="knop" id="pjz">Terug naar Projecten</button>':''}<button class="knop wis" id="wis">Reis verwijderen</button></div>`}<div class="vk"><button class="knop stil" data-dicht>Annuleren</button><button class="knop hoofd" id="ok">${nieuw?'Reis maken':'Bewaren'}</button></div></div>`,(d,weg)=>{
    periode($('#per',d),a,b,(x,y)=>{a=x;b=y});const druk=()=>{$$('#met button',d).forEach(k=>k.setAttribute('aria-pressed',k.dataset.k==met));$$('#lijn button',d).forEach(k=>k.setAttribute('aria-pressed',!!k.dataset.k==lijn))};druk();
    $('#met',d).onclick=e=>{const k=e.target.closest('button');if(k){met=k.dataset.k;druk()}};$('#lijn',d).onclick=e=>{const k=e.target.closest('button');if(k){lijn=!!k.dataset.k;druk()}};
    const klaar=()=>{const n=$('#rn',d).value.trim();if(!n){$('#rn',d).focus();meld('Geef je reis een naam');return}Object.assign(r,{name:n,start:a,end:b,met,lijn});for(const p of r.pl)if(p.d>=N(r))p.d=N(r)-1;OUD=[];if(aan>=N(r))aan=-1;bewaar(r);if(r.pj&&J)J.neem(r.pj,r.id,{name:n,start:a,end:b});weg();if(nieuw)ga(r.id);else teken()};
    $('#ok',d).onclick=klaar;$('#rn',d).onkeydown=e=>{if(e.key=='Enter')klaar()};if(nieuw&&!gsm())$('#rn',d).focus();
    if($('#pjt',d))$('#pjt',d).onclick=()=>{weg();J.project(r.pj)};
    const eraf=(t)=>{const oud=kopie(r);T=T.filter(x=>x!=r);J&&J.wis(r.id);if(r.pj&&J)J.neem(r.pj,'');weg();overzicht();meld(t,'Ongedaan maken',()=>{const x=klaarmaken(oud);T.push(x);bewaar(x);if(x.pj&&J)J.neem(x.pj,x.id);if(zicht=='over')teken()})};
    if($('#pjz',d))$('#pjz',d).onclick=()=>eraf(`${r.name} staat terug bij Projecten`);if($('#wis',d))$('#wis',d).onclick=()=>eraf(`${r.name} is verwijderd`);
  });
}

/* ---------- een plaats aanpassen ---------- */
function bewerk(id,vers){
  const p=plek(id);if(!p)return;open=null;$('.pk4',box)?.remove();const voor=JSON.stringify({pl:nu.pl,start:nu.start,end:nu.end}),r=nu;let bezig=0,naKlaar=null;
  const dagen1=()=>`<button class="knop" data-d="-1">Wens</button>${Array.from({length:N(r)},(_,j)=>`<button class="knop n" data-d="${j}">${kort(plus(r.start,j)).split(' ').slice(0,2).join(' ')}</button>`).join('')}`;
  const af=()=>{p.n=p.n.trim()||'Zonder naam';p.tx=(p.tx||'').trim();p.u=(p.u||'').trim();zetNachten(r,p);zetUur(r,p);if(JSON.stringify({pl:r.pl,start:r.start,end:r.end})!=voor){if(!vers)OUD.push(voor);bewaar(r)}if(nu==r)teken();if(naKlaar)naKlaar()};
  venster(`<div class="venster" aria-label="${esc(p.n||'Nieuwe plaats')}"><input class="veld groot1" id="pn" aria-label="Naam van de plaats" placeholder="Hoe heet deze plek?" maxlength="80" value="${esc(p.n)}"><h3>Adres</h3><div class="adr"><input class="veld" id="pa" type="search" enterkeyhint="search" autocomplete="off" placeholder="Straat, nummer en stad" aria-label="Adres" maxlength="200" value="${esc(p.a||'')}"><button class="knop rond" id="pz" aria-label="Zoek dit adres en zet de pin" title="Zoek dit adres en zet de pin">${IC.zoek}</button></div><p class="uit adrm" role="status" hidden></p><div class="uitk" id="pl"></div><h3>Soort</h3><div class="chips" id="ps">${soortKnoppen()}</div><h3>Dag</h3><div class="chips een" id="pd">${dagen1()}</div><div class="tw"><div><h3 id="pqt">Uur</h3><input class="veld n" id="pq" autocomplete="off" placeholder="Bv. 19u30" aria-labelledby="pqt" maxlength="6" value="${p.t?uurT(p.t):''}"></div><div id="puw"><h3 id="puqt">Uitchecken</h3><input class="veld n" id="puq" autocomplete="off" placeholder="11u00" aria-labelledby="puqt" maxlength="6" value="${p.tu?uurT(p.tu):''}"></div><div id="pnn"><h3>Nachten</h3><div class="tel"><button data-nn="-1" aria-label="Nacht minder">${IC.min}</button><output class="n"></output><button data-nn="1" aria-label="Nacht meer">${IC.plus}</button></div></div></div><div class="uitk" id="pok"><button role="checkbox"><i class="vinkje">${ic('<path d="M5 13l5 5L19 7"/>')}</i><span><b></b></span></button></div><h3>Je verhaal</h3><textarea class="veld" id="pt" rows="3" placeholder="Wat wil je onthouden?" aria-label="Je verhaal">${esc(p.tx)}</textarea><h3>Foto's</h3><div class="fotos"></div><input type="file" id="pf" accept="image/*" multiple hidden><h3>Korte notitie</h3><input class="veld" id="pu" placeholder="Bv. camper ophalen om 14u" aria-label="Korte notitie" maxlength="120" value="${esc(p.u)}"><h3 class="hk">Hoe kom je hier</h3><div class="chips hk" id="pv"><button class="knop" data-v="">${IC[r.met]||IC.auto}${(MET[r.met]||MET.auto)[0]}</button><button class="knop" data-v="boot">${IC.boot}Boot</button><button class="knop" data-v="vlucht">${IC.vlucht}Vliegtuig</button></div><h3>Meer</h3><div class="chips"><button class="knop" id="pk">${IC.pin}${p.xy?'Verplaats op de kaart':'Zet op de kaart'}</button><button class="knop wis" id="pw">Verwijderen</button></div><div class="vk"><button class="knop hoofd" data-dicht>Klaar</button></div></div>`,(d,weg)=>{
    const V=(q,k)=>{const e=$(q,d);e.oninput=()=>{p[k]=e.value;if(e.tagName=='TEXTAREA')groei(e)};return e},groei=e=>{e.style.height='auto';e.style.height=Math.min(340,e.scrollHeight+2)+'px'};
    const pn=V('#pn','n');V('#pu','u');groei(V('#pt','tx'));if(vers&&(!p.n||p.a)){pn.focus();pn.select()}
    let gez=p.a||'',zn=0;const pa=$('#pa',d),pl=$('#pl',d),am=$('.adrm',d),zeg=x=>{am.textContent=x;am.hidden=!x},los=()=>{$('#pz',d).disabled=!pa.value.trim()||pa.value.trim()==gez&&!!p.xy};los();
    const zetPin=(o,t)=>{p.xy=o.xy.map(x=>Math.round(x*1e5)/1e5);gez=t;pl.innerHTML='';zeg(o.straat?'Het huisnummer is niet gekend, de pin staat in de straat':'De pin staat op dit adres');los();$('#pk',d).lastChild.textContent='Verplaats op de kaart';G.vlieg({lon:p.xy[0],lat:p.xy[1],R:klem(G.v.R,3500,14000)},900)};
    const zoekPin=async()=>{const t=pa.value.trim();if(!t||$('#pz',d).disabled)return;const mijn=++zn;$('#pz',d).disabled=true;pl.innerHTML='';zeg('Even zoeken');let A;try{A=await adres(t)}catch{if(mijn==zn&&d.isConnected){zeg('Zoeken lukt nu niet. Probeer het straks opnieuw.');los()}return}
      if(mijn!=zn||!d.isConnected)return;if(!A.length){zeg('Niet gevonden, probeer straat, nummer en stad');return los()}if(A.length==1)return zetPin(A[0],t);zeg('Welk adres is het?');los();pl.innerHTML=A.map(adresRij).join('');pl.onclick=e=>{const b=e.target.closest('[data-x]');if(b)zetPin(A[+b.dataset.x],t)}};
    pa.oninput=()=>{const v=pa.value.trim();if(v)p.a=v;else delete p.a;zn++;zeg('');pl.innerHTML='';los()};pa.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();zoekPin()}};$('#pz',d).onclick=zoekPin;
    const druk=()=>{$$('#pd button',d).forEach(b=>b.setAttribute('aria-pressed',+b.dataset.d==p.d));$$('#pv button',d).forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==(p.v||'')));
      $$('#ps button',d).forEach(b=>b.setAttribute('aria-pressed',b.dataset.s==(p.s||'')));$$('.hk',d).forEach(e=>e.hidden=p.s=='eten');$('#pqt',d).textContent=p.s=='slapen'?'Inchecken':'Uur';const sl=p.s=='slapen';$('#pq',d).placeholder=sl?'15u00':'Bv. 19u30';$('#puw',d).hidden=!sl;const mx=Math.max(1,N(r)-1-Math.max(0,p.d));$('#pnn',d).hidden=!sl||p.d<0;const nn=Math.min(p.nn||1,mx);$('#pnn output',d).textContent=nn;$('[data-nn="-1"]',d).disabled=nn<2;$('[data-nn="1"]',d).disabled=nn>=mx;
      $('#pok',d).hidden=!sl&&p.s!='eten';$('#pok b',d).textContent=sl?'Geregeld':'Gereserveerd';$('#pok button',d).setAttribute('aria-checked',!!p.ok)};zetNachten(r,p);druk();
    $('#ps',d).onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.s)p.s=b.dataset.s;else delete p.s;if(p.s!='slapen'){delete p.nn;delete p.tu;$('#puq',d).value=''}if(p.s=='eten')delete p.v;zetNachten(r,p);druk()};
    $('#pnn',d).onclick=e=>{const b=e.target.closest('button');if(!b)return;const mx=N(r)-1-p.d;p.nn=klem(Math.min(p.nn||1,mx)+ +b.dataset.nn,1,Math.max(1,mx));druk()};
    $('#pok button',d).onclick=()=>{if(p.ok)delete p.ok;else p.ok=true;druk()};
    for(const [q,k] of [['#pq','t'],['#puq','tu']]){const e=$(q,d);e.oninput=()=>{const u=leesUur(e.value);if(u)p[k]=u;else if(!e.value.trim())delete p[k]};e.onblur=()=>{e.value=p[k]?uurT(p[k]):''}}
    const gek=$('#pd [aria-pressed=true]',d);if(gek)$('#pd',d).scrollLeft=gek.offsetLeft-$('#pd',d).offsetLeft-120;
    $('#pd',d).onclick=e=>{const b=e.target.closest('button');if(!b||+b.dataset.d==p.d)return;p.d=+b.dataset.d;r.pl=r.pl.filter(x=>x!=p).concat(p);druk();fotos()};$('#pv',d).onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.v)p.v=b.dataset.v;else delete p.v;druk()};
    const fotos=()=>{const F=$('.fotos',d),bij=J&&p.d>=0?J.dagfotos(plus(r.start,p.d)).filter(i=>!p.img.includes(i)):[];F.innerHTML=p.img.map((i,k)=>`<div><button style="display:block;width:100%;height:100%" data-kijk="${k}" aria-label="Foto ${k+1} bekijken">${foto(i,p.n)}</button><button class="x" data-weg="${k}" aria-label="Foto ${k+1} weghalen">${IC.kruis}</button></div>`).join('')+`<button class="bij" id="pb" ${bezig?'disabled':''}>${IC.foto}${bezig?'Bezig':'Toevoegen'}</button>`+bij.map(i=>`<button data-neem="${esc(i)}" aria-label="Foto uit je fieldnotes toevoegen">${foto(i)}</button>`).join('');$$('[data-neem] .foto',F).forEach(x=>x.classList.add('vast1'));
      let u=$('.fnf',d);if(bij.length&&!u){u=document.createElement('p');u.className='uit fnf';F.after(u)}if(u)u.textContent=bij.length?"De lichte foto's komen uit je fieldnotes van die dag. Tik om ze toe te voegen.":'';laadFotos(F)};fotos();
    $('.fotos',d).onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='pb')$('#pf',d).click();else if(b.dataset.neem){p.img.push(b.dataset.neem);fotos()}else if(b.dataset.weg){p.img.splice(+b.dataset.weg,1);fotos()}else kijk(p.img.map(id=>({id,t:p.n})),+b.dataset.kijk)};
    $('#pf',d).onchange=async e=>{const L=[...e.target.files];e.target.value='';if(!J)return;bezig=1;fotos();let fout=0;for(const f of L){try{p.img.push(await J.fotoBestand(f));if(!d.isConnected)bewaar(r);else fotos()}catch{fout++}}bezig=0;if(d.isConnected)fotos();else if(nu==r)teken();if(fout)meld(fout==1?'Een foto lukte niet':`${fout} foto's lukten niet`)};
    $('#pk',d).onclick=()=>{naKlaar=()=>{if(zicht=='boek')naar('plan');kiesOpKaart(xy=>{const q=plek(id);if(q){stap();q.xy=xy;bewaar();teken()}bewerk(id)},p.xy)};weg()};
    $('#pw',d).onclick=()=>{r.pl=r.pl.filter(x=>x!=p);weg();meld(`${p.n} is weg`,'Ongedaan maken',()=>{if(nu==r&&!r.pl.includes(p)){r.pl.push(p);bewaar(r);teken()}})};
  },af);
}
function voegToe(o,dag,meteen){const p={id:'p'+nid(),n:o.n||'',d:dag==null?-1:dag,u:o.u||'',tx:'',img:[]};if(o.a)p.a=o.a;if(o.s)p.s=o.s;if(o.t)p.t=o.t;zetNachten(nu,p);if(o.xy)p.xy=o.xy.map(x=>Math.round(x*1e5)/1e5);stap();nu.pl.push(p);bewaar();teken();const b=vak(nu);if(p.xy){if(p.d>=0&&b)G.vlieg(past(b),900);else G.vlieg({lon:p.xy[0],lat:p.xy[1],R:klem(G.v.R,3500,14000)},900)}if(meteen||!p.n||p.a||p.s)bewerk(p.id,1);else if(p.xy&&p.d<0){open=p.id;kaartpop();G.vraag()}return p}

/* ---------- op de kaart aanwijzen ---------- */
function kiesOpKaart(fn,xy){kiesPlek=fn;open=null;$('.pk4',box)?.remove();box.classList.add('kies');const b=document.createElement('div');b.className='kiesbalk';b.innerHTML='<span>Tik op de juiste plek</span><button class="knop">Annuleren</button>';$('button',b).onclick=stopKies;$('#app').append(b);if(xy)G.vlieg({lon:xy[0],lat:xy[1],R:Math.max(G.v.R,9000)},800);nest()}
function stopKies(){kiesPlek=null;box.classList.remove('kies');$('.kiesbalk')?.remove();nest()}
G.tik=(xy,raak)=>{if(kiesPlek){if(!xy)return;const f=kiesPlek;stopKies();f(xy.map(x=>Math.round(x*1e4)/1e4));return}if(!raak&&open){open=null;kaartpop()}};

/* ---------- een plaats zoeken ---------- */
/* namen en coördinaten van GeoNames (CC BY 4.0), alle steden en dorpen vanaf 2000 inwoners. Staat in de app zelf: zoeken gebeurt op je toestel */
let PLN=null;const plaatsen=()=>PLN||(PLN=fetch('plaatsen.txt?v=1').then(r=>{if(!r.ok)throw new Error(r.status);return r.text()}).then(t=>{const L=[];let c='';for(const l of t.split('\n')){if(l[0]=='#'){c=l.slice(1);continue}const a=l.split('|');if(a.length<4)continue;L.push({n:a[0],k:norm(a[0]),c,xy:[parseInt(a[1],36)/1000-180,parseInt(a[2],36)/1000-90],g:parseInt(a[3],36)})}return L}).catch(e=>{PLN=null;throw e}));
const NL={parijs:'Paris',londen:'London',lissabon:'Lisbon',rome:'Rome',wenen:'Vienna',praag:'Prague',keulen:'Koeln',berlijn:'Berlin',milaan:'Milan',venetie:'Venice',napels:'Napoli',florence:'Florence',turijn:'Turin',genua:'Genoa',athene:'Athens',kopenhagen:'Copenhagen',warschau:'Warsaw',boedapest:'Budapest',boekarest:'Bucharest',belgrado:'Belgrade',moskou:'Moscow',kiev:'Kyiv',brussel:'Brussels',luik:'Liege',namen:'Namur',rijsel:'Lille',duinkerke:'Dunkerque',straatsburg:'Strasbourg',marseille:'Marseille',nice:'Nice',geneve:'Geneve',bazel:'Basel',munchen:'Munich',hamburg:'Hamburg',neurenberg:'Nuernberg',aken:'Aachen',sevilla:'Sevilla',edinburgh:'Edinburgh',tokio:'Tokyo',peking:'Beijing',caïro:'Cairo',cairo:'Cairo',tunis:'Tunis',marrakesh:'Marrakesh',istanboel:'Istanbul',jeruzalem:'Jerusalem',kaapstad:'Cape Town','mexico stad':'Mexico City','new york':'New York City',luxemburg:'Luxembourg',bergen:'Bergen',gotenburg:'Goeteborg',krakau:'Krakow',triest:'Trieste',dubrovnik:'Dubrovnik',algiers:'Algiers',singapore:'Singapore'};
let landNaam=c=>c;try{const D=new Intl.DisplayNames(['nl'],{type:'region'});landNaam=c=>D.of(c)||c}catch{}
function zoekIn(L,q,mid){q=norm(q);if(q.length<2)return[];const alias=NL[q]&&norm(NL[q]),uit=[];for(const p of L){let w=0;if(p.k==q||p.k==alias)w=40;else if(p.k.startsWith(q))w=20;else if(p.k.includes(' '+q))w=8;else continue;w+=p.g*1.4;if(mid)w+=Math.max(0,14-kmT(mid,p.xy)/60);uit.push([w,p])}return uit.sort((a,b)=>b[0]-a[0]).slice(0,8).map(x=>x[1])}
/* coördinaten of een (lange) link van Google Maps */
function uitTekst(t){const g=(a,b)=>{a=+a;b=+b;return Math.abs(a)<=90&&Math.abs(b)<=180?[b,a]:null};let naam='';const n=t.match(/\/place\/([^/@?]+)/);if(n)try{naam=decodeURIComponent(n[1].replace(/\+/g,' '))}catch{}
  const G1='(-?\\d{1,3}\\.\\d+)',m=t.match(new RegExp('!3d'+G1+'!4d'+G1))||t.match(new RegExp('[?&](?:q|query|ll|destination|center)=(?:loc:)?'+G1+'(?:,|%2C)\\s*'+G1,'i'))||t.match(new RegExp('@'+G1+','+G1))||t.match(/^\s*\(?(-?\d{1,3}(?:\.\d+)?)[\s,;]+(-?\d{1,3}(?:\.\d+)?)\)?\s*$/);if(!m)return null;const xy=g(m[1],m[2]);return xy&&{xy,n:/^-?[\d.,\s°'"NSEW]+$/.test(naam)?'':naam}}
const nabij=async xy=>{try{const L=await plaatsen();let b=null,d=60;for(const p of L){if(Math.abs(p.xy[1]-xy[1])>.6)continue;const k=kmT(p.xy,xy);if(k<d){d=k;b=p}}return b?(d<2?b.n:'Bij '+b.n):''}catch{return''}};
/* een adres opzoeken bij OpenStreetMap, enkel als Kwinten op zoeken tikt (nooit tijdens het typen: dat mag niet van hen). Alleen de getypte tekst gaat mee, niets over de reis */
const ADR=new Map();let adrT=0;
async function vraagAdres(t){const w=adrT+1100-Date.now();adrT=Date.now()+Math.max(0,w);if(w>0)await new Promise(o=>setTimeout(o,w));
  const r=await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&accept-language=nl&q='+encodeURIComponent(t),{referrerPolicy:'origin',credentials:'omit',signal:AbortSignal.timeout(12000)});if(!r.ok)throw new Error(r.status);return r.json()}
/* n = naam, a = adres. Kent OpenStreetMap het huisnummer niet, dan zoeken we één keer de straat (straat: 1) */
async function adres(t){const k=norm(t);if(ADR.has(k))return ADR.get(k);const D=t.split(','),eerste=D[0].trim(),nr=/\d/.test(eerste)&&/\p{L}{3}/u.test(eerste);let R=await vraagAdres(t),straat=0;
  if(!R.length&&nr&&D.length>1){const s=eerste.replace(/\s+\d+\s*[a-z]?(\s*(bus|bte|box)\s*\w+)?$/i,'');if(s!=eerste){R=await vraagAdres([s,...D.slice(1)].join(','));straat=1}}
  const ZIEN=new Set(),uit=[];for(const p of R){const xy=[+p.lon,+p.lat],s=String(p.display_name||'');if(!isFinite(xy[0])||!isFinite(xy[1])||ZIEN.has(s))continue;ZIEN.add(s);const zaak=p.name&&!/^(highway|place|boundary|building)$/.test(p.category||'highway');uit.push({n:(nr&&!zaak?eerste:p.name||eerste).slice(0,80),a:(nr?t:s).slice(0,200),s,xy,straat})}
  ADR.set(k,uit);return uit}
const adresRij=(p,i)=>`<button data-x="${i}"><span class="pic" style="flex:none;width:40px;height:40px">${IC.pin}</span><span><b>${esc(p.n)}</b><small>${esc(p.s)}</small></span></button>`,straatMeld=o=>{if(o.straat)meld('Het huisnummer is niet gekend, de pin staat in de straat')};
const SOORT={'':['Plaats','Plaats toevoegen','Stad, adres of Google Maps-link'],slapen:['Slapen','Slaapplek toevoegen','Naam en stad, of het adres'],eten:['Eten','Restaurant toevoegen','Naam en stad, of het adres'],doen:['Doen','Iets om te doen toevoegen','Naam en stad, of het adres']};
const soortKnoppen=()=>Object.entries(SOORT).map(([k,v])=>`<button class="knop" data-s="${k}">${IC[k]||IC.pin}${v[0]}</button>`).join('');
const uurT=t=>{const [u,m]=t.split(':');return +u+'u'+m},leesUur=x=>{const m=x.trim().toLowerCase().match(/^(\d{1,2})\s*(?:[:u.h]\s*(\d{2})?)?$|^(\d{1,2})(\d{2})$/);if(!m)return'';const u=+(m[1]??m[3]),k=+(m[2]||m[4]||0);return u<24&&k<60?String(u).padStart(2,'0')+':'+String(k).padStart(2,'0'):''};
function zoeken(dag=-1,meteen,srt='',uur=''){
  const r=nu,b=vak(r),mid=b&&midden(b);let L=null,uit=[],nr=0;
  venster(`<div class="venster" aria-label="Plaats toevoegen"><h2></h2><div class="chips" id="zs">${soortKnoppen()}</div><input class="veld" id="zq" type="search" enterkeyhint="search" autocomplete="off" placeholder="Stad, adres of Google Maps-link" aria-label="Zoek een stad of adres, of plak een link van Google Maps"><div class="uitk" id="zu"></div><div class="uitk" id="zo"><button id="zk"><span class="pic" style="flex:none;width:40px;height:40px">${IC.pin}</span><span><b>Aanwijzen op de kaart</b></span></button><button id="zh"><span class="pic" style="flex:none;width:40px;height:40px">${IC.hier}</span><span><b>Waar ik nu ben</b></span></button><button id="zg"><span class="pic" style="flex:none;width:40px;height:40px">${IC.blad}</span><span><b>Uit een bestand van Google</b><small>Je pins uit Google Takeout of Mijn kaarten</small></span></button></div><input type="file" id="zf" accept=".json,.geojson,.kml,.csv,application/json,text/csv" hidden><p class="uit"><small>Steden zoekt de app zelf, met namen van GeoNames. Een adres zoeken we op bij © OpenStreetMap: alleen wat je typt gaat mee.</small></p><div class="vk"><button class="knop stil" data-dicht>Annuleren</button></div></div>`,(d,weg)=>{
    const q=$('#zq',d),U=$('#zu',d),erbij=(o,j=dag,m=meteen)=>voegToe({...o,s:srt,t:uur},j,m),kiesUit=o=>{weg();erbij(o);straatMeld(o)};
    const zetSoort=()=>{const S=SOORT[srt];$('h2',d).textContent=S[1];q.placeholder=S[2];$$('#zs button',d).forEach(b=>b.setAttribute('aria-pressed',b.dataset.s==srt));$('#zg',d).hidden=!!srt};$('#zs',d).onclick=e=>{const b=e.target.closest('button');if(!b)return;srt=b.dataset.s;nr++;zetSoort();toon();if(!gsm())q.focus()};
    const toon=()=>{const t=q.value.trim(),link=uitTekst(t);$('#zo',d).hidden=!!t;uit=[];if(!t){U.innerHTML='';return}
      if(link){U.innerHTML=`<button data-x="0"><span class="pic" style="flex:none;width:40px;height:40px">${IC.pin}</span><span><b>${esc(link.n||'Deze plek')}</b><small class="n">${link.xy[1].toFixed(4)}, ${link.xy[0].toFixed(4)}</small></span></button>`;uit=[link];return}
      if(/^https?:|goo\.gl/i.test(t)){U.innerHTML=`<p class="uit" style="padding:0 12px">In deze korte link staat geen plek. Open ze in je browser en kopieer daar het lange adres, of houd in Google Maps je vinger op de pin en kopieer de coördinaten.</p>`;return}
      uit=L&&!srt?zoekIn(L,t,mid):[];const al=norm(t),eig=uit.map(p=>NL[al]&&norm(NL[al])==p.k?t[0].toUpperCase()+t.slice(1):p.n);uit=uit.map((p,i)=>({n:eig[i],xy:p.xy,c:p.c}));
      U.innerHTML=(L||srt?'':'<p class="uit" style="padding:0 12px">Plaatsen laden</p>')+uit.map((p,i)=>`<button data-x="${i}"><span class="pic" style="flex:none;width:40px;height:40px">${IC.pin}</span><span><b>${esc(p.n)}</b><small>${esc(landNaam(p.c))}</small></span></button>`).join('')+`<button data-adres><span class="pic" style="flex:none;width:40px;height:40px">${IC.zoek}</span><span><b>${esc(t)}</b><small>${srt?'Zoek de plek op de kaart':'Zoek als adres'}</small></span></button>${srt?`<button data-los><span class="pic" style="flex:none;width:40px;height:40px">${IC[srt]}</span><span><b>Toevoegen zonder plek</b><small>Een adres kan later nog</small></span></button>`:''}<button data-zelf><span class="pic" style="flex:none;width:40px;height:40px">${IC.pen}</span><span><b>Zelf aanwijzen op de kaart</b><small>${esc(t)}</small></span></button>`};
    const zoekAdres=async k=>{const t=q.value.trim(),mijn=++nr,kl=$('small',k);if(k.disabled)return;k.disabled=true;kl.textContent='Even zoeken';let A;try{A=await adres(t)}catch{if(mijn==nr&&d.isConnected&&k.isConnected){k.disabled=false;kl.textContent='Zoeken lukt nu niet, tik om opnieuw te proberen'}return}
      if(mijn!=nr||!d.isConnected||q.value.trim()!=t)return;if(A.length==1)return kiesUit(A[0]);if(!A.length){kl.textContent=srt?'Niet gevonden, probeer het adres of zet de stad erbij':'Niet gevonden, probeer straat, nummer en stad';k.disabled=false;return}
      uit=A;U.innerHTML=A.map(adresRij).join('');$('button',U).focus()};
    q.oninput=()=>{nr++;toon()};plaatsen().then(x=>{L=x;if(d.isConnected)toon()},()=>{L=[];if(d.isConnected)toon()});if(!gsm())q.focus();
    U.onclick=e=>{const k=e.target.closest('button');if(!k)return;if(k.dataset.x){const o=uit[+k.dataset.x];kiesUit(o)}else if('adres' in k.dataset)zoekAdres(k);else if('los' in k.dataset)kiesUit({n:q.value.trim().slice(0,80)});else{const n=q.value.trim();weg();if(zicht=='boek')naar('plan');kiesOpKaart(xy=>erbij({n,xy}))}};
    q.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();$('button',U)?.click()}};
    $('#zk',d).onclick=()=>{weg();if(zicht=='boek')naar('plan');kiesOpKaart(async xy=>erbij({n:srt?'':await nabij(xy),xy},dag,1))};zetSoort();
    $('#zh',d).onclick=()=>{if(!navigator.geolocation)return meld('Je toestel geeft geen locatie');const mijn=++nr;$('#zh b',d).textContent='Je locatie zoeken';navigator.geolocation.getCurrentPosition(async p=>{const xy=[p.coords.longitude,p.coords.latitude],n=await nabij(xy);if(mijn!=nr||!d.isConnected)return;weg();const j=tussen(r.start,vandaag());erbij({n:srt?'':n,xy},j>=0&&j<N(r)?j:dag,1)},()=>{if(d.isConnected)$('#zh b',d).textContent='Waar ik nu ben';meld('Je locatie is niet beschikbaar')},{enableHighAccuracy:true,timeout:15000,maximumAge:60000})};
    $('#zg',d).onclick=()=>$('#zf',d).click();$('#zf',d).onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const P=await uitBestand(f);if(!P.length)return meld('In dit bestand staan geen plaatsen');weg();kiesPins(P,mid)}catch(x){meld(x.message=='kmz'?'Kies bij het exporteren voor KML in plaats van KMZ':'Dit bestand kan ik niet lezen')}};
  });
}
/* bestanden van Google: opgeslagen plaatsen (GeoJSON), Mijn kaarten (KML) en lijsten (CSV, zonder coördinaten: dan zoeken we de naam op) */
async function uitBestand(f){
  if(/\.kmz$/i.test(f.name))throw new Error('kmz');const t=(await f.text()).replace(/^\ufeff/,''),uit=[];const goed=(x,y)=>isFinite(x)&&isFinite(y)&&(x||y)&&Math.abs(y)<=90&&Math.abs(x)<=180?[+x,+y]:null;
  if(/^\s*</.test(t)){const D=new DOMParser().parseFromString(t,'text/xml');for(const m of D.getElementsByTagName('Placemark')){const pt=m.getElementsByTagName('Point')[0],c=pt&&pt.getElementsByTagName('coordinates')[0];if(!c)continue;const [x,y]=c.textContent.trim().split(',');const xy=goed(x,y);if(xy)uit.push({n:(m.getElementsByTagName('name')[0]?.textContent||'').trim(),xy})}return uit}
  if(/^\s*[{[]/.test(t)){for(const k of JSON.parse(t).features||[]){const p=k.properties||{},l=p.location||p.Location||{},c=k.geometry&&k.geometry.type=='Point'?k.geometry.coordinates:[],n=l.name||l['Business Name']||p.Title||p.name||l.address||l.Address||'';const xy=goed(c[0],c[1]);if(xy||n)uit.push({n:String(n).trim(),xy,u:String(p.Comment||'').slice(0,120)})}return uit}
  const R1=csv(t),h=R1.findIndex(r=>r.some(c=>/^(title|titel)$/i.test(c.trim())));if(h<0)throw new Error('csv');const K1=R1[h].map(c=>c.trim().toLowerCase()),it=K1.findIndex(c=>/^tit/.test(c)),inn=K1.findIndex(c=>/^(note|notitie)/.test(c)),iu=K1.findIndex(c=>c=='url');let L=[];try{L=await plaatsen()}catch{}const M=new Map();for(const p of L){const o=M.get(p.k);if(!o||p.g>o.g)M.set(p.k,p)}
  for(const r of R1.slice(h+1)){const n=(r[it]||'').trim();if(!n)continue;const k=norm(n),x=uitTekst(r[iu]||''),p=M.get(NL[k]?norm(NL[k]):k);uit.push({n,u:(r[inn]||'').trim().slice(0,120),xy:x?x.xy:p&&p.g>9?p.xy:null})}return uit;
}
function csv(t){const R1=[[]];let c='',q=false;for(let i=0;i<t.length;i++){const k=t[i];if(q){if(k=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=k}else if(k=='"')q=true;else if(k==','){R1[R1.length-1].push(c);c=''}else if(k=='\n'){R1[R1.length-1].push(c.replace(/\r$/,''));c='';R1.push([])}else c+=k}R1[R1.length-1].push(c);return R1}
function kiesPins(P,mid){
  const al=new Set(nu.pl.map(p=>norm(p.n)));P=P.filter(p=>!al.has(norm(p.n))||!p.n);for(const p of P)p.af=p.xy&&mid?kmT(mid,p.xy):p.xy?1e5:2e5;P.sort((a,b)=>a.af-b.af);const G1=new Set();
  venster(`<div class="venster" aria-label="Pins kiezen"><h2>Welke pins horen bij deze reis?</h2><input class="veld" id="kq" type="search" placeholder="Zoek in ${P.length} plaatsen" aria-label="Zoek in je pins"><div class="uitk" id="kl"></div><div class="vk"><button class="knop stil" data-dicht>Annuleren</button><button class="knop hoofd" id="kk" disabled>Bij je wensen zetten</button></div></div>`,(d,weg)=>{
    const teken1=()=>{const q=norm($('#kq',d).value),L=P.map((p,i)=>({p,i})).filter(({p})=>!q||norm(p.n+' '+(p.u||'')).includes(q));$('#kl',d).innerHTML=L.slice(0,80).map(({p,i})=>`<button role="checkbox" aria-checked="${G1.has(i)}" data-i="${i}"><i class="vinkje">${ic('<path d="M5 13l5 5L19 7"/>')}</i><span><b>${esc(p.n||'Zonder naam')}</b><small>${p.xy?(mid&&p.af<2e4?`${getal(p.af)} km van je reis`:''):'zonder plek op de kaart'}</small></span></button>`).join('')+(L.length>80?`<p class="uit" style="padding:0 12px">Nog ${L.length-80} meer. Zoek om ze te vinden.</p>`:'')};
    const knop=()=>{const k=$('#kk',d);k.disabled=!G1.size;k.textContent=G1.size?`${G1.size} bij je wensen zetten`:'Bij je wensen zetten'};
    $('#kq',d).oninput=teken1;$('#kl',d).onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i;G1.has(i)?G1.delete(i):G1.add(i);b.setAttribute('aria-checked',G1.has(i));knop()};
    $('#kk',d).onclick=()=>{stap();for(const i of G1){const p=P[i];nu.pl.push({id:'p'+nid(),n:p.n||'Zonder naam',d:-1,u:p.u||'',tx:'',img:[],...(p.xy?{xy:p.xy.map(x=>Math.round(x*1e5)/1e5)}:{})})}bewaar();weg();if(zicht!='plan')naar('plan');else teken();const L=nu.pl.filter(p=>p.xy),X=L.map(p=>p.xy[0]),Y=L.map(p=>p.xy[1]);if(L.length)G.vlieg(past([Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]),1000)};teken1()});
}

/* ---------- knoppen, toetsen en kleuren ---------- */
$('#naast')?.addEventListener('click',()=>J.naast(window.reisNu()));
$('#wereld').onclick=()=>zicht=='over'?G.vlieg(G.bol(G.v.lon,klem(G.v.lat,-40,45)),900):overzicht();
const zoomStap=f=>G.vlieg({...G.v,R:klem(G.v.R*f,G.Rg()*.8,60000)},320,()=>G.rust());$('#zin').onclick=()=>zoomStap(2);$('#zuit').onclick=()=>zoomStap(.5);
addEventListener('keydown',e=>{const veld=/INPUT|TEXTAREA/.test(e.target.tagName);if(e.key=='Escape'&&!e.defaultPrevented){if(dieper()||open)window.reisTerug();else J&&J.dicht()}if((e.ctrlKey||e.metaKey)&&e.key=='z'&&!veld&&!$('.dek')&&nu){e.preventDefault();terugStap()}});
function thema(){if(!J)return;const o=parent.document.documentElement,c=parent.getComputedStyle(o);R.dataset.uur=o.hasAttribute('data-nacht')?'nacht':'dag';for(const v of['--paper','--put'])R.style.setProperty(v,c.getPropertyValue(v));R.style.setProperty('--vb',c.getPropertyValue('--safe-top')||'0px');R.style.setProperty('--vo',c.getPropertyValue('--safe-bot')||'0px');kleuren();G.vraag()}
let waak=null;if(J){waak=new MutationObserver(thema);waak.observe(parent.document.documentElement,{attributes:true,attributeFilter:['data-nacht','style']})}
window.reisNu=()=>nu&&zicht!='over'?nu.id:'';
window.reisSluit=()=>{waak&&waak.disconnect();$$('.dek').forEach(d=>d._weg());G.stop()};
let wt;addEventListener('resize',()=>{clearTimeout(wt);wt=setTimeout(()=>{const f=G.v.R/G.Rg();G.meet();G.v.R=Math.max(G.Rg()*.8,zicht=='over'?G.Rg()*f:G.v.R);segZet(pan);segZet(db);G.vraag()},100)});
kleuren();thema();lees();G.meet();{const e=volgende()[0]||[...T].sort((a,b)=>a.start<b.start?1:-1)[0],m=e&&vak(e)&&midden(vak(e)),d=G.bol(m?klem(m[0],-150,150):8,m?klem(m[1]-10,-35,42):38);Object.assign(G.v,{...d,R:d.R*.82,lon:d.lon-35});teken();G.vlieg(d,1300)}
document.fonts?.ready.then(()=>{G.M.forEach(m=>{m.b=null});segZet(pan);G.vraag()});
{const a=J&&J.start&&J.start();if(a&&T.some(r=>r.id==a))ga(a)}
