/* Reisboek: kleine hulpjes, iconen, meldingen en vensters */
const $=(s,o=document)=>o.querySelector(s),$$=(s,o=document)=>[...o.querySelectorAll(s)],R=document.documentElement,stil=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* LEES: iemand kijkt mee via een link (mee.html en gast.js), er valt niets aan te passen */
const LEES=!!window.REISGAST,J=window.REISGAST||(()=>{try{return parent!==window&&parent.journalApp?.reis||null}catch{return null}})();
const klem=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,gsm=()=>innerWidth<=760;
const TEKENS={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'},esc=t=>String(t??'').replace(/[&<>"]/g,c=>TEKENS[c]);
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8),kopie=o=>JSON.parse(JSON.stringify(o));
const getal=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,'\u202f');
const APART={'ø':'o','ð':'d','þ':'th','æ':'ae','ß':'ss','ł':'l','đ':'d','ı':'i','œ':'oe'},norm=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[øðþæßłđıœ]/g,c=>APART[c]).replace(/[^a-z0-9]+/g,' ').trim();
const MD='jan feb mrt apr mei jun jul aug sep okt nov dec'.split(' '),MND='januari februari maart april mei juni juli augustus september oktober november december'.split(' '),WD='zo ma di wo do vr za'.split(' ');
/* datums: altijd 'jjjj-mm-dd', gerekend op de middag zodat zomertijd niets verschuift */
const dat=s=>new Date(s+'T12:00:00'),iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const plus=(s,n)=>{const d=dat(s);d.setDate(d.getDate()+n);return iso(d)},tussen=(a,b)=>Math.round((dat(b)-dat(a))/864e5),vandaag=()=>iso(new Date());
const kort=(s,w=1)=>{const d=dat(s);return(w?WD[d.getDay()]+' ':'')+d.getDate()+' '+MD[d.getMonth()]};
const ic=p=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const IC={
auto:ic('<path d="M4 16v-4l2-5h12l2 5v4zM4 12h16M7 16v2M17 16v2"/>'),
camper:ic('<path d="M3 17V7h12l5 5v5h-2M14 17h-4M3 17h1M15 7v5h5"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>'),
trein:ic('<rect x="5" y="4" width="14" height="13" rx="3"/><path d="M5 11h14M8 21l2-4M16 21l-2-4"/>'),
fiets:ic('<circle cx="6" cy="16" r="3.500"/><circle cx="18" cy="16" r="3.500"/><path d="M6 16l4-8h5l3 8M10 8l4 8H6M14 5h2l-1 3"/>'),
voet:ic('<path d="M8 4c2 0 3 2 3 5s-1 4-1 4H6s-1-2-1-5 1-4 3-4zM6 15h4v1a2 2 0 0 1-4 0zM16 8c2 0 3 1 3 4s-1 5-1 5h-4s-1-1-1-4 1-5 3-5zM14 19h4v1a2 2 0 0 1-4 0z"/>'),
boot:ic('<path d="M3 15h18l-3 5H6zM12 15V4l6 8h-6"/>'),vlucht:ic('<path d="M3 13l18-8-6 15-4-6z"/>'),
koffer:ic('<rect x="4" y="8" width="16" height="12" rx="2.500"/><path d="M9 8V5.500A1.500 1.500 0 0 1 10.500 4h3A1.500 1.500 0 0 1 15 5.500V8M8.500 8v12M15.500 8v12"/>'),
naast:ic('<rect x="3" y="5" width="8" height="14" rx="2"/><rect x="13" y="5" width="8" height="14" rx="2"/>'),terug:ic('<path d="M15 5l-7 7 7 7"/>'),rechts:ic('<path d="M9 5l7 7-7 7"/>'),plus:ic('<path d="M12 5v14M5 12h14"/>'),min:ic('<path d="M5 12h14"/>'),kruis:ic('<path d="M6 6l12 12M18 6L6 18"/>'),
boek:ic('<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM9 4v16"/>'),maan:ic('<path d="M20 14A8 8 0 1 1 10 4a6.500 6.500 0 0 0 10 10z"/>'),undo:ic('<path d="M9 7L4 12l5 5M4 12h10a6 6 0 0 1 6 6"/>'),
bol:ic('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>'),meer:ic('<path d="M12 5.500v.01M12 12v.01M12 18.500v.01" stroke-width="3.200"/>'),pen:ic('<path d="M4 20l1-4L16 5l3 3L8 19z"/>'),
foto:ic('<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M8 7l1.500-3h5L16 7"/><circle cx="12" cy="13.500" r="3.500"/>'),pin:ic('<path d="M12 21s7-6.500 7-11.500a7 7 0 0 0-14 0C5 14.500 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.200"/>'),
mensen:ic('<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 20v-1.500a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5V20M16 5.300a3.500 3.500 0 0 1 0 6.400M18.500 14a5 5 0 0 1 3 4.500V20"/>'),slapen:ic('<path d="M3 19V6M3 15h18v4M21 15v-1.500a3.500 3.500 0 0 0-3.500-3.500H11v5"/><circle cx="7" cy="11.500" r="1.800"/>'),eten:ic('<path d="M5 3v6a2.500 2.500 0 0 0 5 0V3M7.500 3v18M18 21v-7M18 14c-3 0-3-11 0-11z"/>'),doen:ic('<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4zM14 8v1.500M14 11.300v1.500M14 14.600v1.500"/>'),
zoek:ic('<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>'),hier:ic('<circle cx="12" cy="12" r="6"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>'),blad:ic('<path d="M6 3h8l5 5v13H6zM14 3v5h5"/>')};
/* naam, in een zin, en km per uur voor de schatting */
const MET={auto:['Auto','met de auto',70],camper:['Camper','met de camper',65],trein:['Trein','met de trein',90],fiets:['Fiets','met de fiets',17],voet:['Te voet','te voet',4.5],vlucht:['Vliegtuig','ter plaatse',70]};
const LOS={boot:['Boot','met de boot'],vlucht:['Vliegtuig','met het vliegtuig']};
/* het busje van de kaft, klein */
const BUS='M34 66 H112 Q120 66 124 74 L134 94 Q136 98 136 104 V116 H27 V74 Q27 66 34 66Z';
const KAFT=`<svg class="kaft" viewBox="0 0 170 240" aria-hidden="true"><path d="M0 0H170V240H0Z" fill="#3f8d8b"/><g transform="translate(0 42)" stroke-linejoin="round"><g fill="#317775" stroke="#317775" stroke-width="52"><path d="${BUS}"/></g><g fill="#245f5e" stroke="#245f5e" stroke-width="36"><path d="${BUS}"/></g><g fill="#173f3f" stroke="#173f3f" stroke-width="19"><path d="${BUS}"/></g><path d="${BUS}" fill="#f6ead0"/><path d="M36 74H64V90H36ZM72 74H98V90H72ZM106 74H117L127 90H106Z" fill="#173f3f"/><circle cx="57" cy="119" r="9" fill="#f6ead0"/><circle cx="117" cy="119" r="9" fill="#f6ead0"/></g><path d="M0 0H9V240H0Z" opacity=".14"/></svg>`;
let K={};const kleuren=()=>{const c=getComputedStyle(R);for(const k of['zee','b1','b2','b3','land','grens','diep','ink','vlak','mut','paper'])K[k]=c.getPropertyValue('--'+k).trim()};
function maat(c,w,h,m=2){const d=Math.min(devicePixelRatio||1,m);w=Math.round(w);h=Math.round(h);if(c._w!=w||c._h!=h||c._d!=d){c.width=w*d;c.height=h*d;c.style.width=w+'px';c.style.height=h+'px';c._w=w;c._h=h;c._d=d}}

let mt;
function meld(t,knop,fn){
  let m=$('.melding');if(!m){m=document.createElement('div');m.className='melding';m.setAttribute('role','status');document.body.append(m)}
  m.textContent=t;if(knop){const b=document.createElement('button');b.textContent=knop;b.onclick=()=>{m.hidden=true;fn()};m.append(b)}
  m.hidden=false;clearTimeout(mt);mt=setTimeout(()=>{m.hidden=true},knop?6500:3400);
}
/* venster: Escape, ernaast tikken en de terugknop sluiten het. klaar() loopt bij elk sluiten */
function venster(h,f,klaar){
  const was=document.activeElement,d=document.createElement('div');d.className='dek';d.innerHTML=h;
  const v=d.firstElementChild;v.setAttribute('role','dialog');v.setAttribute('aria-modal','true');v.tabIndex=-1;document.body.append(d);
  let af=false,neer=null;
  const weg=()=>{if(af)return;af=true;d.remove();klaar&&klaar();if(was&&was.isConnected)was.focus({preventScroll:true});nest()};
  d._weg=weg;d.onpointerdown=e=>{neer=e.target};
  d.onclick=e=>{if((e.target==d&&neer==d)||e.target.closest('[data-dicht]'))weg()};
  d.onkeydown=e=>{
    if(e.key=='Escape'){e.stopPropagation();weg()}
    if(e.key=='Tab'){const F=$$('button:not(:disabled),input,textarea',d).filter(x=>x.offsetParent),i=F.indexOf(document.activeElement);if(e.shiftKey?i<=0:i==F.length-1){e.preventDefault();F[e.shiftKey?F.length-1:0]?.focus()}}
  };
  v.focus({preventScroll:true});f&&f(d,weg);
  if(!stil)v.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:220,easing:'cubic-bezier(.2,.8,.2,1)'});
  nest();return weg;
}
/* kalender voor een begin en een einde: de eerste tik is het begin, de tweede het einde */
function periode(vak,a,b,bij){
  let m=dat(a||vandaag()),half=false;m.setDate(1);
  const teken=()=>{
    const j=m.getFullYear(),n=m.getMonth(),N=new Date(j,n+1,0).getDate(),leeg=(m.getDay()+6)%7;
    const dagje=(_,i)=>{const s=iso(new Date(j,n,i+1,12)),tus=s>=a&&s<=b;return`<button type="button" data-s="${s}" class="${tus?'in ':''}${s==a?'a ':''}${s==b?'b ':''}${s==vandaag()?'nu':''}" aria-pressed="${tus}" aria-label="${kort(s)} ${j}"${i?'':` style="grid-column-start:${leeg+1}"`}>${i+1}</button>`};
    vak.innerHTML=`<div class="kalkop"><button type="button" class="knop rond" data-m="-1" aria-label="Vorige maand">${IC.terug}</button><b>${MND[n]} ${j}</b><button type="button" class="knop rond" data-m="1" aria-label="Volgende maand">${IC.rechts}</button></div><div class="kal">${'ma di wo do vr za zo'.split(' ').map(x=>`<small>${x}</small>`).join('')}${Array.from({length:N},dagje).join('')}</div><p class="n kaluit">${half?'Tik nu op de laatste dag':`${kort(a)} tot ${kort(b)} ${b.slice(0,4)}, ${tussen(a,b)+1} ${a==b?'dag':'dagen'}`}</p>`;
  };
  vak.onclick=e=>{
    const p=e.target.closest('[data-m]'),d=e.target.closest('[data-s]');
    if(p){m=new Date(m.getFullYear(),m.getMonth()+Number(p.dataset.m),1,12);teken();$(`[data-m="${p.dataset.m}"]`,vak).focus()}
    if(d){const s=d.dataset.s;if(!half||s<a){a=b=s;half=true}else{b=s;half=false}teken();bij(a,b);$(`[data-s="${s}"]`,vak)?.focus()}
  };
  teken();
}
