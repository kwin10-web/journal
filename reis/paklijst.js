/* Reisboek: de paklijst. Een vaste basislijst die zich aanpast aan het aantal nachten en het soort reis.
   Per reis bewaard als r.pak = { x: wat al in de koffer zit, weg: wat niet mee hoeft, s: soort reis dat je zelf aan of uit zette, bij: [{ id, t }] eigen dingen voor deze reis }.
   Je eigen vaste lijst (J.pak) geldt voor alle reizen = { bij: [{ id, t }], weg: { id: 1 } }. */
/* hoeveel, met n = nachten. Vanaf acht rekenen we op een was onderweg */
const PAKN={dag:n=>Math.min(n+1,8),derde:n=>Math.min(Math.ceil((n+1)/3),4),helft:n=>Math.min(Math.ceil((n+1)/2),5)};
/* soort reis: naam, en hoe we het zelf raden */
const PAKS={
warm:['Warm weer',r=>{const m=+r.start.slice(5,7),y=pakLat(r);return y==null?m>5&&m<10:Math.abs(y)<24||(y>0?m>5&&m<10&&y<55||y<40&&m>3&&m<11:m>10||m<4)}],
koud:['Koud weer',r=>{const m=+r.start.slice(5,7),y=pakLat(r);return y==null?m>10||m<4:Math.abs(y)>62||(y>0?(m>10||m<4)&&y>36:m>5&&m<9&&y<-30)}],
zwem:['Zwemmen',r=>PAKS.warm[1](r)||/zwem|strand|zee|sauna|wellness|landal|center ?parcs/i.test(pakTekst(r))],
wandel:['Wandelen',r=>r.met=='voet'||/wandel|hike|hiking|trek|berg/i.test(pakTekst(r))],
kook:['Zelf koken',r=>r.met=='camper'||/landal|center ?parcs|vakantiehuis|airbnb|chalet|appartement|camping|tent/i.test(pakTekst(r))],
kamp:['Kamperen',r=>/\bcamping\b|\btent\b|kampeer/i.test(pakTekst(r))]};
const pakLat=r=>{const p=r.pl.find(p=>p.xy)||r.pl.find(p=>p.vt?.xy)?.vt;return p?p.xy[1]:null},pakTekst=r=>[r.name,...r.pl.flatMap(p=>[p.n,p.u])].join(' ');
/* waar de lijst vanaf hangt en wat je niet zelf hoeft te kiezen */
/* landen waar een Belgische identiteitskaart volstaat */
const PAKEU=new Set('Belgium,France,Netherlands,Germany,Luxembourg,Austria,Italy,Spain,Portugal,Greece,Ireland,Denmark,Sweden,Finland,Poland,Czechia,Czech Republic,Slovakia,Slovenia,Croatia,Hungary,Romania,Bulgaria,Estonia,Latvia,Lithuania,Malta,Cyprus,N. Cyprus,Norway,Iceland,Switzerland,Liechtenstein'.split(','));
const pakReis=r=>{const F=r.pl.filter(p=>p.s=='vlucht'),L=[...new Set([...landen(r),...F.flatMap(p=>[p.vv,p.vt]).filter(h=>h?.xy).map(h=>land(h.xy)).filter(Boolean)])],vl=r.met=='vlucht'||!!F.length,ver=L.some(l=>!PAKEU.has(l)),s={vlucht:vl,ver,buiten:vl||L.some(l=>l!='Belgium'),eu:L.some(l=>l!='Belgium'&&PAKEU.has(l)||l=='United Kingdom'),stek:ver||L.some(l=>/Ireland|Malta|Cyprus/.test(l)),auto:r.met=='auto'||r.met=='camper',fiets:r.met=='fiets',slaap:N(r)>1};for(const k in PAKS)s[k]=r.pak?.s?.[k]??!!PAKS[k][1](r);return s};
/* id, wat, hoeveel, en wanneer (een van deze soorten reis, ! = juist niet) */
const PAKB=[
['Kleren',[['onder','Ondergoed','dag'],['kous','Kousen','dag'],['shirt','T-shirts','dag'],['broek','Broeken','derde'],['trui','Truien','derde'],['pyj','Pyjama',0,'slaap'],['schoen','Schoenen'],['jas','Regenjas',0,'!koud'],['wjas','Warme jas',0,'koud'],['muts','Muts, sjaal en handschoenen',0,'koud'],['therm','Thermisch ondergoed',0,'koud'],['kort','Korte broeken','derde','warm'],['sand','Sandalen of slippers',0,'warm zwem'],['pet','Pet of hoed',0,'warm'],['zbril','Zonnebril',0,'warm'],['zwemb','Zwemkledij',0,'zwem'],['zhand','Strandhanddoek',0,'zwem'],['wsch','Wandelschoenen',0,'wandel'],['fkl','Fietskledij en helm',0,'fiets'],['was','Zakje voor vuile was',0,'slaap']]],
['Toilettas',[['tand','Tandenborstel en tandpasta',0,'slaap'],['deo','Deodorant'],['shamp','Shampoo en douchegel',0,'slaap'],['scheer','Scheergerief',0,'slaap'],['kam','Kam of borstel'],['med','Medicatie'],['ehbo','Pijnstillers en pleisters'],['zon','Zonnecrème',0,'warm'],['lip','Lippenbalsem',0,'koud'],['mug','Muggenspray',0,'warm kamp'],['doorz','Doorzichtig zakje voor vloeistoffen',0,'vlucht']]],
['Papieren',[['id','Identiteitskaart'],['pas','Paspoort',0,'ver'],['bank','Bankkaart en wat cash'],['ziek','Europese ziekteverzekeringskaart',0,'eu'],['rijb','Rijbewijs',0,'auto'],['tick','Tickets en boardingpass',0,'vlucht'],['res','Reservaties',0,'slaap']]],
['Elektronica',[['lader','Oplader van je gsm'],['pbank','Powerbank'],['oor','Oortjes'],['cam','Camera met lader en geheugenkaart'],['stek','Reisstekker',0,'stek'],['autol','Autolader en gsm-houder',0,'auto']]],
['Onderweg',[['fles','Drinkfles'],['snack','Iets om te eten'],['boek','Boek of journal'],['rugz','Kleine rugzak'],['kussen','Nekkussen en slaapmasker',0,'vlucht']]],
['Koken',[['kruid','Olie, peper en zout',0,'kook'],['koffie','Koffie of thee',0,'kook'],['vaat','Vaatdoek, spons en afwasmiddel',0,'kook'],['keuk','Keukenhanddoek',0,'kook'],['zakm','Zakmes of goed mes',0,'kook kamp']]],
['Kamperen',[['tent','Tent en haringen',0,'kamp'],['slz','Slaapzak en matje',0,'kamp'],['lamp','Hoofdlamp',0,'kamp'],['vuur','Kookvuur en gas',0,'kamp'],['stoel','Stoeltjes',0,'kamp']]]];
const PAKT=[['Een week vooraf',[['tpas','Nakijken of je paspoort nog geldig is',0,'ver'],['tverz','Reisverzekering nakijken',0,'buiten'],['tres','Reservaties bevestigen',0,'slaap'],['tauto','Banden, olie en ruitenwisser nakijken',0,'auto'],['tvig','Vignet of tol nakijken',0,'auto+buiten']]],
['De dag ervoor',[['tcheck','Online inchecken',0,'vlucht'],['tlaad','Alles opladen'],['tkaart','Kaart van de streek offline zetten'],['ttank','Tanken',0,'auto'],['tplant','Planten water geven',0,'slaap']]],
['Net voor je vertrekt',[['tvuil','Vuilnis buiten'],['tfrigo','Frigo nakijken',0,'slaap'],['tverw','Verwarming lager',0,'slaap'],['traam','Ramen en deuren dicht'],['tstek','Stekkers uit',0,'slaap']]]];
const pakPast=(w,s)=>!w||w.split(' ').some(k=>k.split('+').every(q=>q[0]=='!'?!s[q.slice(1)]:s[q]));
const pakVast=()=>{const v=J&&J.pak&&J.pak()||PAKM;return{...v,bij:v.bij||[],weg:v.weg||{}}};let PAKM={};
/* alles wat bij deze reis past, per groep; weg = wat jij eraf haalde */
function pakGroepen(r,taak){
  const s=pakReis(r),n=N(r)-1,v=pakVast(),p=r.pak||{},uit=[],af=[];
  for(const[g,L]of taak?PAKT:PAKB){const l=[];for(const[id,t,h,w]of L){if(!pakPast(w,s))continue;const i={id,t,n:h?PAKN[h](n):0};if(p.weg?.[id]||v.weg[id]&&!p.weg?.hasOwnProperty(id))af.push(i);else l.push(i)}if(l.length)uit.push([g,l])}
  const e=[...v.bij.filter(i=>!p.weg?.[i.id]),...p.bij||[]].filter(i=>!!i.k==!!taak);for(const i of v.bij)if(p.weg?.[i.id]&&!!i.k==!!taak)af.push(i);if(e.length)uit.push(['Van jezelf',e]);return{uit,af}}
const pakTel=(r,taak)=>{const L=pakGroepen(r,taak).uit.flatMap(g=>g[1]);return[L.filter(i=>r.pak?.x?.[i.id]).length,L.length]};
const pakStand=r=>{if(!r.pak?.x||!Object.keys(r.pak.x).length)return'';const[a,b]=pakTel(r);return a==b?' klaar':` ${a} van ${b}`};
function paklijst(){if(LEES)return;
  const r=nu;let taak=0,wis=false,altijd=false,anders=0;
  const P=()=>r.pak||(r.pak={}),zet=(k,id,w)=>{const p=P();p[k]=p[k]||{};if(w==null)delete p[k][id];else p[k][id]=w;anders=1;bewaar(r)},vast=f=>{const v=pakVast();f(v);if(J&&J.zetPak)J.zetPak(v);else PAKM=v};
  venster(`<div class="venster pakv" aria-label="Paklijst"><h2>Paklijst</h2><div class="seg" role="group" aria-label="Lijst"><i></i><button data-t="0">Inpakken</button><button data-t="1">Voor je vertrekt</button></div><p class="uit n" id="pks" role="status"></p><div class="pbalk"><i></i></div><h3 id="pkh">Wat voor reis is het</h3><div class="chips" id="pkw">${Object.entries(PAKS).map(([k,v])=>`<button class="knop" data-s="${k}">${v[0]}</button>`).join('')}</div><div id="pkl"></div><h3>Nog iets</h3><div class="adr"><input class="veld" id="pkn" autocomplete="off" enterkeyhint="done" maxlength="60" aria-label="Iets toevoegen"><button class="knop rond" id="pkp" aria-label="Toevoegen">${IC.plus}</button></div><div class="uitk"><button role="checkbox" id="pka" aria-checked="false"><i class="vinkje">${ic('<path d="M5 13l5 5L19 7"/>')}</i><span><b>Voortaan bij elke reis</b></span></button></div><div class="vk"><button class="knop stil" id="pke"></button><button class="knop hoofd" data-dicht>Klaar</button></div></div>`,d=>{
    const teken1=()=>{const{uit,af}=pakGroepen(r,taak),s=pakReis(r),[a,b]=pakTel(r,taak),x=r.pak?.x||{},n=N(r)-1;
      $$('.seg [data-t]',d).forEach(k=>k.setAttribute('aria-pressed',+k.dataset.t==taak));segZet(d);$$('#pkw button',d).forEach(k=>k.setAttribute('aria-pressed',!!s[k.dataset.s]));
      $('#pkh',d).hidden=$('#pkw',d).hidden=!!taak;$('#pks',d).textContent=a==b&&b?(taak?'Alles geregeld, goede reis!':'Alles zit in de koffer'):`${a} van ${b} ${taak?'gedaan':'ingepakt'}${taak?'':`, voor ${n?`${n} ${n==1?'nacht':'nachten'}`:'een dag'}`}`;$('.pbalk i',d).style.width=(b?a/b*100:0)+'%';
      $('#pkl',d).innerHTML=uit.map(([g,L])=>`<h3>${g}</h3><div class="uitk">${L.map(i=>`<div class="rijp"><button role="checkbox" aria-checked="${!!x[i.id]}" data-x="${esc(i.id)}"><i class="vinkje">${ic('<path d="M5 13l5 5L19 7"/>')}</i><span><b>${esc(i.t)}</b></span>${i.n>1?`<em class="n">${i.n} keer</em>`:''}</button>${wis?`<button class="weg" data-w="${esc(i.id)}" aria-label="${esc(i.t)} van de lijst halen">${IC.kruis}</button>`:''}</div>`).join('')}</div>`).join('')+(wis&&af.length?`<h3>Staat er niet op</h3><div class="chips">${af.map(i=>`<button class="knop" data-m="${esc(i.id)}">${IC.plus}${esc(i.t)}</button>`).join('')}</div>`:'')+(!taak&&n>7?'<p class="uit"><small>Vanaf 8 dagen reken ik op een was onderweg.</small></p>':'');
      $('#pke',d).textContent=wis?'Aanpassen klaar':'Lijst aanpassen';$('#pkn',d).placeholder=taak?'Bv. sleutel bij de buren':'Bv. gezelschapsspel';$('#pka',d).setAttribute('aria-checked',altijd)};
    teken1();requestAnimationFrame(()=>segZet(d));
    $('.seg',d).onclick=e=>{const k=e.target.closest('[data-t]');if(k){taak=+k.dataset.t;teken1()}};
    $('#pkw',d).onclick=e=>{const k=e.target.closest('button');if(k){zet('s',k.dataset.s,!pakReis(r)[k.dataset.s]);teken1()}};
    $('#pkl',d).onclick=e=>{const k=e.target.closest('button');if(!k)return;const D=k.dataset;
      if(D.x){zet('x',D.x,r.pak?.x?.[D.x]?null:1);const sel=`[data-x="${CSS.escape(D.x)}"]`;teken1();$(sel,d)?.focus({preventScroll:true})}
      else if(D.m){const v=pakVast();zet('weg',D.m,v.weg[D.m]?0:null);teken1()}
      else if(D.w){const id=D.w,eigen=(r.pak?.bij||[]).find(i=>i.id==id),t=eigen?eigen.t:pakGroepen(r,taak).uit.flatMap(g=>g[1]).find(i=>i.id==id)?.t;
        if(eigen){r.pak.bij=r.pak.bij.filter(i=>i.id!=id);zet('x',id,null);meld(`${t} is weg`,'Ongedaan maken',()=>{r.pak.bij.push(eigen);bewaar(r);if(d.isConnected)teken1()})}
        else{zet('weg',id,1);meld(`${t} hoeft niet mee op deze reis`,'Nooit meer tonen',()=>{vast(v=>{if(v.bij.some(i=>i.id==id))v.bij=v.bij.filter(i=>i.id!=id);else v.weg[id]=1});if(d.isConnected)teken1()})}
        teken1()}};
    const bij=()=>{const e=$('#pkn',d),t=e.value.trim();if(!t)return e.focus();const i={id:'k'+nid(),t};if(taak)i.k=1;if(altijd)vast(v=>v.bij.push(i));else{const p=P();(p.bij=p.bij||[]).push(i);bewaar(r)}anders=1;e.value='';teken1();e.focus()};
    $('#pkp',d).onclick=bij;$('#pkn',d).onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();bij()}};$('#pka',d).onclick=()=>{altijd=!altijd;teken1()};$('#pke',d).onclick=()=>{wis=!wis;teken1()};
  },()=>{if(anders&&nu==r)teken()});
}
