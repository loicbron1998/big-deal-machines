// Big Deal Run : une course à jouer d'un pouce pendant le cardio.
// Rien n'est enregistré : le meilleur score reste affiché tant que l'app est ouverte.
(()=>{
const el=id=>document.getElementById(id),piste=el('piste'),cv=el('jc'),x=cv.getContext('2d'),calme=matchMedia('(prefers-reduced-motion:reduce)');
const R='#e3120b',LOIN=80,F=6,MUR=1.95,HAUT=6.6;
// Le mode cardio alterne ces phases ; v = vitesse, g = secondes entre deux obstacles, d = durée en secondes
const PHASES={
  echauffement:{n:'Échauffement',c:'Trouve ton rythme',v:11,g:2.1,d:30,t:[227,60,30]},
  rythme:{n:'Rythme',c:'Tiens l’allure',v:14,g:1.6,d:40,t:[227,18,11]},
  sprint:{n:'Sprint',c:'Accélère !',v:19,g:1.3,d:20,t:[255,60,40]},
  souffle:{n:'Souffle',c:'Ralentis et respire',v:10,g:2.3,d:30,t:[120,140,165]}};
const SUITE=['rythme','sprint','souffle'];
const POIDS=[[20,'une barre olympique'],[180,'un gorille'],[500,'un cheval'],[1200,'une petite voiture'],[5000,'un éléphant'],[12000,'un bus'],[30000,'une baleine'],[70000,'un avion de ligne']];
const fmt=n=>Math.round(n).toLocaleString('fr-CH').replace(/[’']/g,' ');
const pick=a=>a[Math.random()*a.length|0],borne=(v,a,b)=>Math.max(a,Math.min(b,v));
const records={cardio:0,defi:0};
let W=1,H=1,L=1,hy=1,sol=1,dpr=1,plafondDpr=2;
let j=null,etat='demo',visible=false,boucle=0,avant=0,lent=0,verrou=null,teinte=[227,18,11];

function neuf(mode){return{mode,t:0,dist:0,v:8,voie:0,px:0,y:0,vy:0,saute:false,kg:0,serie:0,mieux:0,vies:3,jauge:0,force:0,inv:0,obj:[],prochain:26,libre:0,rang:0,shaker:0,phase:'echauffement',pt:0,pi:-1,eclats:[],mots:[],choc:0,compte:3.2,jalon:0,pas:0,anim:0}}
function mesurer(){
  const b=piste.getBoundingClientRect();if(!b.width)return;
  dpr=Math.min(plafondDpr,devicePixelRatio||1);W=b.width;H=b.height;
  cv.width=W*dpr;cv.height=H*dpr;L=Math.min(W*.29,H*.21);hy=H*.37;sol=H*(etat==='demo'?.9:.84);
}
const ech=z=>F/(z+F),X=(u,s)=>W/2+u*L*s,Y=(h,s)=>hy+(sol-hy-h*L)*s;

/* ---------- parcours ---------- */
function rangee(){
  const g=j.mode==='defi'?Math.max(.85,1.5-j.dist/7000):PHASES[j.phase].g,v=Math.max(j.v,vise());
  const d=j.prochain;j.rang++;
  j.libre=borne(j.libre+pick([-1,0,1]),-1,1);
  const r=Math.random(),barre=j.rang>2&&r<.24;
  if(barre)j.obj.push({k:'barre',d,u:0,h:.42});
  else{
    const autres=[-1,0,1].filter(u=>u!==j.libre),deux=j.rang>3&&Math.random()<(j.mode==='defi'?.6:j.phase==='sprint'?.5:.25);
    if(!deux)autres.splice(Math.random()*2|0,1);
    for(const u of autres){const k=pick(['kettle','box','pile']);j.obj.push({k,d,u,h:k==='box'?.62:9})}
  }
  const kg=pick([5,10,10,20]),n=5;
  if(j.t-j.shaker>22&&j.rang>4&&!barre){j.shaker=j.t;j.obj.push({k:'shaker',d,u:j.libre,y:.5})}
  else for(let i=0;i<n;i++){const e=i-2;j.obj.push({k:'disque',d:d+e*1.7,u:j.libre,kg,y:barre?.45+.95*(1-e*e/6):.42})}
  j.obj.sort((a,b)=>a.d-b.d);
  j.prochain+=g*v;
}
const vise=()=>j.mode==='defi'?Math.min(27,13+j.t*.1):PHASES[j.phase].v;
function sauter(){if(j&&!j.saute){j.saute=true;j.vy=5.9;}}
function bouger(s){if(j)j.voie=borne(j.voie+s,-1,1)}
const vibre=n=>{if(etat==='joue'&&navigator.vibrate)navigator.vibrate(n)};
function eclat(u,h,c,n){if(calme.matches)n=2;for(let i=0;i<n;i++)j.eclats.push({x:X(u,1),y:Y(h,1),a:(Math.random()-.5)*340,b:-80-Math.random()*260,t:.55,c})}
function mot(s,u,h,c){if(s[0]==='+')j.mots=j.mots.filter(m=>m.s[0]!=='+'||m.s.endsWith('vie'));j.mots.push({s,x:X(u,1),y:Y(h,1),t:.8,c})}

function phase(dt){
  if(j.mode!=='cardio')return;
  j.pt+=dt;if(j.pt<PHASES[j.phase].d)return;
  j.pt=0;j.pi++;j.phase=SUITE[j.pi%3];annonce(PHASES[j.phase].n,PHASES[j.phase].c);vibre(j.phase==='sprint'?[60,60,60]:60);
}
function avancer(dt){
  if(j.compte>0){j.compte-=dt;j.anim+=dt*6;return}
  j.t+=dt;phase(dt);
  j.v+=(vise()*(j.choc>0?.45:1)-j.v)*Math.min(1,dt*2.2);j.dist+=j.v*dt;j.anim+=dt*(5+j.v*.55);
  j.px+=(j.voie-j.px)*(1-Math.exp(-15*dt));
  if(j.saute){j.y+=j.vy*dt;j.vy-=16*dt;if(j.y<=0){j.y=0;j.saute=false}}
  j.choc=Math.max(0,j.choc-dt);j.inv=Math.max(0,j.inv-dt);
  if(j.force>0){j.force-=dt;j.jauge=Math.max(0,j.force/7*100)}
  while(j.prochain<j.dist+LOIN)rangee();
  for(const o of j.obj){
    const z=o.d-j.dist;if(o.pris||z>.7||z<-.6)continue;
    const pres=o.k==='barre'||Math.abs(j.px-o.u)<.56;if(!pres)continue;
    if(o.k==='disque'){if(Math.abs(o.y-j.y-.4)<.85){o.pris=1;prendre(o)}}
    else if(o.k==='shaker'){o.pris=1;if(j.mode==='defi'&&j.vies<3){j.vies++;mot('+1 vie',o.u,1.2,'#fff')}else{charger(35);mot('Shaker !',o.u,1.2,'#fff')}eclat(o.u,.6,'#fff',12);vibre(30)}
    else if(j.force>0){o.pris=1;gagner(20);eclat(o.k==='barre'?j.px:o.u,.5,'#ff5a4f',16);mot('Boum !',o.k==='barre'?j.px:o.u,1.2,'#fff');vibre(25)}
    else if(j.y<o.h&&j.inv<=0)heurter(o);
  }
  j.obj=j.obj.filter(o=>o.d-j.dist>-4.5);
  for(const e of j.eclats){e.t-=dt;e.x+=e.a*dt;e.y+=e.b*dt;e.b+=700*dt}j.eclats=j.eclats.filter(e=>e.t>0);
  for(const m of j.mots){m.t-=dt;m.y-=70*dt}j.mots=j.mots.filter(m=>m.t>0);
}
const mult=()=>Math.min(5,1+(j.serie/12|0));
function gagner(k){j.kg+=k*mult();
  while(POIDS[j.jalon]&&j.kg>=POIDS[j.jalon][0]){if(j.jalon>0)annonce(fmt(POIDS[j.jalon][0])+' kg','Tu portes '+POIDS[j.jalon][1]);j.jalon++}}
function charger(n){if(j.force>0)return;j.jauge=Math.min(100,j.jauge+n);if(j.jauge>=100){j.force=7;annonce('Big Deal !','Fonce dans tout');vibre([40,40,80])}}
function prendre(o){j.serie++;j.mieux=Math.max(j.mieux,j.serie);gagner(o.kg);charger(o.kg>10?3:2);eclat(o.u,o.y,'#ff5a4f',4);mot('+'+o.kg*mult(),o.u,1.35,'#fff')}
function heurter(o){
  o.pris=1;j.choc=.7;j.inv=1.6;j.serie=0;eclat(j.px,.6,'#fff',14);vibre(120);
  if(j.mode==='defi'&&etat==='joue'){j.vies--;if(j.vies<=0){finir();return}}
}
// la démonstration de l'accueil joue toute seule
function pilote(){
  const p=j.obj.find(o=>!o.pris&&o.d-j.dist>0&&['kettle','box','pile','barre'].includes(o.k));if(!p)return;
  const z=p.d-j.dist;if(p.k==='barre'){if(z<j.v*.33)sauter();const q=j.obj.find(o=>o.k==='disque'&&o.d>j.dist);if(q)j.voie=q.u;return}
  const pris=j.obj.filter(o=>o.d===p.d&&['kettle','box','pile'].includes(o.k)).map(o=>o.u),q=j.obj.find(o=>(o.k==='disque'||o.k==='shaker')&&o.d>j.dist&&!pris.includes(o.u));
  if(q)j.voie=q.u;else if(pris.includes(j.voie))j.voie=[0,-1,1].find(u=>!pris.includes(u));
}

/* ---------- dessin ---------- */
const poly=(p,c)=>{x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();x.fillStyle=c;x.fill()};
const rond=(a,b,w,h,r,c)=>{x.beginPath();x.roundRect(a,b,w,h,r);if(c){x.fillStyle=c;x.fill()}};
const rgb=(t,a)=>`rgba(${t[0]|0},${t[1]|0},${t[2]|0},${a})`;
function salle(){
  const vis=j.force>0?[255,40,20]:j.mode==='defi'?[[227,18,11],[200,70,30],[150,155,170]][(j.dist/700|0)%3]:PHASES[j.phase].t;
  teinte=teinte.map((c,i)=>c+(vis[i]-c)*.04);const t=teinte;
  x.fillStyle='#08080a';x.fillRect(0,0,W,H);
  // sol et plafond
  let g=x.createLinearGradient(0,hy,0,H);g.addColorStop(0,'#1c1213');g.addColorStop(.35,'#19191c');g.addColorStop(1,'#232428');
  const s1=ech(LOIN),s0=ech(-4);
  poly([[X(-MUR,s1),Y(0,s1)],[X(MUR,s1),Y(0,s1)],[X(MUR,s0),Y(0,s0)],[X(-MUR,s0),Y(0,s0)]],g);
  // murs, plafond et objets fixes, du plus loin au plus près
  const pas=6,k0=Math.floor(j.dist/pas);
  for(let i=Math.ceil(LOIN/pas);i>=-1;i--){
    const n=k0+i,z=n*pas-j.dist,a=ech(Math.max(-4.4,z)),b=ech(Math.max(-4.4,z+pas)),near=borne((LOIN-z)/45,0,1);
    if(z+pas<-4.3)continue;
    for(const c of[-1,1]){
      const U=(h,s,u=MUR)=>[X(c*u,s),Y(h,s)],q=(h1,h2,m1,m2)=>{const e=ech(Math.max(-4.4,z+pas*m1)),f=ech(Math.max(-4.4,z+pas*m2));return[U(h1,e),U(h2,e),U(h2,f),U(h1,f)]};
      const nuit=n%2?18:23;poly([U(0,a),U(HAUT,a),U(HAUT,b),U(0,b)],`rgb(${nuit+t[0]*.05*near|0},${nuit+t[1]*.04*near|0},${nuit+2+t[2]*.04*near|0})`);
      poly(q(0,.16,0,1),rgb(t,.25+.65*near));
      const w=((n*7+(c>0?3:0))%5+5)%5;
      if(w===0||w===3){ // miroir
        poly(q(.9,4.4,.1,.9),`rgba(126,140,158,${.12+.2*near})`);poly(q(1.4,4,.2,.36),`rgba(255,255,255,${.07*near})`);
      }else if(w===1){ // râtelier de disques
        for(const h of[1,2.2,3.4]){poly(q(h-.12,h,.08,.92),`rgba(190,195,204,${.55*near})`);for(let m=0;m<3;m++)poly(q(h,h+.72,.14+m*.27,.33+m*.27),m===1?rgb([190,24,18],.85*near):`rgba(84,88,96,${.9*near})`)}
      }else if(w===2){ // néons obliques
        for(let m=0;m<3;m++){const e=ech(Math.max(-4.4,z+pas*(.12+m*.26))),f=ech(Math.max(-4.4,z+pas*(.3+m*.26))),f2=ech(Math.max(-4.4,z+pas*(.35+m*.26))),e2=ech(Math.max(-4.4,z+pas*(.17+m*.26)));poly([U(1.1,e),U(4.6,f),U(4.6,f2),U(1.1,e2)],rgb(t,.25+.7*near))}
      }else{ // sacs de frappe
        for(const m of[.3,.7]){const s=ech(Math.max(-4.4,z+pas*m)),u=MUR-.22,xx=X(c*u,s),r=.17*L*s;x.strokeStyle=`rgba(190,195,204,${.6*near})`;x.lineWidth=Math.max(.6,.03*L*s);x.beginPath();x.moveTo(xx,Y(HAUT,s));x.lineTo(xx,Y(3.7,s));x.stroke();rond(xx-r,Y(3.7,s),r*2,2.3*L*s,r*.7,`rgba(${150*near+20|0},20,16,1)`);x.fillStyle=`rgba(255,255,255,${.7*near})`;x.fillRect(xx-r,Y(2.9,s),r*2,.12*L*s)}
      }
    }
    // rampes de lumière
    if(n%2===0)for(const c of[-.9,.9]){const e=ech(Math.max(-4.4,z+1)),f=ech(Math.max(-4.4,z+4.4));poly([[X(c-.16,e),Y(HAUT,e)],[X(c+.16,e),Y(HAUT,e)],[X(c+.16,f),Y(HAUT,f)],[X(c-.16,f),Y(HAUT,f)]],`rgba(255,240,236,${.2+.65*near})`)}
    // repères au sol, qui donnent la vitesse
    for(const u of[-.5,.5]){const e=ech(Math.max(-4.4,z)),f=ech(Math.max(-4.4,z+2.8));poly([[X(u-.025,e),Y(0,e)],[X(u+.025,e),Y(0,e)],[X(u+.025,f),Y(0,f)],[X(u-.025,f),Y(0,f)]],`rgba(255,255,255,${.5*near})`)}
    if(n%10===0&&z>-3)portique(z,near);
  }
  // lueur au fond
  g=x.createRadialGradient(W/2,hy,0,W/2,hy,W*.42);g.addColorStop(0,rgb(t,.75));g.addColorStop(.25,rgb(t,.28));g.addColorStop(1,rgb(t,0));x.fillStyle=g;x.fillRect(0,0,W,H);
}
function portique(z,near){
  const s=ech(z),u=MUR-.06,h=4.9,e=.95;
  x.globalAlpha=near;
  for(const c of[-1,1])poly([[X(c*u-.09,s),Y(0,s)],[X(c*u+.09,s),Y(0,s)],[X(c*u+.09,s),Y(h,s)],[X(c*u-.09,s),Y(h,s)]],'#d7dade');
  rond(X(-u,s),Y(h+e,s),2*u*L*s,e*L*s,.16*L*s,R);x.fillStyle='#fff';x.font=`${.7*L*s}px Anton`;x.textAlign='center';x.textBaseline='middle';x.fillText('BIG DEAL GYM',W/2,Y(h+e/2,s)+.03*L*s,3.3*L*s);x.globalAlpha=1;
}
function ombre(u,s,w){x.fillStyle='#0009';x.beginPath();x.ellipse(X(u,s),Y(0,s),w*L*s,w*.24*L*s,0,0,7);x.fill()}
function objet(o){
  const z=o.d-j.dist,s=ech(z),k=L*s,cx=X(o.u,s),by=Y(0,s);
  x.globalAlpha=borne((LOIN-z)/14,0,1)*(z<0?borne(1+z/3,0,1):1);
  x.lineJoin='round';x.strokeStyle='#f4f4f4';x.lineWidth=Math.max(1,.045*k);
  if(o.k==='disque'){
    ombre(o.u,s,.2);const y=Y(o.y,s),r=(o.kg===20?.31:o.kg===10?.27:.23)*k,w=Math.max(.22,Math.abs(Math.cos(j.t*3.2+o.d*.4)));
    x.save();x.translate(cx,y);x.scale(w,1);
    x.beginPath();x.arc(0,0,r,0,7);x.fillStyle='#ff2a1f';x.fill();x.stroke();
    x.beginPath();x.arc(0,0,r*.72,0,7);x.strokeStyle='#8f0d08';x.lineWidth=.05*k;x.stroke();
    x.fillStyle='#fff';if(z<34&&w>.4){x.font=`${r*.95}px Anton`;x.textAlign='center';x.textBaseline='middle';x.fillText(o.kg,0,r*.06)}else{x.beginPath();x.arc(0,0,r*.2,0,7);x.fill()}
    x.restore();
  }else if(o.k==='shaker'){
    ombre(o.u,s,.22);const y=Y(o.y+.08*Math.sin(j.t*5),s),w=.4*k,h=.72*k;
    const g=x.createRadialGradient(cx,y,0,cx,y,k*.8);g.addColorStop(0,'#ffffff88');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(cx-k,y-k,2*k,2*k);
    x.beginPath();x.moveTo(cx-w*.5,y-h*.35);x.lineTo(cx+w*.5,y-h*.35);x.lineTo(cx+w*.38,y+h*.5);x.lineTo(cx-w*.38,y+h*.5);x.closePath();x.fillStyle='#f4f4f4';x.fill();
    x.fillStyle=R;x.fillRect(cx-w*.44,y,w*.88,h*.3);rond(cx-w*.56,y-h*.5,w*1.12,h*.2,h*.07,'#17181a');rond(cx-w*.18,y-h*.66,w*.36,h*.2,h*.06,R);
  }else if(o.k==='barre'){
    x.fillStyle='#0009';x.beginPath();x.ellipse(W/2,by,1.75*k,.13*k,0,0,7);x.fill();
    const y=by-.36*k;rond(X(-1.6,s),y-.05*k,3.2*k,.1*k,.05*k,'#e2e5e9');
    for(const c of[-1,1])for(const [u,r,w,f] of[[1.18,.36,.16,'#2a2c31'],[1.36,.36,.16,'#c41610'],[1.52,.27,.11,'#2a2c31']]){rond(X(c*u,s)-w*k/2,y-r*k,w*k,2*r*k,.06*k,f);x.stroke()}
    // flèches : ici, on saute
    if(z<40){x.fillStyle='#fff';for(const u of[-.55,0,.55]){const X0=X(u,s),y0=y-.42*k-.08*k*Math.sin(j.t*8);x.beginPath();x.moveTo(X0-.15*k,y0);x.lineTo(X0,y0-.17*k);x.lineTo(X0+.15*k,y0);x.closePath();x.fill()}}
  }else if(o.k==='kettle'){
    ombre(o.u,s,.42);
    x.lineWidth=.17*k;x.strokeStyle='#f4f4f4';x.beginPath();x.moveTo(cx-.2*k,by-.6*k);x.bezierCurveTo(cx-.34*k,by-1.16*k,cx+.34*k,by-1.16*k,cx+.2*k,by-.6*k);x.stroke();
    x.beginPath();x.ellipse(cx,by-.38*k,.41*k,.39*k,0,0,7);x.fillStyle='#f4f4f4';x.fill();
    x.lineWidth=.1*k;x.strokeStyle='#33363c';x.beginPath();x.moveTo(cx-.2*k,by-.6*k);x.bezierCurveTo(cx-.34*k,by-1.16*k,cx+.34*k,by-1.16*k,cx+.2*k,by-.6*k);x.stroke();
    x.beginPath();x.ellipse(cx,by-.38*k,.37*k,.35*k,0,0,7);x.fillStyle='#33363c';x.fill();
    x.beginPath();x.ellipse(cx-.14*k,by-.52*k,.1*k,.06*k,-.6,0,7);x.fillStyle='#ffffff55';x.fill();
    x.fillStyle='#fff';x.font=`${.27*k}px Anton`;x.textAlign='center';x.textBaseline='middle';x.fillText('32',cx,by-.33*k);
  }else if(o.k==='box'){
    ombre(o.u,s,.52);const s2=ech(z+.9),k2=L*s2,h=.62,a=cx-.42*k,b=cx+.42*k,c=X(o.u,s2)-.42*k2,d=X(o.u,s2)+.42*k2,t1=Y(h,s),t2=Y(h,s2);
    poly([[a,t1],[b,t1],[d,t2],[c,t2]],'#e6bd84');x.beginPath();x.rect(a,t1,b-a,by-t1);x.fillStyle='#b9854a';x.fill();x.lineWidth=Math.max(1,.04*k);x.stroke();
    x.fillStyle='#2a1a0c';x.font=`${.3*k}px Anton`;x.textAlign='center';x.textBaseline='middle';x.fillText('BOX',cx,(t1+by)/2+.02*k);
  }else{ // pile de disques
    ombre(o.u,s,.46);let y=by;for(const [w,f] of[[.84,'#2f3238'],[.8,'#55595f'],[.84,'#2f3238'],[.74,'#55595f'],[.6,'#2f3238']]){y-=.18*k;rond(cx-w*k/2,y,w*k,.18*k,.07*k,f);x.lineWidth=Math.max(.8,.03*k);x.stroke()}
  }
  x.globalAlpha=1;
}
function gorille(){
  const e=L*1.32/260,cx=X(j.px,1),air=j.y*L,a=j.anim,co=j.saute?.55:Math.sin(a),re=j.saute?0:Math.abs(Math.cos(a))*7,pen=borne((j.voie-j.px)*.32,-.3,.3)+(j.choc>0?Math.sin(j.choc*26)*.12:0);
  x.fillStyle='#000a';x.beginPath();x.ellipse(cx,sol+4,L*.5*(1-j.y*.3),L*.12*(1-j.y*.3),0,0,7);x.fill();
  if(j.force>0){const g=x.createRadialGradient(cx,sol-air-L*.6,L*.1,cx,sol-air-L*.6,L*1.25);g.addColorStop(0,'#ff3a20dd');g.addColorStop(.5,'#ff1a0a66');g.addColorStop(1,'#f000');x.fillStyle=g;x.fillRect(cx-L*1.3,sol-air-L*2,L*2.6,L*2.7)}
  if(j.inv>0&&j.choc<=0&&Math.sin(j.inv*26)>0)x.globalAlpha=.45;
  x.save();x.translate(cx,sol-air-re*e);x.rotate(pen);x.scale(e,e);x.lineCap='round';x.lineJoin='round';
  const P='#25272b',G='#5b5f66';
  const jambe=c=>{const l=j.saute?26:Math.max(0,c*co)*40;return{l,d:p=>{p.moveTo(c*34,-82);p.quadraticCurveTo(c*48,-50-l*.4,c*42,-16-l)}}};
  const bras=c=>{const l=j.saute?46:-c*co*30;return p=>{p.moveTo(c*82,-158);p.quadraticCurveTo(c*132,-128-l*.3,c*112,-74-l)}};
  const dos=p=>{p.moveTo(-50,-72);p.bezierCurveTo(-70,-104,-104,-136,-90,-170);p.bezierCurveTo(-74,-202,-34,-198,0,-202);p.bezierCurveTo(34,-198,74,-202,90,-170);p.bezierCurveTo(104,-136,70,-104,50,-72);p.quadraticCurveTo(0,-52,-50,-72)};
  const tete=p=>{p.moveTo(-36,-190);p.bezierCurveTo(-48,-226,-30,-262,0,-268);p.bezierCurveTo(30,-262,48,-226,36,-190);p.quadraticCurveTo(0,-170,-36,-190)};
  const ligne=(f,w,c)=>{x.beginPath();f(x);x.lineWidth=w;x.strokeStyle=c;x.stroke()},plein=(f,c)=>{x.beginPath();f(x);x.fillStyle=c;x.fill()};
  const js=[jambe(-1),jambe(1)],bs=[bras(-1),bras(1)],or=(f)=>{for(const c of[-1,1]){x.beginPath();x.ellipse(c*41,-216,10,14,0,0,7);f()}};
  // liseré blanc, comme sur l'autocollant
  for(const q of js)ligne(q.d,56,'#fff');for(const b of bs)ligne(b,54,'#fff');ligne(dos,12,'#fff');ligne(tete,12,'#fff');or(()=>{x.lineWidth=12;x.strokeStyle='#fff';x.stroke()});
  js.forEach((q,i)=>{const c=i?1:-1;ligne(q.d,44,P);x.fillStyle=q.l>12?'#c9ccd1':G;x.beginPath();x.ellipse(c*42,-14-q.l,20,q.l>12?15:9,0,0,7);x.fill()});
  // short
  plein(p=>{p.moveTo(-58,-92);p.lineTo(58,-92);p.lineTo(62,-46);p.lineTo(8,-46);p.lineTo(0,-58);p.lineTo(-8,-46);p.lineTo(-62,-46);p.closePath()},'#0d0d0f');
  x.fillStyle='#fff';x.fillRect(-62,-88,5,40);x.fillRect(57,-88,5,40);
  plein(dos,P);
  for(const c of[-1,1])plein(p=>{p.moveTo(c*40,-190);p.quadraticCurveTo(c*78,-190,c*82,-160);p.quadraticCurveTo(c*70,-140,c*52,-150);p.closePath()},G);
  // débardeur
  plein(p=>{p.moveTo(-46,-193);p.lineTo(-24,-195);p.quadraticCurveTo(0,-166,24,-195);p.lineTo(46,-193);p.quadraticCurveTo(44,-158,70,-134);p.quadraticCurveTo(62,-106,56,-84);p.quadraticCurveTo(0,-68,-56,-84);p.quadraticCurveTo(-62,-106,-70,-134);p.quadraticCurveTo(-44,-158,-46,-193)},R);
  x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='36px Anton';x.fillText('BIG DEAL',0,-124,112);x.font='17px Anton';x.fillText('GYM',0,-98);
  bs.forEach((b,i)=>{ligne(b,42,P);const c=i?1:-1,l=j.saute?46:-c*co*30;x.fillStyle=G;x.beginPath();x.ellipse(c*112,-72-l,17,15,0,0,7);x.fill();ligne(p=>{p.moveTo(c*119,-97-l*.7);p.lineTo(c*116,-90-l*.76)},1,R);x.save();x.translate(c*117,-95-l*.76);x.rotate(c*.28);rond(-22,-8,44,15,5,R);x.restore()});
  or(()=>{x.fillStyle=G;x.fill()});plein(tete,P);
  // fourrure du crâne, puis bandeau noué
  plein(p=>{p.moveTo(-34,-222);p.bezierCurveTo(-34,-246,-20,-260,-4,-262);p.lineTo(-10,-246);p.lineTo(-2,-250);p.lineTo(0,-232);p.lineTo(6,-250);p.lineTo(14,-244);p.lineTo(10,-260);p.bezierCurveTo(26,-254,34,-240,34,-222);p.quadraticCurveTo(0,-212,-34,-222)},G);
  plein(p=>{p.moveTo(-32,-198);p.lineTo(-20,-186);p.lineTo(-12,-197);p.lineTo(0,-184);p.lineTo(12,-197);p.lineTo(20,-186);p.lineTo(32,-198);p.quadraticCurveTo(0,-206,-32,-198)},'#3d4046');
  const f=calme.matches?0:Math.sin(a*.9)*6;
  ligne(p=>{p.moveTo(3,-217);p.quadraticCurveTo(12+f,-206,9+f,-190)},7,'#ff4a3d');ligne(p=>{p.moveTo(-3,-217);p.quadraticCurveTo(-12+f,-208,-14+f,-196)},7,'#ff4a3d');
  plein(p=>{p.moveTo(-41,-229);p.quadraticCurveTo(0,-218,41,-229);p.lineTo(41,-219);p.quadraticCurveTo(0,-207,-41,-219);p.closePath()},R);
  x.beginPath();x.arc(0,-218,6,0,7);x.fillStyle='#ff4a3d';x.fill();
  x.restore();x.globalAlpha=1;
}
function peindre(){
  x.setTransform(dpr,0,0,dpr,0,0);x.save();
  if(j.choc>.35&&!calme.matches)x.translate((Math.random()-.5)*10,(Math.random()-.5)*8);
  salle();
  let pose=false;for(let i=j.obj.length-1;i>=0;i--){const o=j.obj[i];if(!pose&&o.d<j.dist-.1){gorille();pose=true}if(!o.pris&&o.d-j.dist<LOIN)objet(o)}
  if(!pose)gorille();
  const vite=j.force>0||j.v>17;if(vite&&!calme.matches){x.strokeStyle='#ffffff40';x.lineWidth=2;for(let i=0;i<12;i++){const a=i*2.399+Math.floor(j.t*14)*1.7,r=W*(.42+(i%4)*.09);x.beginPath();x.moveTo(W/2+Math.cos(a)*r,hy+Math.sin(a)*r*1.3);x.lineTo(W/2+Math.cos(a)*r*1.25,hy+Math.sin(a)*r*1.62);x.stroke()}}
  for(const e of j.eclats){x.globalAlpha=Math.min(1,e.t*3);x.fillStyle=e.c;x.beginPath();x.arc(e.x,e.y,4,0,7);x.fill()}
  x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
  for(const m of j.mots){x.globalAlpha=Math.min(1,m.t*2.5);x.font=`${Math.max(18,L*.25)}px Anton`;x.lineWidth=5;x.strokeStyle='#000';x.strokeText(m.s,m.x,m.y);x.fillStyle=m.c;x.fillText(m.s,m.x,m.y)}
  x.globalAlpha=1;x.restore();
}

/* ---------- affichage ---------- */
let minute=0;
function annonce(a,b){if(etat!=='joue')return;el('jgros').textContent=a;el('jpetit').textContent=b;const d=el('jannonce');d.classList.add('on');clearTimeout(minute);minute=setTimeout(()=>d.classList.remove('on'),1900)}
const ecrit=(id,t)=>{const e=el(id);if(e.textContent!==t)e.textContent=t};
function tableau(){
  ecrit('jkg',fmt(j.kg)+' kg');ecrit('jmult','×'+mult());el('jmult').hidden=mult()<2;
  const p=PHASES[j.phase];ecrit('jphase',j.mode==='defi'?fmt(j.dist)+' m':p.n);
  el('jptemps').parentNode.hidden=j.mode==='defi';el('jptemps').style.transform=`scaleX(${j.mode==='defi'?1:1-j.pt/p.d})`;
  el('jforce').style.transform=`scaleX(${j.jauge/100})`;el('jauge').classList.toggle('plein',j.force>0);
  el('jvies').hidden=j.mode!=='defi';ecrit('jvies','♥'.repeat(Math.max(0,j.vies)));
  const c=j.compte>0?String(Math.min(3,Math.ceil(j.compte))):'';ecrit('jcompte',c);
}
function image(t){
  boucle=0;if(!visible||etat==='pause'||etat==='fin')return;
  const dt=Math.min(.05,(t-avant)/1000||0);
  // téléphone lent : on baisse la finesse plutôt que la fluidité
  if(t-avant>26&&t-avant<200){if(++lent>50&&plafondDpr>1){plafondDpr-=.5;lent=0;mesurer()}}else if(lent>0)lent-=.5;
  avant=t;if(etat==='demo')pilote();avancer(dt);if(!j)return;
  peindre();if(etat==='joue')tableau();
  if(etat!=='fin'&&!(etat==='demo'&&calme.matches&&j.t>2.5))boucle=requestAnimationFrame(image);
}
function lancer(){if(!boucle&&visible){avant=performance.now();boucle=requestAnimationFrame(image)}}
async function eveil(on){try{if(on&&!verrou&&navigator.wakeLock){verrou=await navigator.wakeLock.request('screen');verrou.addEventListener('release',()=>verrou=null);if(etat!=='joue')verrou.release()}else if(!on&&verrou)verrou.release()}catch(e){verrou=null}}
function panneau(p){for(const i of['jpause','jfin'])el(i).hidden=i!==p;el('jhud').hidden=etat!=='joue'}
function demo(){
  etat='demo';piste.classList.remove('plein');document.getElementById('app').classList.remove('enjeu');panneau('');el('jannonce').classList.remove('on');eveil(false);
  j=neuf('cardio');j.compte=0;j.phase='rythme';j.v=13;mesurer();for(let i=0;i<90;i++){pilote();avancer(1/30)}
  for(const m of['cardio','defi']){const r=el('jr'+m);r.textContent=records[m]?'Meilleur : '+fmt(records[m])+' kg':r.dataset.t}
  lancer();
}
function jouer(mode){
  if(etat==='demo')history.pushState({jeu:1},'','#jeu');
  etat='joue';j=neuf(mode);piste.classList.add('plein');document.getElementById('app').classList.add('enjeu');panneau('');mesurer();tableau();eveil(true);cv.focus({preventScroll:true});lancer();
}
function pause(){if(etat!=='joue')return;etat='pause';panneau('jpause');eveil(false);el('jreprendre').focus()}
function reprendre(){etat='joue';panneau('');j.compte=3;avant=performance.now();eveil(true);cv.focus({preventScroll:true});lancer()}
function finir(){
  etat='fin';eveil(false);const bat=j.kg>records[j.mode];if(bat)records[j.mode]=j.kg;
  let eq='';for(const p of POIDS)if(j.kg>=p[0])eq=p[1];
  el('jfkg').textContent=fmt(j.kg)+' kg';el('jfeq').textContent=eq?'Tu as soulevé plus '+(/^un/.test(eq)?'qu’':'que ')+eq+'.':'Attrape plus de disques la prochaine fois.';
  el('jfm').textContent=fmt(j.dist)+' m';el('jfs').textContent=j.mieux;el('jfrec').hidden=!bat||!j.kg;panneau('jfin');el('jrejouer').focus();
}
const quitter=()=>history.back();
addEventListener('popstate',()=>{if(etat!=='demo')demo()});
el('jcardio').onclick=()=>jouer('cardio');el('jdefi').onclick=()=>jouer('defi');
el('jstop').onclick=pause;el('jreprendre').onclick=reprendre;el('jterminer').onclick=finir;el('jrejouer').onclick=()=>jouer(j.mode);el('jquitter').onclick=quitter;

// Toucher à gauche ou à droite : changer de couloir. Au milieu, ou glisser vers le haut : sauter.
let doigt=null;
cv.addEventListener('pointerdown',e=>{if(etat!=='joue')return;e.preventDefault();doigt={id:e.pointerId,x:e.clientX,y:e.clientY,fait:false}});
addEventListener('pointermove',e=>{if(!doigt||doigt.fait||e.pointerId!==doigt.id)return;const a=e.clientX-doigt.x,b=e.clientY-doigt.y;if(Math.hypot(a,b)<26)return;doigt.fait=true;if(Math.abs(a)>Math.abs(b))bouger(a>0?1:-1);else if(b<0)sauter()});
addEventListener('pointerup',e=>{if(!doigt||e.pointerId!==doigt.id)return;if(!doigt.fait&&etat==='joue'){const r=cv.getBoundingClientRect(),p=(doigt.x-r.left)/r.width;p<.36?bouger(-1):p>.64?bouger(1):sauter()}doigt=null});
addEventListener('pointercancel',()=>doigt=null);
addEventListener('keydown',e=>{if(etat!=='joue')return;const k=e.key;if(k==='ArrowLeft')bouger(-1);else if(k==='ArrowRight')bouger(1);else if(k==='ArrowUp'||(k===' '&&e.target===cv))sauter();else if(k==='Escape')pause();else return;e.preventDefault()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
addEventListener('resize',()=>{if(visible){mesurer();if(j)peindre()}});
window.Jeu={voir(on){if(on===visible)return;visible=on;if(on)demo();else{if(boucle)cancelAnimationFrame(boucle);boucle=0;if(etat!=='demo'){etat='demo';piste.classList.remove('plein');document.getElementById('app').classList.remove('enjeu');panneau('')}eveil(false)}},
  essai:()=>({etat,j})};
Jeu.voir(!el('jeu').hidden);
document.fonts&&document.fonts.ready.then(()=>{if(visible&&j)peindre()});
})();
