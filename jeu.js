// Big Deal Run : le gorille te poursuit dans la salle. Saute, baisse-toi, change de couloir.
// 3D avec three.js (jeu/three.js), chargée seulement à l'ouverture de l'onglet Jeu.
// Rien n'est enregistré : le meilleur score reste affiché tant que l'app est ouverte.
(()=>{
/* ---------- réglages ---------- */
const VIES=3,COULOIR=1.5,LOIN=78,SAUT=5.7,POIDS_=13.6,GLISSE=.78;
// Le jeu alterne ces allures. v multiplie la vitesse, d est la durée en secondes.
const ALLURES=[
  {n:'Rythme',c:'Tiens l’allure',v:1,d:35},
  {n:'Sprint',c:'Le gorille accélère !',v:1.24,d:16},
  {n:'Souffle',c:'Il ralentit, respire',v:.8,d:16}];
const vitesse=t=>Math.min(19,9.5+t*.055),ecart=t=>Math.max(1.02,1.85-t*.006);
// h : hauteur à sauter ; bas : il faut se baisser ; mur : il faut changer de couloir ; tout : prend les trois couloirs
const OBST={barre:{h:.42,tout:1},banc:{h:.46},box:{h:.6},portique:{bas:1,tout:1},sac:{bas:1},halteres:{mur:1},tapis:{mur:1},pile:{mur:1}};
const BONUS={shaker:'Shaker : +1 vie',turbo:'Turbo : fonce dans tout',aimant:'Aimant à disques',ceinture:'Ceinture : un choc gratuit'};
const POIDS=[[180,'un gorille'],[500,'un cheval'],[1200,'une petite voiture'],[5000,'un éléphant'],[12000,'un bus'],[30000,'une baleine'],[70000,'un avion de ligne']];

const el=id=>document.getElementById(id),piste=el('piste'),cv=el('jc'),calme=matchMedia('(prefers-reduced-motion:reduce)');
const fmt=n=>Math.round(n).toLocaleString('fr-CH').replace(/[’']/g,' '),pick=a=>a[Math.random()*a.length|0],borne=(v,a,b)=>Math.max(a,Math.min(b,v)),doux=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
let T=null,R=null,S=null,C=null,monde=null,coureur=null,gor=null,soleil=null,W=1,H=1;
let j=null,etat='demo',visible=false,boucle=0,avant=0,lent=0,qualite=0,verrou=null,record=0,chargement=null;

/* ---------- partie ---------- */
function neuf(){return{t:0,dist:0,v:6,voie:0,px:0,y:0,vy:0,saute:false,glisse:0,gl:0,kg:0,serie:0,mieux:0,vies:VIES,inv:0,choc:0,turbo:0,aimant:0,ceinture:false,obj:[],prochain:30,libre:0,rang:0,bonus:8,al:0,at:0,compte:3.2,phi:0,psi:0,gx:0,gz:2.2,pris:0,appris:{},cam:0}}
function rangee(){
  const d=j.prochain,g=ecart(j.t)*(j.al===2?1.2:1),n=++j.rang,dur=borne(j.t/90,0,1);
  j.libre=borne(j.libre+pick([-1,0,1]),-1,1);
  const r=Math.random();let geste='';
  const pose=(k,u)=>j.obj.push({k,d,u});
  if(n>1&&(r<.2||n===2)){pose('barre',0);geste='haut'}
  else if(n>1&&(r<.4||n===4)){pose('portique',0);geste='bas'}
  else{
    const autres=[-1,0,1].filter(u=>u!==j.libre);
    if(Math.random()>.35+dur*.45)autres.splice(Math.random()*2|0,1);
    for(const u of autres)pose(pick(['halteres','tapis','pile','box','banc','sac']),u);
    // plus tard, le couloir libre demande aussi un geste
    if(autres.length===2&&n>8&&Math.random()<.25+dur*.35){const k=pick(['box','banc','sac']);pose(k,j.libre);geste=OBST[k].bas?'bas':'haut'}
  }
  if(j.t-j.bonus>15&&n>4&&!geste){j.bonus=j.t;const l=['turbo','aimant','ceinture'];if(j.vies<VIES)l.push('shaker','shaker','shaker');j.obj.push({k:pick(l),d,u:j.libre,y:.95,b:1})}
  else{const kg=pick([5,10,10,20]);for(let i=0;i<5;i++){const e=i-2;j.obj.push({k:'disque',d:d+e*1.9,u:j.libre,kg,y:geste==='haut'?.75+1.05*(1-e*e/5):geste==='bas'?(Math.abs(e)<2?.42:.7):.8})}}
  j.obj.sort((a,b)=>a.d-b.d);j.prochain+=g*vitesse(j.t)*ALLURES[j.al].v;
}
const vibre=n=>{if(etat==='joue'&&navigator.vibrate)navigator.vibrate(n)};
const bouger=s=>{if(j&&!j.pris)j.voie=borne(j.voie+s,-1,1)};
function sauter(){if(j&&!j.pris&&!j.saute){j.saute=true;j.vy=SAUT;j.glisse=0}}
function baisser(){if(!j||j.pris)return;if(j.saute)j.vy=Math.min(j.vy,-9);j.glisse=GLISSE}
function avancer(dt){
  if(j.compte>0){j.compte-=dt;j.phi+=dt*5;j.psi+=dt*3;j.dist+=dt*2.2;for(const o of j.obj)o.d+=dt*2.2;j.prochain+=dt*2.2;return}
  if(j.pris){j.pris+=dt;j.v=doux(j.v,0,3.2,dt);j.dist+=j.v*dt;j.gz=doux(j.gz,.75,6,dt);j.gx=doux(j.gx,j.px,8,dt);j.phi+=j.v*dt*1.4;j.psi+=dt*(3+j.v*.5);j.y=Math.max(0,j.y-3*dt);if(j.pris>1.5)finir();return}
  const A=ALLURES[j.al];j.t+=dt;j.at+=dt;
  if(j.at>A.d){j.at=0;j.al=(j.al+1)%3;annonce(ALLURES[j.al].n,ALLURES[j.al].c);vibre(j.al===1?[60,60,60]:60)}
  j.v=doux(j.v,vitesse(j.t)*A.v*(j.turbo>0?1.3:1)*(j.choc>0?.5:1),2.4,dt);
  j.dist+=j.v*dt;j.phi+=dt*(6.2+j.v*.42);j.psi+=dt*(4.4+j.v*.34);
  j.px=doux(j.px,j.voie,13,dt);j.gx=doux(j.gx,j.px,4.5,dt);
  if(j.saute){j.y+=j.vy*dt;j.vy-=POIDS_*dt;if(j.y<=0){j.y=0;j.saute=false}}else if(j.glisse>0)j.glisse-=dt;
  j.gl=doux(j.gl,j.glisse>0&&!j.saute?1:0,16,dt);
  j.choc=Math.max(0,j.choc-dt);j.inv=Math.max(0,j.inv-dt);j.turbo=Math.max(0,j.turbo-dt);j.aimant=Math.max(0,j.aimant-dt);
  // plus tu perds de vies, plus il est près
  j.gz=doux(j.gz,[1,2.45,3.25,4.2][j.vies]+(j.turbo>0?1.6:0)-(j.al===1?.25:0),1.6,dt);
  while(j.prochain<j.dist+LOIN+10)rangee();
  for(const o of j.obj){
    if(o.pris)continue;const z=o.d-j.dist;
    if(o.k==='disque'&&j.aimant>0&&z<9&&z>-.5){o.u=doux(o.u,j.px,9,dt);o.y=doux(o.y,j.y+.9,9,dt)}
    const q=OBST[o.k];if(z>(q?.45:.7)||z<(q?-.12:-.45))continue; // indulgent quand on se rabat juste après un obstacle
    if(!(q&&q.tout)&&Math.abs(j.px-o.u)>(q?.46:.6))continue;
    if(o.k==='disque'){const c=j.y+(j.gl>.5?.45:.95);if(Math.abs(o.y-c)<.8){o.pris=1;prendre(o)}}
    else if(o.b){o.pris=1;bonus(o.k)}
    else if(q.mur||(q.bas?j.glisse<=0||j.saute&&j.y>.25:j.y<q.h))heurter(o);
  }
  j.obj=j.obj.filter(o=>o.d-j.dist>-9||(retirer(o),false));
}
const mult=()=>Math.min(5,1+(j.serie/15|0));
function prendre(o){j.serie++;j.mieux=Math.max(j.mieux,j.serie);j.kg+=o.kg*mult();plus('+'+o.kg*mult()+' kg')}
function bonus(k){vibre(30);
  if(k==='shaker')j.vies=Math.min(VIES,j.vies+1);else if(k==='turbo'){j.turbo=5;j.inv=Math.max(j.inv,5.4)}else if(k==='aimant')j.aimant=9;else j.ceinture=true;
  const[a,b]=BONUS[k].split(' : ');annonce(a,b||'Ils viennent à toi')}
function heurter(o){
  if(j.turbo>0||j.inv>0&&j.turbo<=0&&o.vole){return}
  if(j.turbo>0){o.pris=1;return}
  if(j.inv>0)return;
  if(j.ceinture){j.ceinture=false;j.inv=1.4;annonce('Protégé','Ta ceinture a encaissé');vibre(60);return}
  o.vole=.001;j.vies--;j.serie=0;j.choc=.8;j.inv=1.8;vibre(140);
  if(j.vies<=0){if(etat==='demo'){j.vies=VIES;return}j.pris=.001;for(const q of j.obj)if(q.d-j.dist<14)retirer(q);j.obj=j.obj.filter(q=>q.d-j.dist>=14);annonce('Attrapé !','')}
  else annonce(j.vies===1?'Dernière vie':'Il se rapproche',j.vies===1?'Il est juste derrière toi':'Encore '+j.vies+' vies');
}
// la démonstration de l'accueil se joue toute seule
function pilote(){
  if(j.compte>0||j.pris)return;const p=j.obj.find(o=>OBST[o.k]&&o.d-j.dist>-.15);if(!p)return;
  const z=p.d-j.dist,rang=j.obj.filter(o=>o.d===p.d&&OBST[o.k]),but=j.obj.find(o=>!OBST[o.k]&&!o.pris&&o.d>j.dist+.2&&Math.abs(o.d-p.d)<5);
  if(!OBST[p.k].tout){const ok=u=>{const o=rang.find(o=>o.u===u);return!o||!OBST[o.k].mur};let u=but&&ok(Math.round(but.u))?Math.round(but.u):j.voie;if(!ok(u))u=[0,-1,1].find(ok);if(u<j.voie)bouger(-1);else if(u>j.voie)bouger(1)}
  const la=rang.find(o=>OBST[o.k].tout||o.u===j.voie);if(!la)return;const q=OBST[la.k];
  if(q.h&&z<j.v*.40&&z>j.v*.2)sauter();if(q.bas&&z<j.v*.28&&j.glisse<.3&&!j.saute)baisser();
}

/* ---------- 3D : matières et objets ---------- */
let M={},modeles={},reserve={},segs=[],solTex=null,coquilles=[],fleches=null;
function toile(w,h,f,rep){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping}return t}
const grain=(x,w,h,n,a)=>{for(let i=0;i<n;i++){const g=Math.random()*255|0;x.fillStyle=`rgba(${g},${g},${g},${a*Math.random()})`;x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2.2,1+Math.random()*2.2)}};
function matieres(){
  const m=(c,r,me,o)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:me,...o});
  M={noir:m('#17181a',.62,.1),caout:m('#101113',.85,0),acier:m('#c9ccd2',.26,1),fonce:m('#3a3d43',.42,.75),rouge:m('#d3140c',.42,.05),cuir:m('#b3110b',.5,0),blanc:m('#f1f1f1',.5,0),
    neon:new T.MeshBasicMaterial({color:'#ff2a1c'}),lampe:new T.MeshBasicMaterial({color:'#fff3ea'}),miroir:m('#aeb8c4',.06,1),ecran:new T.MeshBasicMaterial({color:'#ff5a46'})};
  const bois=toile(256,256,(x,w,h)=>{x.fillStyle='#c4935a';x.fillRect(0,0,w,h);for(let i=0;i<90;i++){x.strokeStyle=`rgba(${90+Math.random()*50|0},55,20,${.08+Math.random()*.2})`;x.lineWidth=1+Math.random()*2;const y=Math.random()*h;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(80,y+Math.random()*14-7,170,y+Math.random()*14-7,w,y);x.stroke()}x.fillStyle='#1a1009';x.font='74px Anton';x.textAlign='center';x.textBaseline='middle';x.fillText('BIG DEAL',w/2,h/2+4,220)});
  M.bois=m('#ffffff',.7,0,{map:bois});
  const brique=toile(512,512,(x,w,h)=>{x.fillStyle='#1d1c1e';x.fillRect(0,0,w,h);for(let r=0;r<16;r++)for(let c=-1;c<8;c++){const g=44+Math.random()*20|0;x.fillStyle=`rgb(${g+5},${g},${g+1})`;x.fillRect(c*64+(r%2)*32+2,r*32+2,60,28)}grain(x,w,h,9000,.16)},1);
  M.mur=m('#ffffff',.88,0,{map:brique,bumpMap:brique,bumpScale:2});
  M.plafond=m('#1b1b1e',.95,0);
  const disque=toile(256,256,(x,w,h)=>{x.fillStyle='#d3140c';x.fillRect(0,0,w,h);x.strokeStyle='#8d0c07';x.lineWidth=7;x.beginPath();x.arc(128,128,112,0,7);x.stroke();x.beginPath();x.arc(128,128,52,0,7);x.stroke();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='42px Anton';x.fillText('BIG DEAL',128,50,130);x.fillText('GYM',128,208);x.fillStyle='#cfd2d8';x.beginPath();x.arc(128,128,34,0,7);x.fill();x.fillStyle='#111';x.beginPath();x.arc(128,128,19,0,7);x.fill()});
  M.disque=m('#ffffff',.45,.05,{map:disque,emissive:'#ff1a10',emissiveIntensity:.35,emissiveMap:disque});M.plaque=m('#ffffff',.5,.05,{map:disque});
  const pan=toile(1024,160,(x,w,h)=>{x.fillStyle='#d3140c';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='118px Anton';x.textAlign='center';x.textBaseline='middle';x.fillText('BIG DEAL GYM',w/2,h/2+6)});
  M.panneau=new T.MeshStandardMaterial({map:pan,emissive:'#ffffff',emissiveMap:pan,emissiveIntensity:.55,roughness:.5});
  const tl=new T.TextureLoader(),mu=tl.load('images/mural.webp'),lo=tl.load('images/logo.webp');mu.colorSpace=lo.colorSpace=T.SRGBColorSpace;
  M.mural=m('#ffffff',.85,0,{map:mu,emissive:'#ffffff',emissiveMap:mu,emissiveIntensity:.35});M.logo=new T.MeshBasicMaterial({map:lo,transparent:true});
  const halo=toile(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
  M.flaque=new T.MeshBasicMaterial({map:halo,color:'#ffd9c8',transparent:true,opacity:.1,blending:T.AdditiveBlending,depthWrite:false});
  M.lueur=new T.MeshBasicMaterial({map:halo,color:'#ff2413',transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
  solTex=toile(1024,1024,(x,w,h)=>{x.fillStyle='#3d3e42';x.fillRect(0,0,w,h);grain(x,w,h,52000,.22);for(let i=0;i<1500;i++){x.fillStyle=Math.random()<.35?'rgba(200,30,22,.55)':'rgba(190,195,204,.35)';x.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*3,2+Math.random()*3)}
    // une image couvre 7,2 m de large et 7,2 m de long
    const u=v=>(v+3.6)/7.2*w;x.fillStyle='#e8e8ea';for(const c of[-.75,.75])for(const y of[0,.5])x.fillRect(u(c)-5,y*h+40,10,h*.27);x.fillStyle='#d3140c';for(const c of[-2.45,2.45])x.fillRect(u(c)-10,0,20,h);x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=3;x.strokeRect(0,0,w,h)},1);
  solTex.repeat.set(1,120/7.2);
}
// assemble des formes en un seul maillage par matière
function objet(liste){
  const g=new T.Group(),par=new Map();
  for(const[geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0]of liste){const a=geo.index?geo.toNonIndexed():geo.clone();for(const k in a.attributes)if(!['position','normal','uv'].includes(k))a.deleteAttribute(k);a.clearGroups();
    a.rotateX(rx);a.rotateY(ry);a.rotateZ(rz);a.translate(x,y,z);par.has(mat)||par.set(mat,[]);par.get(mat).push(a)}
  for(const[mat,l]of par){const m=new T.Mesh(T.mergeGeometries(l),M[mat]);m.castShadow=!['neon','lampe','flaque','lueur','ecran','logo'].includes(mat);m.receiveShadow=true;g.add(m)}
  return g;
}
const boite=(a,b,c,r=.02)=>new T.RoundedBoxGeometry(a,b,c,2,Math.min(r,a/2.1,b/2.1,c/2.1)),cyl=(r,l,n=20,r2=r)=>new T.CylinderGeometry(r,r2,l,n);
function poids(r,e){ // profil d'un vrai disque : bord épais, creux, moyeu
  const p=[[.025,-.5],[r*.3,-.5],[r*.34,-.28],[r*.78,-.28],[r*.82,-.5],[r*.97,-.5],[r,-.36],[r,.36],[r*.97,.5],[r*.82,.5],[r*.78,.28],[r*.34,.28],[r*.3,.5],[.025,.5]].map(q=>new T.Vector2(q[0],q[1]*e));return new T.LatheGeometry(p,36)}
function fabriquer(){
  const q=Math.PI/2,face=(r,e)=>{const g=cyl(r,e,36);return g};
  // disque à ramasser : une seule matière pour aller vite
  const l=poids(.31,.085).toNonIndexed(),uv=l.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,.03,.03);
  const f=face(.300,.0875).toNonIndexed();for(const g of[l,f])g.clearGroups();const d=T.mergeGeometries([l,f]);d.rotateX(q);
  const dm=new T.Group(),mm=new T.Mesh(d,M.disque);mm.castShadow=true;dm.add(mm);modeles.disque=dm;
  const barreA=(y,L)=>{const a=[[cyl(.016,L,14),'acier',0,y,0,0,0,q]];for(const s of[-1,1]){a.push([cyl(.027,.42,16),'acier',s*(L/2-.2),y,0,0,0,q],[poids(.225,.07),'plaque',s*(L/2-.36),y,0,0,0,q],[poids(.225,.07),'noir',s*(L/2-.28),y,0,0,0,q],[poids(.17,.05),'noir',s*(L/2-.21),y,0,0,0,q],[cyl(.045,.04,16),'fonce',s*(L/2-.16),y,0,0,0,q])}return a};
  modeles.barre=objet([...barreA(.225,4.9),[boite(1.1,.05,.6),'caout',-1.95,.025,0],[boite(1.1,.05,.6),'caout',1.95,.025,0]]);
  modeles.portique=objet([...barreA(1.30,4.9),...[-2.32,2.32].flatMap(x=>[[boite(.09,2.5,.09),'noir',x*1.0,1.25,.16],[boite(.09,2.5,.09),'noir',x,1.25,-.55],[boite(.1,.08,1.1),'noir',x,.04,-.2],[boite(.05,.14,.2),'rouge',x,1.24,.08]]),[boite(4.75,.12,.1),'noir',0,2.48,.16],[boite(4.75,.12,.1),'noir',0,2.48,-.55],[new T.PlaneGeometry(2.6,.4),'panneau',0,2.15,.2],[cyl(.045,2.9,16),'cuir',0,1.30,0,0,0,q]]);
  modeles.banc=objet([[boite(.34,.09,1.15,.04),'cuir',0,.42,0],[boite(.06,.36,.06),'fonce',0,.2,.42],[boite(.06,.36,.06),'fonce',0,.2,-.42],[boite(.62,.05,.07),'fonce',0,.03,.45],[boite(.62,.05,.07),'fonce',0,.03,-.45],[boite(.05,.05,.9),'fonce',0,.33,0]]);
  modeles.box=objet([[boite(1.02,.58,.72,.015),'bois',0,.29,0]]);
  const sac=[[cyl(.19,1.25,28),'cuir',0,1.68,0],[cyl(.193,.1,28),'blanc',0,2.0,0],[cyl(.193,.1,28),'noir',0,1.13,0],[cyl(.193,.1,28),'noir',0,2.27,0],[cyl(.03,.14,10),'acier',0,2.62,0]];for(let i=0;i<4;i++)sac.push([cyl(.008,.38,6),'acier',Math.cos(i*q)*.08,2.46,Math.sin(i*q)*.08,Math.sin(i*q)*-.42,0,Math.cos(i*q)*.42]);sac.push([cyl(.014,1.9,8),'acier',0,3.6,0]);modeles.sac=objet(sac);
  const halt=(x,y,z,s=1)=>[[cyl(.016*s,.3*s,8),'acier',x,y,z,q],[cyl(.07*s,.1*s,6),'noir',x,y,z-.14*s,q],[cyl(.07*s,.1*s,6),'noir',x,y,z+.14*s,q]];
  const h=[[boite(.07,1.15,.5),'noir',-.55,.57,0],[boite(.07,1.15,.5),'noir',.55,.57,0]];for(const y of[.28,.62,.96]){h.push([boite(1.1,.04,.42),'fonce',0,y,0,.18]);for(let i=0;i<5;i++)h.push(...halt(-.42+i*.21,y+.11,.02,1.1))}h.push([boite(1.17,.14,.03),'rouge',0,1.14,.24]);modeles.halteres=objet(h);
  modeles.tapis=objet([[boite(.86,.17,1.7,.05),'noir',0,.12,0],[boite(.54,.02,1.5),'caout',0,.21,.02],[boite(.1,.03,1.6),'fonce',-.35,.22,0],[boite(.1,.03,1.6),'fonce',.35,.22,0],[boite(.07,1.2,.09),'fonce',-.38,.75,-.68,-.12],[boite(.07,1.2,.09),'fonce',.38,.75,-.68,-.12],[boite(.86,.42,.08,.04),'noir',0,1.40,-.74,-.3],[boite(.5,.24,.02),'ecran',0,1.42,-.69,-.3],[boite(.05,.05,.6),'caout',-.38,1.12,-.42],[boite(.05,.05,.6),'caout',.38,1.12,-.42]]);
  const p=[];let y=0;[[.40,.13,'noir'],[.40,.13,'rouge'],[.40,.13,'noir'],[.38,.12,'fonce'],[.40,.13,'noir'],[.36,.11,'rouge'],[.33,.1,'noir'],[.27,.09,'fonce']].forEach(([r,e,m],i)=>{p.push([poids(r,e),m,Math.sin(i*2.4)*.03,y+e/2,Math.cos(i*2.4)*.03]);y+=e});p.push([cyl(.028,y+.12,12),'acier',0,(y+.12)/2,0]);modeles.pile=objet(p);
  // bonus
  const au=[new T.PlaneGeometry(1.5,1.5),'lueur',0,0,-.05];
  modeles.shaker=objet([[cyl(.13,.36,24,.105),'blanc',0,0,0],[cyl(.134,.12,24,.128),'rouge',0,-.02,0],[cyl(.14,.09,24),'noir',0,.22,0],[cyl(.05,.08,14),'rouge',.05,.29,0],au]);
  modeles.turbo=objet([[cyl(.12,.36,24),'noir',0,0,0],[cyl(.123,.2,24),'rouge',0,0,0],[cyl(.105,.03,24),'acier',0,.195,0],[cyl(.105,.03,24),'acier',0,-.195,0],au]);
  modeles.aimant=objet([[new T.TorusGeometry(.17,.06,14,24,Math.PI),'rouge',0,.03,0],[cyl(.06,.13,16),'rouge',-.17,-.03,0],[cyl(.06,.13,16),'rouge',.17,-.03,0],[cyl(.062,.09,16),'acier',-.17,-.13,0],[cyl(.062,.09,16),'acier',.17,-.13,0],au]);
  modeles.ceinture=objet([[new T.CylinderGeometry(.24,.24,.17,30,1,true),'cuir',0,0,0],[new T.CylinderGeometry(.225,.225,.17,30,1,true),'noir',0,0,0],[boite(.14,.13,.04),'acier',0,0,.245],au]);
  M.cuir.side=T.DoubleSide;
}
function decor(){
  const L=12,h=4.7,X=3.6,q=Math.PI/2,base=()=>{const a=[];for(const s of[-1,1]){a.push([new T.PlaneGeometry(L,h),'mur',s*X,h/2,0,0,-s*q],[boite(.06,.18,L),'noir',s*(X-.03),.09,0],[boite(.04,.05,L),'neon',s*(X-.03),.22,0],[boite(.22,.22,L),'fonce',s*(X-.25),h-.3,0])}
    for(const z of[-3,3])for(const x of[-1.25,1.25])a.push([boite(.22,.06,2.6),'lampe',x,h-.35,z],[boite(.3,.05,2.7),'noir',x,h-.30,z],[new T.PlaneGeometry(3.2,6),'flaque',x,.012,z,-q]);
    a.push([boite(X*2,.24,.2),'fonce',0,h-.12,-L/2],[new T.PlaneGeometry(X*2,L),'plafond',0,h,0,q]);return a};
  const uvMur=g=>g; // la brique est étirée ici, puis répétée par la texture
  const miroirs=(s,a)=>{for(const z of[-3.9,-1.3,1.3,3.9])a.push([boite(.03,2.5,2.4),'miroir',s*(X-.02),1.85,z]);a.push([boite(.05,.06,10.6),'neon',s*(X-.03),3.2,0])};
  const rac=(s,a)=>{for(const z of[-3,3]){for(const y of[.5,.95,1.4]){a.push([boite(.4,.05,4.6),'fonce',s*(X-.28),y,z,0,0,s*.2]);for(let i=0;i<11;i++)a.push([cyl(.075,.09,6),'noir',s*(X-.2),y+.1,z-2+i*.4,0,0,q],[cyl(.075,.09,6),i%3?'noir':'rouge',s*(X-.44),y+.07,z-2+i*.4,0,0,q],[cyl(.016,.2,6),'acier',s*(X-.32),y+.09,z-2+i*.4,0,0,q])}for(const e of[-2.3,2.3])a.push([boite(.45,1.6,.07),'noir',s*(X-.27),.8,z+e])}a.push([new T.PlaneGeometry(6.2,.97),'panneau',s*(X-.03),2.9,0,0,-s*q])};
  const mural=(s,a)=>{a.push([new T.PlaneGeometry(4.3,3.76),'mural',s*(X-.02),2.15,0,0,-s*q]);for(const z of[-4.2,4.2])a.push([boite(.05,3.4,.05),'neon',s*(X-.03),2.2,z])};
  const sacs=(s,a)=>{for(const z of[-4.2,-1.4,1.4,4.2])a.push([cyl(.2,1.3,22),'cuir',s*(X-.55),1.65,z],[cyl(.203,.12,22),'blanc',s*(X-.55),1.95,z],[cyl(.012,2.3,6),'acier',s*(X-.55),3.4,z]);a.push([boite(.1,.1,11),'fonce',s*(X-.55),h-.5,0])};
  const casiers=(s,a)=>{for(let i=0;i<12;i++){const z=-5.2+i*.95;a.push([boite(.4,2,.9,.02),i%4===1?'rouge':'noir',s*(X-.2),1.05,z],[boite(.02,.2,.03),'acier',s*(X-.42),1.15,z+.3],[boite(.012,.012,.5),'fonce',s*(X-.41),1.78,z],[boite(.012,.012,.5),'fonce',s*(X-.41),1.72,z])}a.push([boite(.04,.04,11),'neon',s*(X-.05),2.35,0])};
  const cages=(s,a)=>{for(const z of[-3,3]){for(const e of[-.6,.6])a.push([boite(.08,2.5,.08),'rouge',s*(X-.35),1.25,z+e],[boite(.08,2.5,.08),'rouge',s*(X-.85),1.25,z+e],[boite(.55,.08,.08),'rouge',s*(X-.6),2.46,z+e]);a.push([cyl(.02,2,10),'acier',s*(X-.85),1.45,z,q],[poids(.225,.07),'plaque',s*(X-.85),1.45,z-.8,q],[poids(.225,.07),'plaque',s*(X-.85),1.45,z+.8,q],[poids(.2,.06),'noir',s*(X-.85),1.45,z-.9,q],[poids(.2,.06),'noir',s*(X-.85),1.45,z+.9,q])}a.push([boite(.04,.05,10),'neon',s*(X-.03),3.1,0])};
  const var_=[[miroirs,rac],[rac,mural],[sacs,miroirs],[mural,casiers],[cages,sacs],[casiers,cages]].map(([g,d])=>{const a=base();g(-1,a);d(1,a);const o=objet(a);o.traverse(m=>{if(m.isMesh){m.castShadow=false;if(m.material===M.mur){const u=m.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*6,u.getY(i)*2.35)}}});return o});
  // des arches lumineuses de temps en temps
  const arche=objet([[boite(.2,4.2,.2),'noir',-3.3,2.1,0],[boite(.2,4.2,.2),'noir',3.3,2.1,0],[boite(6.8,.95,.16,.05),'noir',0,3.75,0],[new T.PlaneGeometry(6,.9),'panneau',0,3.75,.09],[boite(.06,3.2,.06),'neon',-3.17,1.7,.08],[boite(.06,3.2,.06),'neon',3.17,1.7,.08]]);
  for(let i=0;i<8;i++){const g=new T.Group();g.add(var_[i%6].clone());if(i%4===2){const a=arche.clone();a.position.z=-5.5;g.add(a)}g.userData.i=i;monde.add(g);segs.push(g)}
  const sol=new T.Mesh(new T.PlaneGeometry(7.2,120),new T.MeshStandardMaterial({map:solTex,roughness:.62,metalness:0,envMapIntensity:.55}));sol.rotation.x=-q;sol.position.z=-48;sol.receiveShadow=true;S.add(sol);
  const fond=new T.Mesh(new T.PlaneGeometry(26,26),new T.MeshBasicMaterial({map:M.lueur.map,color:'#ff2a18',transparent:true,opacity:.6,fog:false,depthWrite:false,blending:T.AdditiveBlending}));fond.position.set(0,2.3,-84);S.add(fond);
}

/* ---------- 3D : personnages ---------- */
async function lire(nom,mat){
  const b=await(await fetch('jeu/'+nom+'.bin')).arrayBuffer(),h=new DataView(b).getUint32(0,true),E=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,h)));let o=4+h;const n=E.v,al=()=>{o+=(4-o%4)%4};
  const v=Float32Array.from(new Int16Array(b,o,n*3),x=>x/1e4);o+=n*6;al();const idx=new Uint16Array(b,o,E.i);o+=E.i*2;al();
  const pr=k=>{const a=new Uint8Array(b,o,k);o+=k;return a},N=new Int8Array(pr(n*3).slice().buffer),c8=pr(n*3),ex=pr(n),si=pr(n*4),sw=pr(n*4),c=new Float32Array(n*3),k=new T.Color();
  for(let i=0;i<n;i++){k.setRGB(c8[i*3]/255,c8[i*3+1]/255,c8[i*3+2]/255,T.SRGBColorSpace);k.toArray(c,i*3)}
  const g=new T.BufferGeometry(),A=(q,a,s,z)=>g.setAttribute(q,new T.BufferAttribute(a,s,z));A('position',v,3);A('normal',N,3,true);A('color',c,3);A('extra',ex.slice(),1,true);A('skinIndex',si.slice(),4);A('skinWeight',Float32Array.from(sw,x=>x/255),4);g.setIndex(new T.BufferAttribute(idx.slice(),1));
  if(nom==='coureur'){const uv=new Float32Array(n*2);for(let i=0;i<n;i++){const dos=N[i*3+2]>0;uv[i*2]=dos?v[i*3]/.34+.5:v[i*3]>0?1:0;uv[i*2+1]=(v[i*3+1]-1.02)/.36}A('uv',uv,2)}
  const os={},liste=E.os.map(([q,p,x])=>{const B=new T.Bone();B.name=q;os[q]=B;B.userData.p=x;if(p>=0){const P=E.os[p][2];B.position.set(x[0]-P[0],x[1]-P[1],x[2]-P[2]);os[E.os[p][0]].add(B)}else B.position.set(...x);return B});
  const m=new T.SkinnedMesh(g,mat);m.castShadow=true;m.frustumCulled=false;const grp=new T.Group();grp.add(liste[0]);grp.add(m);grp.updateMatrixWorld(true);const sk=new T.Skeleton(liste);m.bind(sk);
  return{g:grp,m,os,sk,base:os.bassin.position.clone()};
}
async function personnages(){
  const dos=toile(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over'}); // blanc : la couleur vient du maillage
  const txt=toile(512,512,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='150px Anton';x.fillText('BIG DEAL',w/2,h*.50,400);x.font='74px Anton';x.fillText('GYM',w/2,h*.70)});
  const mc=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,map:dos});
  mc.onBeforeCompile=s=>{s.uniforms.uTxt={value:txt};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float extra;varying float vEx;').replace('#include <begin_vertex>','#include <begin_vertex>\nvEx=extra;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uTxt;varying float vEx;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92),texture2D(uTxt,vMapUv).r*step(.5,vEx));')};
  const poil=c=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.78});m.onBeforeCompile=s=>{s.uniforms.uC={value:c};
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float extra;uniform float uC;varying vec3 vB;varying float vEx;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;vEx=extra;transformed+=(normal*.042*uC+vec3(0.,-.022,.028)*uC*uC)*extra;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uC;varying vec3 vB;varying float vEx;float ha(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}').replace('#include <color_fragment>','#include <color_fragment>\nvec3 q=vB*vec3(130.,95.,130.);float br=ha(floor(q)+7.),d=length(fract(q)-.5);if(uC>0.&&(vEx<.1||br<uC*.95||d>.75-uC*.35))discard;diffuseColor.rgb*=(.55+.75*uC)*(.75+.5*br);')};m.customProgramCacheKey=()=>'poil';return m};
  [coureur,gor]=await Promise.all([lire('coureur',mc),lire('gorille',poil(0))]);
  for(let i=1;i<=7;i++){const m=new T.SkinnedMesh(gor.m.geometry,poil(i/7));m.frustumCulled=false;m.bind(gor.sk,gor.m.bindMatrix);gor.g.add(m);coquilles.push(m)}
  for(const[p,a,b]of[[coureur,.95,.8],[gor,1.7,2]]){const m=new T.Mesh(new T.PlaneGeometry(a,b),new T.MeshBasicMaterial({map:M.flaque.map,color:0,transparent:true,opacity:.7,depthWrite:false}));m.rotation.x=-Math.PI/2;S.add(m);p.tache=m}
  gor.g.scale.setScalar(1.12);S.add(coureur.g,gor.g);
}
const BR=.49; // les bras sont modélisés écartés, on les ramène le long du corps
const mel=(a,b,k)=>a+(b-a)*k;
function plier(o,s,a){const t=-s*BR;o.quaternion.setFromAxisAngle(tmp.set(Math.cos(t),-Math.sin(t),0),a)}
let tmp;
function courir(){
  const o=coureur.os,p=j.phi,sn=Math.sin,cs=Math.cos,gl=j.gl,sa=j.saute?1:0,k=1-gl,amp=.62+borne((j.v-6)*.03,0,.4)*1;
  const ch=j.choc>0?sn(j.choc*20)*.25:0,tb=j.pris?borne(j.pris*1.6,0,1):0;
  j.air=(j.air||0)+(sa-(j.air||0))*.3;const air=j.air*k;
  for(const[c,s]of[['G',-1],['D',1]]){
    const f=p+(s>0?Math.PI:0),av=cs(f);
    let hanche=.22+amp*sn(f),genou=-(.22+1.55*Math.pow(Math.max(0,cs(f-.35)),1.3)),pied=-.15+.35*Math.max(0,-av);
    hanche=mel(hanche,s>0?1.35:.35,air);genou=mel(genou,s>0?-1.75:-1.5,air);
    hanche=mel(hanche,s>0?.62:1.0,gl);genou=mel(genou,s>0?-.08:-1.35,gl);pied=mel(pied,.25,gl);
    hanche=mel(hanche,.25,tb);genou=mel(genou,-.5,tb);
    o['cuisse'+c].rotation.set(hanche,0,s*.02);o['tibia'+c].rotation.set(genou,0,0);o['pied'+c].rotation.set(pied,0,0);
    let ep=-.1-(.75*amp+.1)*sn(f),co=1.55+.35*sn(f+.4);ep=mel(ep,s>0?-.5:.9,air);ep=mel(ep,s>0?-.9:.5,gl);co=mel(co,.7,gl);ep=mel(ep,2.5,tb);co=mel(co,.5,tb);
    o['bras'+c].rotation.set(ep,0,-s*(BR-.10-gl*.35-air*.25));plier(o['avant'+c],s,co);
  }
  const roul=borne((j.voie-j.px)*-.28,-.3,.3);
  o.bassin.rotation.set(mel(mel(-.10,.98,gl),-1.35,tb),sn(p)*.12*k,roul*.6+ch);o.dos.rotation.set(mel(-.07,.10,gl),-sn(p)*.12*k,0);o.torse.rotation.set(mel(-.08,-.25,gl),-sn(p)*.18*k,roul*.3);o.cou.rotation.set(mel(.12,-.35,gl)+tb*.6,sn(p)*.1*k,0);o.tete.rotation.set(mel(.08,-.3,gl),sn(p)*.08*k,0);
  // le pied le plus bas touche le sol
  o.bassin.position.copy(coureur.base);coureur.g.position.set(j.px*COULOIR,0,0);coureur.g.updateMatrixWorld(true);
  let bas=9;for(const n of['piedG','piedD','bassin'])bas=Math.min(bas,o[n].getWorldPosition(tmp).y-(n==='bassin'?.16:.085));
  o.bassin.position.y-=bas-.055*Math.abs(sn(p+.5))*k*(1-tb)-j.y;coureur.g.visible=!(j.inv>0&&j.turbo<=0&&j.choc<=0&&sn(j.inv*28)>.2&&!j.pris);
}
function galoper(){
  const o=gor.os,p=j.psi,sn=Math.sin,cs=Math.cos,s1=j.pris?borne((j.pris-.1)*2.2,0,1):0;
  for(const[c,s]of[['G',-1],['D',1]]){
    const a=p+s*.28,b=p+Math.PI*.95+s*.32;
    o['bras'+c].rotation.set(mel(.16+.62*sn(a),1.7+.2*sn(p*2),s1),0,s*.05+s*s1*.25);o['avant'+c].rotation.set(mel(.85*Math.max(0,cs(a)),.5,s1),0,0);o['main'+c].rotation.set(-.9*Math.max(0,cs(a+.3)),0,0);
    o['cuisse'+c].rotation.set(.12+.66*sn(b),0,s*.05);o['tibia'+c].rotation.set(-.85*Math.max(0,cs(b-.2)),0,0);o['pied'+c].rotation.set(.35*Math.max(0,-cs(b)),0,0);
  }
  o.bassin.rotation.set(.13*sn(p+.7)+s1*.5,0,borne((j.px-j.gx)*-.25,-.2,.2));o.dos.rotation.set(-.12*sn(p+.7),0,0);o.torse.rotation.set(-.12*sn(p+.4),0,0);o.cou.rotation.set(.08*sn(p),borne((j.gx-j.px)*.5,-.4,.4),0);o.tete.rotation.set(.06+.08*sn(p+1),0,0);
  o.bassin.position.copy(gor.base);gor.g.position.set(j.gx*COULOIR,0,j.gz);gor.g.updateMatrixWorld(true);
  let bas=9;for(const n of['piedG','piedD','mainG','mainD'])bas=Math.min(bas,o[n].getWorldPosition(tmp).y-(n[0]==='p'?.10:.16));
  o.bassin.position.y-=(bas-.10*Math.max(0,sn(p*1+2.2)))/1.12-s1*.1;
}

/* ---------- 3D : image ---------- */
function sortir(o){const k=o.k;const l=reserve[k]||(reserve[k]=[]);let g=l.pop();if(!g){g=modeles[k].clone();monde.add(g)}g.visible=true;o.g=g;return g}
function retirer(o){if(o.g){o.g.visible=false;reserve[o.k].push(o.g);o.g=null}}
function placer(dt){
  const t=j.t+j.phi*.02;
  for(const o of j.obj){const z=o.d-j.dist;if(z>LOIN||o.pris&&!OBST[o.k]){if(o.g)retirer(o);continue}
    const g=o.g||sortir(o);g.position.set(o.u*COULOIR,o.y||0,-z);
    if(o.k==='disque')g.rotation.y=t*2.4+o.d*.35;else if(o.b){g.position.y+=Math.sin(t*4)*.06;g.rotation.y=Math.sin(t*2)*.5}
    else if(o.k==='sac'){g.rotation.z=Math.sin(t*1.7+o.d)*.05}
    if(OBST[o.k]){ // en turbo, tout vole
      const tout=OBST[o.k].tout;
      if(j.turbo>0&&!o.vole&&z<.8&&z>-.4&&(tout||Math.abs(o.u-j.px)<.6)){o.vole=.001;j.kg+=20;vibre(30)}
      if(!o.vole&&z<.9-j.gz&&(tout||Math.abs(o.u-j.gx)<.75))o.vole=.001; // le gorille balaie tout sur son passage
      if(o.vole){o.vole+=dt;const w=o.vole,c=tout?(o.d%2<1?-1:1):(o.u-j.gx||.5)>0?1:-1;g.position.x+=c*w*7;g.position.y+=5*w-7*w*w;g.position.z-=6*w;g.rotation.set(-w*4,w*2,-c*w*6)}else if(o.k!=='sac')g.rotation.set(0,0,0);
    }
  }
  const L=12,n=segs.length,k=Math.floor(j.dist/L);
  for(const s of segs){let i=((s.userData.i-k)%n+n)%n;s.position.z=-(i*L-(j.dist-k*L))+L/2;}
  solTex.offset.y=(j.dist/7.2)%1;
  // flèche d'aide pour les premiers gestes
  const p=etat==='joue'&&j.rang<14&&j.obj.find(o=>OBST[o.k]&&OBST[o.k].tout&&o.d-j.dist>1);
  const q=p&&p.d-j.dist<j.v*1.15?(OBST[p.k].bas?'bas':'haut'):'';const f=el('jfl');if(f.dataset.s!==q){f.dataset.s=q;f.hidden=!q;if(q)el('jflt').textContent=q==='bas'?'Baisse-toi':'Saute'}
}
function rendre(dt){
  courir();galoper();placer(dt);
  const cx=j.px*COULOIR*.62,vib=j.choc>.35&&!calme.matches?.07:0;
  // au départ, la caméra part de tout près du gorille puis prend sa place
  j.cam=doux(j.cam,j.compte>1?0:1,2.2,dt||.016);const k=etat==='demo'?1:j.cam,pr=j.pris?borne(j.pris,0,1):0;
  C.position.set(mel(2.5,cx,k)+(Math.random()-.5)*vib+pr*1.6,mel(1.5,4.15,k)+(Math.random()-.5)*vib-pr*1.4,mel(4.9,7.5,k)-pr*1.5);C.lookAt(mel(-.3,cx,k),mel(.95,.95,k)-pr*.2,mel(-1,-4.6,k)+pr*4.2);
  coureur.tache.position.set(j.px*COULOIR,.02,.05);coureur.tache.material.opacity=.7/(1+j.y*1.5);coureur.tache.scale.set(1,1+j.gl,1);gor.tache.position.set(j.gx*COULOIR,.022,j.gz);
  soleil.target.position.set(j.px*.5,0,-3);R.render(S,C);
}
function mesurer(){
  const b=piste.getBoundingClientRect();if(!b.width||!R)return;W=b.width;H=b.height;
  R.setPixelRatio(Math.min([2,1.5,1.2,1][qualite],devicePixelRatio||1));R.setSize(W,H,false);C.aspect=W/H;C.fov=borne(2*Math.atan(.325/C.aspect)*180/Math.PI,40,70);C.updateProjectionMatrix();
}
function alleger(){ // téléphone lent : on enlève de la finesse, jamais de la fluidité
  if(qualite>=3)return;qualite++;coquilles.forEach((m,i)=>m.visible=qualite===1?i%2===0||i===6:qualite===2?i%3===0:false);
  if(qualite===3){soleil.castShadow=false}mesurer();
}
async function preparer(){
  T=await import('./jeu/three.js');tmp=new T.Vector3();
  await Promise.all([document.fonts.load('40px Anton')]).catch(()=>{});
  R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
  S=new T.Scene();S.background=new T.Color('#140807');S.fog=new T.Fog('#1a0807',20,LOIN);C=new T.PerspectiveCamera(60,1,.1,120);monde=new T.Group();S.add(monde);
  matieres();
  // reflets : une petite salle éclairée, vue une seule fois
  const E=new T.Scene(),bx=(w,h,d,x,y,z,c)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));m.position.set(x,y,z);E.add(m)};
  bx(20,12,40,0,0,0,'#1c1a1c');for(const x of[-3,3])for(const z of[-12,-4,4,12])bx(1.2,.2,5,x,5.6,z,new T.Color(9,8.4,8));bx(.2,1.2,30,-9.6,0,0,new T.Color(4,.25,.15));bx(.2,1.2,30,9.6,0,0,new T.Color(4,.25,.15));
  const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(E,.03).texture;S.environmentIntensity=.75;pm.dispose();
  S.add(new T.HemisphereLight('#fff1ea','#3a1512',.75));
  soleil=new T.DirectionalLight('#fff2e8',3);soleil.position.set(2.6,9,4.5);soleil.castShadow=true;soleil.shadow.mapSize.set(1024,1024);Object.assign(soleil.shadow.camera,{left:-6,right:6,top:14,bottom:-7,near:1,far:26});soleil.shadow.bias=-.0006;soleil.shadow.normalBias=.03;S.add(soleil,soleil.target);
  const contre=new T.DirectionalLight('#ff4a35',1.3);contre.position.set(-3,5,-3);S.add(contre);
  fabriquer();decor();await personnages();
}

/* ---------- affichage ---------- */
let minute=0;
function annonce(a,b){if(etat!=='joue')return;el('jgros').textContent=a;el('jpetit').textContent=b;const d=el('jannonce');d.classList.add('on');clearTimeout(minute);minute=setTimeout(()=>d.classList.remove('on'),1700)}
function plus(s){if(etat!=='joue')return;const e=el('jplus');e.textContent=s;e.style.left=50+j.px*22+'%';if(!calme.matches)e.animate([{opacity:1,transform:'translate(-50%,0)'},{opacity:1,transform:'translate(-50%,-26px)',offset:.6},{opacity:0,transform:'translate(-50%,-40px)'}],{duration:600})}
const ecrit=(id,t)=>{const e=el(id);if(e.textContent!==t)e.textContent=t};
function tableau(){
  ecrit('jm',fmt(j.dist)+' m');ecrit('jkg',fmt(j.kg)+' kg'+(mult()>1?'  ×'+mult():''));
  const A=ALLURES[j.al];ecrit('jphase',A.n);el('jptemps').style.transform=`scaleX(${Math.max(0,1-j.at/A.d)})`;
  el('jvies').dataset.n=j.vies;el('jvies').setAttribute('aria-label',j.vies+' vies');
  const b=j.turbo>0?['Turbo',j.turbo/5]:j.aimant>0?['Aimant',j.aimant/9]:j.ceinture?['Ceinture',1]:null;el('jbonus').hidden=!b;if(b){ecrit('jbn',b[0]);el('jbt').style.transform=`scaleX(${b[1]})`}
  ecrit('jcompte',j.compte>.2?String(Math.min(3,Math.ceil(j.compte))):'');
}
function image(t){
  boucle=0;if(!visible||etat==='pause'||etat==='fin'||!R)return;
  const e=t-avant,dt=Math.min(.05,e/1000||0);if(e>23&&e<250&&!(qualite>1&&e>31&&e<35.5)){if(++lent>70){lent=0;alleger()}}else if(lent>0)lent-=.7;
  avant=t;if(etat==='demo')pilote();avancer(dt);rendre(dt);if(etat==='joue')tableau();
  if(etat!=='fin'&&!(etat==='demo'&&calme.matches))boucle=requestAnimationFrame(image);
}
function lancer(){if(!boucle&&visible&&R&&!window.__pas){avant=performance.now();lent=0;boucle=requestAnimationFrame(image)}}
async function eveil(on){try{if(on&&!verrou&&navigator.wakeLock){verrou=await navigator.wakeLock.request('screen');verrou.addEventListener('release',()=>verrou=null);if(etat!=='joue')verrou.release()}else if(!on&&verrou)verrou.release()}catch(e){verrou=null}}
function panneau(p){for(const i of['jpause','jfin'])el(i).hidden=i!==p;el('jhud').hidden=etat!=='joue'}
function partie(){if(j)j.obj.forEach(retirer);j=neuf()}
const plein=on=>{piste.classList.toggle('plein',on);el('app').classList.toggle('enjeu',on)};
function demo(){
  etat='demo';plein(false);panneau('');el('jannonce').classList.remove('on');eveil(false);if(!R)return;
  partie();j.compte=0;j.v=11;j.vies=2;j.t=12;mesurer();for(let i=0;i<70;i++){pilote();avancer(1/30)}
  el('jrec').textContent=record?'Ton meilleur : '+fmt(record)+' m':'Trois vies, et il ne lâche rien.';lancer();
}
function jouer(){
  if(!R)return;if(etat==='demo')history.pushState({jeu:1},'','#jeu');
  etat='joue';partie();plein(true);panneau('');mesurer();tableau();eveil(true);cv.focus({preventScroll:true});lancer();
}
function pause(){if(etat!=='joue')return;etat='pause';panneau('jpause');eveil(false);el('jreprendre').focus()}
function reprendre(){etat='joue';if(!j.pris)j.compte=Math.max(j.compte,1);panneau('');eveil(true);cv.focus({preventScroll:true});lancer()}
function finir(){
  etat='fin';eveil(false);const bat=j.dist>record;if(bat)record=j.dist;let eq='';for(const p of POIDS)if(j.kg>=p[0])eq=p[1];
  el('jft').textContent=j.pris?'Le gorille t’a eu':'Partie terminée';el('jfm').textContent=fmt(j.dist)+' m';el('jfrec').hidden=!bat;
  el('jfkg').textContent=fmt(j.kg)+' kg';el('jfs').textContent=j.mieux;el('jfeq').textContent=eq?'Tu as ramassé plus lourd '+(/^un/.test(eq)?'qu’':'que ')+eq+'.':'';el('jannonce').classList.remove('on');panneau('jfin');el('jrejouer').focus();
}
addEventListener('popstate',()=>{if(etat!=='demo')demo()});
el('jgo').onclick=jouer;el('jstop').onclick=pause;el('jreprendre').onclick=reprendre;el('jterminer').onclick=finir;el('jrejouer').onclick=jouer;el('jquitter').onclick=()=>history.back();

// Glisser dans les quatre sens, ou toucher : côtés pour changer de couloir, milieu haut pour sauter, milieu bas pour se baisser.
let doigt=null;
cv.addEventListener('pointerdown',e=>{if(etat!=='joue')return;e.preventDefault();doigt={id:e.pointerId,x:e.clientX,y:e.clientY,fait:false}});
addEventListener('pointermove',e=>{if(!doigt||doigt.fait||e.pointerId!==doigt.id||etat!=='joue')return;const a=e.clientX-doigt.x,b=e.clientY-doigt.y;if(Math.hypot(a,b)<24)return;doigt.fait=true;if(Math.abs(a)>Math.abs(b))bouger(a>0?1:-1);else b<0?sauter():baisser()});
addEventListener('pointerup',e=>{if(!doigt||e.pointerId!==doigt.id)return;if(!doigt.fait&&etat==='joue'){const r=cv.getBoundingClientRect(),p=(doigt.x-r.left)/r.width,q=(doigt.y-r.top)/r.height;p<.33?bouger(-1):p>.67?bouger(1):q<.6?sauter():baisser()}doigt=null});
addEventListener('pointercancel',()=>doigt=null);
addEventListener('keydown',e=>{if(etat!=='joue')return;const k=e.key;if(k==='ArrowLeft')bouger(-1);else if(k==='ArrowRight')bouger(1);else if(k==='ArrowUp'||(k===' '&&e.target===cv))sauter();else if(k==='ArrowDown')baisser();else if(k==='Escape')pause();else return;e.preventDefault()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
addEventListener('resize',()=>{if(visible&&R){mesurer();if(j)rendre(0)}});
window.Jeu={
  voir(on){
    if(on===visible)return;visible=on;
    if(!on){if(boucle)cancelAnimationFrame(boucle);boucle=0;if(etat!=='demo'){etat='demo';plein(false);panneau('')}eveil(false);return}
    if(!chargement){chargement=preparer().then(()=>{el('jcharge').hidden=true;el('jgo').disabled=false;if(visible)demo()},e=>{console.error(e);chargement=null;R=null;el('jcharge').textContent='Le jeu 3D ne s’ouvre pas ici. Vérifie ta connexion, puis rouvre cet onglet.'})}
    else if(R)demo();
  },
  essai:()=>({etat,j,qualite}),pas(dt,robot){if(robot)pilote();avancer(dt);if(etat==='joue')tableau()},dessiner:()=>rendre(.05),info:()=>R.info.render};
Jeu.voir(!el('jeu').hidden);
})();
