/* Reisboek: het stukje kaart rond je plaatsen, van dichtbij. Dorpen, rivieren, bossen en wegen komen van OpenStreetMap
   (vector.openstreetmap.org, schema Shortbread) en worden hier in de kleuren van de app getekend.
   Enkel als een reis open staat, je ver genoeg inzoomt en stilstaat, en enkel rond je plaatsen. Naar hen gaat alleen het nummer van het kaartblad:
   geen reis, naam of notitie. De browser bewaart de bladen zelf, zo lang als zij vragen. */
const DET=(()=>{
 const URL1='https://vector.openstreetmap.org/shortbread_v1/',KM=24,VAN=36000,VOL=62000,MAX=26,B=new Map(),TD=new TextDecoder();
 let kl='',klok=0,punten=[],laag=null,fout=0,bron=null;
 /* ---- een blad lezen (protobuf, mapbox vector tile) ---- */
 const NODIG=new Set(['ocean','land','water_polygons','water_lines','water_lines_labels','streets','boundaries','place_labels']);
 function lees(buf){
   const b=new Uint8Array(buf),dv=new DataView(buf),uit={};let i=0;
   const vi=()=>{let r=0,s=1,c;do{c=b[i++];r+=(c&127)*s;s*=128}while(c>127&&i<b.length);return r},over=t=>{if(t==0)vi();else if(t==1)i+=8;else if(t==5)i+=4;else if(t==2){const n=vi();i+=n}else throw new Error('blad')};
   while(i<b.length){const k=vi();if(k>>3!=3){over(k&7);continue}
     const eind=vi()+i,L={ext:4096,f:[]},keys=[],vals=[],F=[];let naam='';
     while(i<eind){const q=vi(),n=q>>3;if((q&7)!=2){if(n==5)L.ext=vi();else over(q&7);continue}
       const e=vi()+i;if(n==1)naam=TD.decode(b.subarray(i,e));else if(n==2)F.push([i,e]);else if(n==3)keys.push(TD.decode(b.subarray(i,e)));
       else if(n==4){let v=null;while(i<e){const t=vi(),w=t>>3;if(w==1){const m=vi();v=TD.decode(b.subarray(i,i+m));i+=m}else if(w==2){v=dv.getFloat32(i,true);i+=4}else if(w==3){v=dv.getFloat64(i,true);i+=8}else if(w==6){const z=vi();v=z%2?-(z+1)/2:z/2}else if(w==7)v=!!vi();else v=vi()}vals.push(v)}
       i=e}
     if(NODIG.has(naam)){for(const[a,e]of F){i=a;const f={t:0,p:{},g:[]};while(i<e){const q=vi(),n=q>>3;if(n==3)f.t=vi();else if((q&7)==2){const z=vi()+i;
           if(n==2)while(i<z){const kk=vi(),v=vi();f.p[keys[kk]]=vals[v]}
           else if(n==4){let x=0,y=0,P=null;while(i<z){const c=vi(),op=c&7;let m=c>>3;if(op==7){if(P)P.dicht=1;continue}while(m--){const dx=vi(),dy=vi();x+=dx%2?-(dx+1)/2:dx/2;y+=dy%2?-(dy+1)/2:dy/2;if(op==1){P=[];f.g.push(P)}P&&P.push(x,y)}}}
           i=z}else over(q&7)}L.f.push(f)}uit[naam]=L}
     i=eind}
   return uit}
 /* ---- een blad tekenen, een keer, op zijn eigen doek ---- */
 const nacht=()=>R.dataset.uur=='nacht';
 const kleur=()=>nacht()?{water:'#47747a',bos:'rgba(120,160,125,.13)',stad:'rgba(255,255,255,.05)',weg:'rgba(255,255,255,.17)',groot:'rgba(255,255,255,.3)',rivier:'#7fa9ab'}:{water:'#a6c6c4',bos:'rgba(98,128,88,.17)',stad:'rgba(110,85,50,.08)',weg:'rgba(95,75,45,.2)',groot:'rgba(95,75,45,.38)',rivier:'#3f7a7b'};
 const BOS=new Set(['forest','swamp','orchard']),STAD=new Set(['residential','commercial','retail','industrial']);
 const WEG={motorway:[3,2],trunk:[2.6,2],primary:[2.2,2],secondary:[1.8,1],tertiary:[1.4,1],unclassified:[1,1],residential:[.9,1],living_street:[.9,1]};
 function verf(t){
   const n=512*Math.min(2,Math.max(1,devicePixelRatio||1)),c=t.doek||(t.doek=document.createElement('canvas')),x=c.getContext('2d'),D=t.lagen,C=kleur(),dik=(t.z>=14?1.5:t.z>=12?1.15:.85);if(c.width!=n)c.width=c.height=n;
   x.setTransform(1,0,0,1,0,0);x.fillStyle=K.land;x.fillRect(0,0,n,n);x.lineJoin=x.lineCap='round';
   const pad=(L,wie)=>{const p=new Path2D(),s=n/L.ext;let er=0;for(const f of L.f){if(!wie(f.p,f))continue;er=1;for(const g of f.g){p.moveTo(g[0]*s,g[1]*s);for(let i=2;i<g.length;i+=2)p.lineTo(g[i]*s,g[i+1]*s);if(g.dicht)p.closePath()}}return er&&p};
   const vul=(l,wie,k)=>{const p=D[l]&&pad(D[l],(q,f)=>f.t==3&&wie(q));if(p){x.fillStyle=k;x.fill(p,'evenodd')}},lijn=(l,wie,k,w)=>{const p=D[l]&&pad(D[l],(q,f)=>f.t==2&&wie(q));if(p){x.strokeStyle=k;x.lineWidth=w*n/512;x.stroke(p)}};
   vul('land',q=>STAD.has(q.kind),C.stad);vul('land',q=>BOS.has(q.kind),C.bos);
   vul('ocean',()=>1,C.water);vul('water_polygons',q=>q.kind!='glacier',C.water);
   lijn('water_lines',q=>!q.tunnel&&(q.kind=='stream'||q.kind=='ditch'),C.water,1.1*dik);lijn('water_lines',q=>!q.tunnel&&q.kind!='stream'&&q.kind!='ditch',C.water,3*dik);
   for(const w of['residential','unclassified','living_street','tertiary','secondary','primary','trunk','motorway'])lijn('streets',q=>q.kind==w&&!q.tunnel&&!q.rail,WEG[w][1]==2?C.groot:C.weg,WEG[w][0]*dik);
   x.setLineDash([7*n/512,5*n/512]);lijn('boundaries',q=>q.admin_level==2&&!q.maritime,K.mut,1.4);x.setLineDash([]);
   t.kl=kl}
 const lonlat=(z,x,y)=>{const n=2**z;return[x/n*360-180,Math.atan(Math.sinh(Math.PI*(1-2*y/n)))/RD]},mercY=lat=>(1-Math.log(Math.tan(lat*RD)+1/Math.cos(lat*RD))/Math.PI)/2;
 /* namen van dorpen en rivieren uit een blad, als punt op aarde */
 const RANG={capital:0,state_capital:0,city:1,town:2,village:3,suburb:4,hamlet:5};
 function namen(t){const N1=[],pl=t.lagen.place_labels,wl=t.lagen.water_lines_labels,op=(L,x,y)=>lonlat(t.z,t.x+x/L.ext,t.y+y/L.ext),in1=(L,x,y)=>x>=0&&y>=0&&x<L.ext&&y<L.ext;
   if(pl)for(const f of pl.f){const g=f.g[0],r=RANG[f.p.kind];if(!g||r==null||!f.p.name||!in1(pl,g[0],g[1]))continue;N1.push({n:String(f.p.name),r,b:+f.p.population||0,p:op(pl,g[0],g[1])})}
   if(wl)for(const f of wl.f){if(!f.p.name||f.p.kind!='river'&&f.p.kind!='canal')continue;const g=f.g.reduce((a,b)=>b.length>a.length?b:a,[]);if(g.length<4)continue;const m=Math.floor(g.length/4)*2,a=Math.max(0,m-4),e=Math.min(g.length-2,m+4);if(!in1(wl,g[m],g[m+1]))continue;N1.push({n:String(f.p.name),r:3.5,w:1,b:g.length,p:op(wl,g[m],g[m+1]),q:[op(wl,g[a],g[a+1]),op(wl,g[e],g[e+1])]})}
   return N1}
 /* ---- welke bladen ---- */
 const niveau=()=>klem(Math.round(Math.log2(2*Math.PI*G.v.R/(Math.cos(G.v.lat*RD)*512))),9,14),sterk=()=>punten.length&&zicht!='over'?klem(Math.log(G.v.R/VAN)/Math.log(VOL/VAN),0,1):0;
 const bij=()=>{const h=Math.hypot(G.W,G.H)/G.v.R/RD/2*111+KM;return punten.filter(p=>kmT(p,[G.v.lon,G.v.lat])<h)};
 function nodig(){
   const z=niveau(),n=2**z,H=[[0,0],[G.W,0],[0,G.H],[G.W,G.H]].map(q=>G.om(...q));if(H.some(h=>!h))return[];const X=H.map(h=>(h[0]+180)/360*n),Y=H.map(h=>mercY(klem(h[1],-84,84))*n),uit=[],P=bij();
   for(let y=Math.floor(Math.min(...Y));y<=Math.max(...Y);y++)for(let x=Math.floor(Math.min(...X));x<=Math.max(...X);x++){if(y<0||y>=n)continue;
     const a=lonlat(z,x,y),b=lonlat(z,x+1,y+1);if(P.some(p=>kmT(p,[klem(p[0],a[0],b[0]),klem(p[1],b[1],a[1])])<KM))uit.push([z,((x%n)+n)%n,y])}
   const m=[(G.v.lon+180)/360*n,mercY(G.v.lat)*n];return uit.sort((a,b)=>Math.hypot(a[1]+.5-m[0],a[2]+.5-m[1])-Math.hypot(b[1]+.5-m[0],b[2]+.5-m[1])).slice(0,24)}
 async function haal([z,x,y]){const k=z+'/'+x+'/'+y;if(B.has(k))return;const t={z,x,y,k,op:performance.now()};B.set(k,t);
   try{const r=await fetch(URL1+k+'.mvt',{cache:'force-cache',referrerPolicy:'origin',credentials:'omit',signal:AbortSignal.timeout(20000)});if(!r.ok&&r.status!=204&&r.status!=404)throw new Error(r.status);t.lagen=r.ok&&r.status!=204?lees(await r.arrayBuffer()):{};t.namen=namen(t);t.t0=performance.now();fout=0;G.vraag()}
   catch{B.delete(k);fout++}}
 function kijkNa(){if(document.hidden||G.vliegt||!sterk()||fout>5||navigator.onLine===false)return;for(const b of nodig())haal(b);
   if(B.size>MAX){const L=[...B.values()].filter(t=>t.lagen).sort((a,b)=>a.op-b.op);while(B.size>MAX&&L.length){const t=L.shift();if(performance.now()-t.op<400)break;B.delete(t.k)}}}
 addEventListener('online',()=>{fout=0;G.vraag()});
 const blad=t=>[lonlat(t.z,t.x,t.y),lonlat(t.z,t.x+1,t.y),lonlat(t.z,t.x,t.y+1)].map(G.pr);
 let toon=[];
 /* op de kaart, onder de route. Naar de rand van het gebied vloeit het weg */
 G.detail=x=>{
   const a=sterk();toon=[];bron=bron||$('.osm');if(!a){if(bron)bron.hidden=true;return}
   clearTimeout(klok);klok=setTimeout(kijkNa,180);
   if(kl!=K.land+K.mut+R.dataset.uur){kl=K.land+K.mut+R.dataset.uur}
   const z=niveau(),nu1=performance.now(),L=[...B.values()].filter(t=>t.lagen&&t.z<=z+1).sort((p,q)=>(p.z==z)-(q.z==z)||p.z-q.z);let jong=0;
   for(const t of L){const[p,q,s]=blad(t),X=[p[0],q[0],s[0],q[0]+s[0]-p[0]],Y=[p[1],q[1],s[1],q[1]+s[1]-p[1]];if(p[2]<=0||Math.max(...X)<0||Math.min(...X)>G.W||Math.max(...Y)<0||Math.min(...Y)>G.H)continue;t.h=[p,q,s];t.op=nu1;toon.push(t)}
   if(bron)bron.hidden=!toon.length;if(!toon.length)return;
   if(!laag)laag=document.createElement('canvas');const d=G.dpr();maat(laag,G.W,G.H);const y=laag.getContext('2d');y.setTransform(1,0,0,1,0,0);y.globalCompositeOperation='source-over';y.clearRect(0,0,laag.width,laag.height);
   for(const t of toon){if(!t.doek||t.kl!=kl)verf(t);const[p,q,s]=t.h,n=t.doek.width,r=.6;const f=stil?1:klem((nu1-t.t0)/260,0,1);if(f<1)jong=1;y.globalAlpha=f;y.setTransform(d*(q[0]-p[0])/n,d*(q[1]-p[1])/n,d*(s[0]-p[0])/n,d*(s[1]-p[1])/n,d*p[0],d*p[1]);y.drawImage(t.doek,-r,-r,n+2*r,n+2*r)}
   y.globalAlpha=1;y.setTransform(d,0,0,d,0,0);
   const P=bij().map(p=>G.pr(p)),ra=KM/6371*G.v.R,ver=Math.max(...[[0,0],[G.W,0],[0,G.H],[G.W,G.H]].map(h=>Math.min(...P.map(p=>Math.hypot(p[0]-h[0],p[1]-h[1])))));
   if(ver>ra*.55){y.globalCompositeOperation='destination-in';const m=G.masker||(G.masker=document.createElement('canvas')),k=8;m.width=Math.ceil(G.W/k);m.height=Math.ceil(G.H/k);const w=m.getContext('2d');for(const p of P){const g=w.createRadialGradient(p[0]/k,p[1]/k,ra*.5/k,p[0]/k,p[1]/k,ra/k);g.addColorStop(0,'#000');g.addColorStop(1,'transparent');w.fillStyle=g;w.fillRect(0,0,m.width,m.height)}y.drawImage(m,0,0,m.width*k,m.height*k);y.globalCompositeOperation='source-over'}
   x.save();x.globalAlpha=a;x.drawImage(laag,0,0,G.W,G.H);x.restore();if(jong)G.vraag()};
 /* de namen, na de pins zodat ze die niet raken */
 G.namen=(x,bezet)=>{
   const a=sterk();if(a<.4||!toon.length)return;const z=niveau(),Z=new Map(),C=kleur(),eigen=G.M.filter(m=>m.naam&&m.q).map(m=>[norm(m.naam.textContent),m.q]),P=bij();
   for(const t of toon)if(t.z==z||!toon.some(o=>o.z==z&&o.x>>(z-Math.min(t.z,z))==t.x&&o.y>>(z-Math.min(t.z,z))==t.y))for(const n of t.namen){const max=n.w?9:z>=13?5:z>=12?4:3;if(n.r>max)continue;const k=n.n+(n.w?'~':'');(Z.get(k)||Z.set(k,[]).get(k)).push(n)}
   const L=[...Z.values()].flat().sort((p,q)=>p.r-q.r||q.b-p.b),gezet=[],lx=z<=11?26:8,ly=z<=11?14:4;x.save();x.textBaseline='middle';x.lineJoin='round';x.strokeStyle=K.land;
   for(const n of L){const q=G.pr(n.p);if(q[0]<G.vrij[0]||q[0]>G.W||q[1]<0||q[1]>G.vrij[3]||!P.some(p=>kmT(p,n.p)<KM*.8))continue;
     if(gezet.some(o=>o[0]==n.n&&Math.hypot(o[1]-q[0],o[2]-q[1])<(n.w?420:60))||eigen.some(o=>o[0]==norm(n.n)&&Math.hypot(o[1][0]-q[0],o[1][1]-q[1])<70))continue;
     const g=n.w?12:n.r<=1?16:n.r==2?14:n.r==3?13:12;x.font=`${n.w?'italic 500':n.r<=2?'600':'500'} ${g}px system-ui,sans-serif`;const w=x.measureText(n.n).width;let hoek=0,bw=w,bh=g+4;
     if(n.w){const p=G.pr(n.q[0]),s=G.pr(n.q[1]);if(Math.hypot(p[0]-s[0],p[1]-s[1])<14)continue;hoek=Math.atan2(s[1]-p[1],s[0]-p[0]);if(hoek>Math.PI/2)hoek-=Math.PI;if(hoek<-Math.PI/2)hoek+=Math.PI;bw=Math.abs(w*Math.cos(hoek))+Math.abs(bh*Math.sin(hoek));bh=Math.abs(w*Math.sin(hoek))+Math.abs(bh*Math.cos(hoek))}
     const r=[q[0]-bw/2-4,q[1]-bh/2-2,q[0]+bw/2+4,q[1]+bh/2+2];if(r[0]<G.vrij[0]||r[2]>G.W-4||r[1]<4||r[3]>G.vrij[3]-4||bezet.some(b=>b[0]<r[2]+lx&&b[2]>r[0]-lx&&b[1]<r[3]+ly&&b[3]>r[1]-ly))continue;bezet.push(r);gezet.push([n.n,q[0],q[1]]);
     x.save();x.translate(q[0],q[1]);x.rotate(hoek);x.textAlign='center';x.globalAlpha=a*.85;x.lineWidth=3.5;x.strokeText(n.n,0,0);x.fillStyle=n.w?C.rivier:n.r<=2?K.ink:K.mut;x.globalAlpha=a;x.fillText(n.n,0,0);x.restore()}
   x.restore()};
 return{zet(L){punten=L},_:{lees,B,nodig,niveau,sterk,gezien:()=>toon.length}}})();
