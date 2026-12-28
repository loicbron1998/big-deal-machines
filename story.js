'use strict';
// Onglet Story : visuels PNG à fond transparent, dessinés sur le téléphone. Rien n'est envoyé ni enregistré.
{
const $=i=>document.getElementById(i),ROUGE='#e3120b',VIF='#ff4a3d',NOIR='#0b0b0c',W=1600;
const images={};let choix='p-decoupe',pret=null,blob=null,tour=0;
const image=src=>new Promise((ok,non)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=non;i.src=src});
const toile=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const police=(x,t)=>{x.font=`${t}px Anton, Impact, sans-serif`;x.textBaseline='middle'};
const pose=(x,im,cx,y,w)=>x.drawImage(im,cx-w/2,y,w,w*im.height/im.width);
const sous=()=>$('stexte').value.trim().toUpperCase();
const hasard=g=>()=>(g=(g*16807)%2147483647)/2147483647;
// texte centré, réduit s'il dépasse
function ecrire(x,t,cx,cy,max,taille,couleur,esp=0){let s=taille;x.letterSpacing=esp+'px';police(x,s);while(s>24&&x.measureText(t).width>max)police(x,s-=3);x.fillStyle=couleur;x.textAlign='center';x.fillText(t,cx+esp/2,cy+s*.04);x.letterSpacing='0px'}
// calque posé avec une ombre douce, pour rester lisible sur une photo claire ou sombre
function ombre(x,f,w,h,b=34,a='#000000b0'){const c=toile(w,h);f(c.getContext('2d'));x.save();x.shadowColor=a;x.shadowBlur=b;x.shadowOffsetY=8;x.drawImage(c,0,0);x.restore()}
const teinter=(im,k)=>{const c=toile(im.width,im.height),y=c.getContext('2d');y.drawImage(im,0,0);y.globalCompositeOperation='source-in';y.fillStyle=k;y.fillRect(0,0,c.width,c.height);return c};
// gorille dont le bas s'efface, pour ne pas finir sur une coupe nette
const fondu=(w,part=.3)=>{const im=images.gorille,h=w*im.height/im.width,c=toile(w,h),y=c.getContext('2d');y.drawImage(im,0,0,w,h);const g=y.createLinearGradient(0,h*(1-part),0,h);g.addColorStop(0,'#0000');g.addColorStop(1,'#000');y.globalCompositeOperation='destination-out';y.fillStyle=g;y.fillRect(0,h*(1-part),w,h*part);return c};
const chemin=(x,P)=>{x.beginPath();P.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath()};
const MODELES={
  // gorille à gauche, nom à droite
  signature:{nom:'Signature',h:640,f(x){ombre(x,c=>{pose(c,images.gorille,400,60,800);const t=sous();pose(c,images.mot,1180,t?150:208,780);if(t){c.fillStyle='#fff';c.fillRect(800,470,760,5);ecrire(c,t,1180,530,740,74,'#fff',16)}},W,640)}},
  neon:{nom:'Néon',h:700,f(x){
    const t=teinter(images.trait,VIF);
    // le tracé contient le gorille et le nom : on les sépare pour les mettre côte à côte
    const Y=sous()?190:211,im=images.trait,H=im.height,cut=H*.655,part=(src,a,b,cx,y,w)=>{const h=(b-a)*w/im.width;x.drawImage(src,0,a,im.width,b-a,cx-w/2,y,w,h)};
    x.save();x.shadowColor='#000000d0';x.shadowBlur=90;part(t,0,cut,430,90,850);part(t,cut,H,1170,Y,820);x.restore();
    x.shadowColor=ROUGE;for(const b of[70,30,10]){x.shadowBlur=b;part(t,0,cut,430,90,850);part(t,cut,H,1170,Y,820)}x.shadowBlur=0;x.globalAlpha=.75;part(im,0,cut,430,90,850);part(im,cut,H,1170,Y,820);x.globalAlpha=1;
    if(!sous())return;
    let s=92;x.letterSpacing='14px';police(x,s);while(x.measureText(sous()).width>740)police(x,s-=3);x.textAlign='center';x.lineJoin='round';x.strokeStyle='#fff1d6';x.shadowColor='#ffb566';x.lineWidth=4;for(const b of[50,20,8]){x.shadowBlur=b;x.strokeText(sous(),1177,560)}x.shadowBlur=0;x.lineWidth=2;x.strokeStyle='#fff';x.strokeText(sous(),1177,560)}},
  // grand coup de pinceau
  pinceau:{nom:'Pinceau',h:()=>sous()?760:715,f(x){
    const h=hasard(815),c=toile(W,760),y=c.getContext('2d');y.lineCap='round';
    for(let i=0;i<150;i++){const v=i/150,Y=400+v*250+(h()-.5)*12,a=40+Math.abs(v-.45)*170+h()*90,b=1560-Math.abs(v-.5)*230-h()*190;y.strokeStyle=h()<.16?'#b80d07':ROUGE;y.lineWidth=2+h()*7;y.globalAlpha=.8+h()*.2;y.beginPath();y.moveTo(a,Y+26);y.bezierCurveTo(480,Y-24,1000,Y+20,b,Y-34);y.stroke()}
    y.globalAlpha=1;y.fillStyle=ROUGE;for(let i=0;i<46;i++){const r=2+h()*h()*15;y.beginPath();y.arc(1330+h()*250,340+h()*330,r,0,7);y.fill()}
    x.save();x.shadowColor='#00000080';x.shadowBlur=26;x.drawImage(c,0,0);x.restore();
    ombre(x,c=>c.drawImage(fondu(860,.24),370,20),W,760,30);
    ombre(x,c=>{ecrire(c,'BIG DEAL GYM',800,540,1240,200,'#fff')},W,760,16,'#00000090');if(sous())ombre(x,c=>ecrire(c,sous(),800,700,900,66,'#fff',18),W,760,18)}},
  // trois griffures
  griffes:{nom:'Griffes',fixe:true,h:760,f(x){
    const h=hasard(31),griffe=(X,Y,L,E)=>{const A=[],B=[];for(let i=0;i<=26;i++){const v=i/26,e=E*Math.sin(Math.PI*Math.pow(v,.75))*(.8+h()*.4),px=X+v*L,py=Y-v*L*.17+Math.sin(v*3)*16;A.push([px,py-e]);B.unshift([px,py+e*(.7+h()*.4)])}return[...A,...B]};
    x.save();x.shadowColor='#000000a0';x.shadowBlur=26;for(const[X,Y,L,E]of[[70,330,1420,26],[20,480,1560,38],[110,640,1380,24]]){chemin(x,griffe(X,Y,L,E));x.fillStyle=ROUGE;x.fill()}x.restore();
    ombre(x,c=>c.drawImage(fondu(900,.2),350,60),W,760,40);ombre(x,c=>pose(c,images.mot,800,520,640),W,760,30,'#000000e0')}},
  // barre chargée, nom au centre
  barre:{nom:'Barre',h:620,f(x){ombre(x,c=>{
    const cyl=(X,Y,w,h,r,a,b)=>{const g=c.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,b);g.addColorStop(.35,a);g.addColorStop(1,b);c.beginPath();c.roundRect(X,Y,w,h,r);c.fillStyle=g;c.fill()};
    cyl(20,298,1560,24,12,'#f1f2f4','#7b7f86');for(const d of[-1,1])for(const[e,w,h,a,b]of[[520,58,520,'#ff3a30','#a50c07'],[586,58,520,'#ff3a30','#a50c07'],[652,44,360,'#6b7077','#2a2c30'],[702,34,220,'#aeb2b8','#5d6168']])cyl(800+d*e-(d<0?w:0),310-h/2,w,h,16,a,b)},W,620);
    const d=sous()?0:48;ombre(x,c=>{pose(c,images.gorille,800,20+d,560);pose(c,images.mot,800,345+d,560)},W,620,40,'#000000e0');if(sous())ombre(x,c=>ecrire(c,sous(),800,570,700,58,'#fff',16),W,620,16)}},
  // nom répété en contour, gorille devant
  echo:{nom:'Écho',fixe:true,h:820,f(x){police(x,250);const k=1500/x.measureText('BIG DEAL GYM').width;
    ombre(x,c=>{[0,1,2,3].forEach(i=>{c.save();c.translate(800,130+i*188);c.scale(k,.8);police(c,250);c.textAlign='center';if(i===3){c.fillStyle=ROUGE;c.fillText('BIG DEAL GYM',0,8)}else{c.lineWidth=4;c.strokeStyle='#fff';c.globalAlpha=.4+i*.28;c.strokeText('BIG DEAL GYM',0,8)}c.restore()})},W,820,18);
    ombre(x,c=>c.drawImage(fondu(880,.12),360,40),W,820,46,'#000000e0');
    ombre(x,c=>{c.save();c.translate(800,694);c.scale(k,.8);police(c,250);c.textAlign='center';c.fillStyle=ROUGE;c.fillText('BIG DEAL GYM',0,8);c.restore()},W,820,24)}},
  glitch:{nom:'Glitch',h:560,f(x){
    const H=560,c=toile(W,H),y=c.getContext('2d');pose(y,images.gorille,360,70,640);police(y,300);y.fillStyle='#fff';y.textAlign='left';const s=860/y.measureText('BIG DEAL').width*300;police(y,s);y.fillText('BIG DEAL',690,215);if(sous())ecrire(y,'GYM  /  '+sous(),1120,425,840,90,'#fff',8);else ecrire(y,'GYM',1120,415,840,130,'#fff',60);
    const A=teinter(c,'#ff1f3d'),B=teinter(c,'#19e3ff'),h=hasard(57),o=toile(W,H),z=o.getContext('2d');let Y=0;while(Y<H){const e=Math.min(H-Y,10+h()*46|0),d=h()<.36?(h()-.5)*110:0;z.drawImage(A,0,Y,W,e,d-15,Y,W,e);z.drawImage(B,0,Y,W,e,d+15,Y,W,e);z.drawImage(c,0,Y,W,e,d,Y,W,e);Y+=e}
    x.save();x.shadowColor='#00000099';x.shadowBlur=26;x.drawImage(o,0,0);x.restore()}},
  // rubans en travers, comme dans l'app
  rubans:{nom:'Rubans',h:720,f(x){const ruban=(Y,a,h,fond,coul,t,d)=>{x.save();x.translate(800,Y);x.rotate(a);x.shadowColor='#000000a0';x.shadowBlur=26;x.shadowOffsetY=10;x.fillStyle=fond;x.fillRect(-1000,-h/2,2000,h);x.shadowColor='#0000';police(x,h*.72);x.textAlign='left';x.fillStyle=coul;const u=t+'     ',l=x.measureText(u).width;for(let X=-x.measureText(t).width/2+d-l*4;X<1000;X+=l)x.fillText(u,X,h*.03);x.restore()};
    ruban(450,.1,120,NOIR,'#fff',sous()||'BIG DEAL GYM',430);ombre(x,c=>pose(c,images.gorille,800,20,700),W,720,44,'#000000e0');ruban(455,-.12,170,ROUGE,'#fff','BIG DEAL GYM',0);}},
  // très discret, tout en blanc
  discret:{nom:'Discret',h:420,f(x){ombre(x,c=>{const im=images.trait,k=im.height*.655;const b=teinter(im,'#fff');for(const[a,e]of[[0,0],[1.500,0],[0,1.500],[1.500,1.500]])c.drawImage(b,0,0,im.width,k,70+a,40+e,560,560*k/im.width);c.fillStyle='#fff';const t=sous();c.fillRect(680,57,4,290);police(c,170);c.textAlign='left';const s=800/c.measureText('BIG DEAL GYM').width*170;police(c,s);c.fillText('BIG DEAL GYM',730,t?160:208);if(t){c.letterSpacing='14px';let z=66;police(c,z);while(c.measureText(t).width>800)police(c,z-=2);c.fillText(t,732,308);c.letterSpacing='0px'}},W,420,26)}}
};
// ---- patchs : autocollants découpés, avec contour blanc
const PATCHS=(()=>{
const ROUGE='#e3120b',NOIR='#0b0b0c',BLANC='#f4f4f4',GRIS='#c9ccd0';
const toile=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const police=(x,t,f)=>x.font=`${f?'700 ':''}${t}px ${f||"Anton, Impact, sans-serif"}`;
// écrit au centre, en réduisant la taille si le texte est trop long
function ecrire(x,t,cx,cy,max,taille,couleur,f){let s=taille;police(x,s,f);while(s>24&&x.measureText(t).width>max)police(x,s-=4,f);x.fillStyle=couleur;x.textAlign='center';x.textBaseline='middle';x.fillText(t,cx,cy+s*.04);return s}
const bloc=(x,X,Y,w,h,r,c)=>{x.beginPath();x.roundRect(X,Y,w,h,r);x.fillStyle=c;x.fill()};
// couleurs de la salle : c = rouge, s = texte posé dessus, v = rouge vif pour les textes sur noir, f = rouge sombre des fonds
const T={c:'#e3120b',s:'#ffffff',v:'#ff4a3d',f:'#5c0f0a'};
const teint=nom=>images[nom];
const pose=(x,im,cx,y,w)=>x.drawImage(im,cx-w/2,y,w,w*im.height/im.width);
const logo=(x,cx,y,w)=>pose(x,teint('logo'),cx,y,w);
const texte=()=>$('stexte').value.trim().toUpperCase();
const hasard=g=>()=>(g=(g*16807)%2147483647)/2147483647;
const plaque=(x,cx,cy,w,h,t,fond,coul)=>{if(!t)return;bloc(x,cx-w/2,cy-h/2,w,h,h/2,fond||T.c);ecrire(x,t,cx,cy,w-90,h*.6,coul||T.s)};
const chemin=(x,P)=>{x.beginPath();P.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath()};
const MODELES={
  decoupe:{nom:'Découpé',champ:'texte',w:900,h:()=>texte()?1010:735,f(x){logo(x,450,0,820);plaque(x,450,880,780,160,texte())}},
  // enseigne lumineuse
  neon:{nom:'Néon',champ:'texte',w:960,h:()=>texte()?1100:910,f(x,w,H){
    bloc(x,0,0,960,H,90,'#0c0a0d');const g=x.createRadialGradient(480,470,40,480,470,620);g.addColorStop(0,T.f+'cc');g.addColorStop(1,'#0c0a0d00');bloc(x,0,0,960,H,90,g);
    const im=images.trait,c=toile(im.width,im.height),y=c.getContext('2d');y.drawImage(im,0,0);y.globalCompositeOperation='source-in';y.fillStyle=T.v;y.fillRect(0,0,c.width,c.height);
    x.shadowColor=T.v;for(const b of[60,26,10]){x.shadowBlur=b;pose(x,c,480,95,800)}x.shadowBlur=0;x.globalAlpha=.55;pose(x,im,480,95,800);x.globalAlpha=1;
    x.lineWidth=9;x.strokeStyle=T.v;x.shadowColor=T.v;for(const b of[50,18]){x.shadowBlur=b;x.beginPath();x.roundRect(42,42,876,H-84,60);x.stroke()}
    const t=texte();if(t){let s=130;police(x,s);while(x.measureText(t).width>740)police(x,s-=4);x.textAlign='center';x.textBaseline='middle';x.lineWidth=6;x.lineJoin='round';for(const b of[50,20,8]){x.shadowBlur=b;x.strokeText(t,480,945)}x.shadowBlur=0;x.lineWidth=2;x.strokeStyle='#ffffffb0';x.strokeText(t,480,945)}x.shadowBlur=0}},
  // le gorille traverse le mur
  mur:{nom:'Mur cassé',champ:'texte',w:1060,h:()=>texte()?1120:1010,f(x){
    const h=hasard(77),dent=(rx,ry,n,j)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,k=1-j*h();return[530+Math.cos(a)*rx*k,500+Math.sin(a)*ry*k]}),bord=dent(528,498,46,.13),trou=dent(430,400,34,.16);
    x.save();chemin(x,bord);x.clip();x.fillStyle='#1d1e21';x.fillRect(0,0,1060,1120);
    for(let r=0;r<15;r++)for(let c=-1;c<9;c++){const n=46+h()*26|0;x.fillStyle=`rgb(${n},${n},${n+4})`;x.fillRect(c*142+(r%2?71:0)+4,r*70+4,134,62)}
    const o=x.createRadialGradient(530,500,300,530,500,560);o.addColorStop(0,T.c+'66');o.addColorStop(1,'#0000');x.fillStyle=o;x.fillRect(0,0,1060,1120);
    x.strokeStyle='#08080a';x.lineWidth=7;x.lineJoin='round';for(let i=0;i<13;i++){let a=i/13*6.283+h()*.3,q=[530+Math.cos(a)*380,500+Math.sin(a)*350];x.beginPath();x.moveTo(...q);for(let k=0;k<4;k++){a+=(h()-.5)*.9;q=[q[0]+Math.cos(a)*62,q[1]+Math.sin(a)*62];x.lineTo(...q)}x.stroke()}
    x.restore();
    chemin(x,trou.map(([a,b])=>[530+(a-530)*1.05,500+(b-500)*1.05]));x.fillStyle='#85888d';x.fill();chemin(x,trou);const n=x.createRadialGradient(530,470,40,530,470,430);n.addColorStop(0,T.f);n.addColorStop(1,'#050505');x.fillStyle=n;x.fill();
    x.save();chemin(x,bord);x.clip();x.shadowColor='#000';x.shadowBlur=50;x.shadowOffsetY=16;logo(x,530,75,900);x.restore();logo(x,530,75,900);
    for(let i=0;i<15;i++){const cx=130+h()*800,cy=865+h()*70,r=14+h()*24,a0=h()*6;chemin(x,[0,1,2,3,4].map(k=>[cx+Math.cos(a0+k*1.257)*r*(.6+h()*.5),cy+Math.sin(a0+k*1.257)*r*(.6+h()*.5)]));x.fillStyle=['#5a5d62','#7b7e84','#404247'][i%3];x.fill()}
    plaque(x,530,1030,800,150,texte())}},
  // peinture projetée et coulures
  peinture:{nom:'Peinture',champ:'texte',w:1060,h:()=>texte()?1160:1020,f(x){
    const h=hasard(4242);x.fillStyle=T.c;x.beginPath();const P=Array.from({length:22},(_,i)=>{const a=i/22*6.2832,k=i%2?.82+h()*.1:.98+h()*.16;return[530+Math.cos(a)*430*k,440+Math.sin(a)*380*k]});
    P.forEach((p,i)=>{const q=P[(i+1)%22],m=[(p[0]+q[0])/2,(p[1]+q[1])/2];i?x.quadraticCurveTo(...p,...m):x.moveTo(...m)});{const p=P[0],q=P[1];x.quadraticCurveTo(...p,(p[0]+q[0])/2,(p[1]+q[1])/2)}x.fill();
    for(const[a,l,e]of[[180,900,34],[265,985,24],[690,960,30],[805,890,40],[890,830,22]]){bloc(x,a-e/2,520,e,l-520,e/2,T.c);x.beginPath();x.arc(a,l-e*.2,e*.72,0,7);x.fill()}
    for(let i=0;i<34;i++){const a=h()*6.283,d=440+h()*90,r=5+h()*h()*30;x.beginPath();x.arc(530+Math.cos(a)*d,440+Math.sin(a)*d*.86,r,0,7);x.fill()}
    contourer(x,c=>logo(c,530,60,850),1060,1160,10,'#fff');
    plaque(x,530,1050,780,150,texte(),NOIR,'#fff')}},
  // affiche rétro : rayons, trame et ruban
  retro:{nom:'Rétro',champ:'texte',w:1040,h:1080,f(x){
    x.save();x.beginPath();x.arc(520,540,470,0,7);x.fillStyle='#f3e7d0';x.fill();x.clip();
    for(let i=0;i<24;i+=2){x.beginPath();x.moveTo(520,600);x.arc(520,600,760,i*Math.PI/12,(i+1)*Math.PI/12);x.closePath();x.fillStyle=T.c;x.fill()}
    x.fillStyle='#0b0b0c';for(let r=0;r<26;r++)for(let c=0;c<44;c++){const X=c*24+(r%2?12:0),Y=640+r*18,s=Math.max(0,(Y-640)/420)*13;x.beginPath();x.arc(X,Y,s,0,7);x.fill()}
    x.restore();x.lineWidth=26;x.strokeStyle=NOIR;x.beginPath();x.arc(520,540,470,0,7);x.stroke();
    contourer(x,c=>pose(c,teint('gorille'),520,70,960),1040,1080,10,'#f3e7d0');
    const n=T.c;x.fillStyle='#000';chemin(x,[[70,735],[160,690],[160,860],[70,905],[105,820]]);x.fill();chemin(x,[[970,735],[880,690],[880,860],[970,905],[935,820]]);x.fill();
    bloc(x,110,660,820,190,18,n);ecrire(x,'BIG DEAL GYM',520,755,740,150,T.s);
    plaque(x,520,925,560,104,texte(),NOIR,'#fff')}},
  // image qui saute
  glitch:{nom:'Glitch',champ:'texte',w:1000,h:()=>texte()?1030:760,f(x){
    const c=toile(1000,1030),y=c.getContext('2d');logo(y,500,10,820);if(texte()){bloc(y,120,800,760,170,12,NOIR);ecrire(y,texte(),500,885,680,120,'#fff')}
    const ton=k=>{const t=toile(1000,1030),z=t.getContext('2d');z.drawImage(c,0,0);z.globalCompositeOperation='source-in';z.fillStyle=k;z.fillRect(0,0,1000,1030);return t},A=ton(T.c),B=ton('#19e3ff'),h=hasard(99);
    let Y=0;while(Y<1030){const e=Math.min(1030-Y,14+h()*70|0),s=h()<.34?(h()-.5)*96:0;x.drawImage(A,0,Y,1000,e,s-16,Y,1000,e);x.drawImage(B,0,Y,1000,e,s+16,Y,1000,e);x.drawImage(c,0,Y,1000,e,s,Y,1000,e);Y+=e}
    x.globalAlpha=.16;x.globalCompositeOperation='source-atop';x.fillStyle='#000';for(let i=0;i<1030;i+=8)x.fillRect(0,i,1000,3)}},
  // t-shirt : BIG DEAL empilé derrière le gorille
  street:{nom:'Street',champ:'texte',w:1000,h:1180,f(x){
    bloc(x,0,0,1000,1180,60,NOIR);x.textAlign='center';x.textBaseline='middle';police(x,250);const k=900/x.measureText('BIG DEAL').width;
    for(let i=0;i<5;i++){x.save();x.translate(500,125+i*205);x.scale(k,.86);police(x,250);if(i===3){x.fillStyle=T.c;x.fillText('BIG DEAL',0,8)}else{x.lineWidth=3.500;x.strokeStyle=i===4?T.v:'#6b6f75';x.strokeText('BIG DEAL',0,8)}x.restore()}
    x.save();x.shadowColor='#000';x.shadowBlur=60;pose(x,teint('gorille'),500,130,820);x.restore();
    const g=x.createLinearGradient(0,560,0,670);g.addColorStop(0,'#0b0b0c00');g.addColorStop(1,'#0b0b0c');x.fillStyle=g;x.fillRect(60,560,880,102);
    x.save();x.translate(500,745);x.scale(k,.86);police(x,250);x.fillStyle=T.c;x.fillText('BIG DEAL',0,8);x.restore();
    ecrire(x,texte()||'GYM',500,1100,860,texte()?62:92,'#fff')}},
  disque:{nom:'Disque',champ:'',w:1000,h:1000,f(x){disque(x,500,500,496)}}
};
// disque de fonte vu de face
function disque(x,cx,cy,R){
  const anneau=(r,a,b)=>{const g=x.createLinearGradient(cx-r,cy-r,cx+r,cy+r);g.addColorStop(0,a);g.addColorStop(1,b);x.beginPath();x.arc(cx,cy,r,0,7);x.fillStyle=g;x.fill()};
  anneau(R,'#4b4e54','#0d0d0f');anneau(R*.97,'#1d1e21','#2b2d31');anneau(R*.93,T.c,T.c);x.save();x.globalAlpha=.28;anneau(R*.93,'#ffffff','#000000');x.restore();anneau(R*.66,'#0d0d0f','#4b4e54');anneau(R*.64,'#26282c','#101113');
  const t='BIG DEAL GYM   BIG DEAL GYM   ',rr=R*.795;police(x,R*.19);const L=[...t].map(c=>x.measureText(c).width),tot=L.reduce((a,b)=>a+b,0),pas=(Math.PI*2*rr-tot)/t.length;let a=-(L.slice(0,12).reduce((p,q)=>p+q,0)+pas*11)/2; // premier nom centré en haut, second en bas
  x.textAlign='center';x.textBaseline='middle';x.fillStyle=T.s;
  [...t].forEach((c,i)=>{x.save();x.translate(cx,cy);x.rotate((a+L[i]/2)/rr);x.translate(0,-rr);x.fillText(c,0,R*.01);x.restore();a+=L[i]+pas});
  logo(x,cx,cy-R*.42,R*.96)}
// dessine un élément avec un liseré autour
function contourer(x,f,w,h,e,couleur){const a=toile(w,h);f(a.getContext('2d'));const b=toile(w,h),y=b.getContext('2d');y.drawImage(a,0,0);y.globalCompositeOperation='source-in';y.fillStyle=couleur;y.fillRect(0,0,w,h);for(let i=0;i<24;i++)x.drawImage(b,Math.cos(i*Math.PI/12)*e,Math.sin(i*Math.PI/12)*e);x.drawImage(a,0,0)}
// contour blanc, comme un autocollant découpé
function dessiner(id){
  const d=MODELES[id],w=d.w,h=typeof d.h==='function'?d.h():d.h;
  const B=22,brut=toile(w+2*B,h+2*B),x=brut.getContext('2d');x.translate(B,B);d.f(x,w,h);
  const om=toile(brut.width,brut.height),o=om.getContext('2d');o.drawImage(brut,0,0);o.globalCompositeOperation='source-in';o.fillStyle='#fff';o.fillRect(0,0,om.width,om.height);
  const c=toile(brut.width,brut.height),y=c.getContext('2d');for(let i=0;i<32;i++)y.drawImage(om,Math.cos(i*Math.PI/16)*(B-6),Math.sin(i*Math.PI/16)*(B-6));
  y.drawImage(brut,0,0);return c;
}
const ordre=['decoupe','disque','neon','mur','street','peinture','retro','glitch'];
return Object.fromEntries(ordre.map(i=>['p-'+i,{nom:MODELES[i].nom,fixe:!MODELES[i].champ,vide:true,rendu:()=>dessiner(i)}]));
})();
const TOUT={...PATCHS,...MODELES},estPatch=()=>choix.startsWith('p-');
function visuel(id){const d=TOUT[id];if(d.rendu)return d.rendu();const c=toile(W,typeof d.h==='function'?d.h():d.h);d.f(c.getContext('2d'));return c}
const dire=t=>$('smot').textContent=t;
// vignettes toutes faites : rien à dessiner tant que personne n'a écrit de texte
const vues={},sansTexte=id=>TOUT[id].fixe||!$('stexte').value.trim(),vue=id=>vues[id]||(vues[id]=image(`images/story/${id}.webp`).catch(e=>{delete vues[id];throw e}));
async function rendre(){const moi=++tour,id=choix;blob=null;
  // l'aperçu montre d'abord la vignette, puis le visuel en pleine qualité une fois l'écran posé
  if(sansTexte(id))try{const v=await vue(id);if(moi!==tour)return;const r=$('rendu');r.width=v.width*2;r.height=v.height*2;r.getContext('2d').drawImage(v,0,0,r.width,r.height)}catch(e){}
  if(location.hash!=='#story'){vu=false;return}
  await preparer();await souffle();if(moi!==tour)return;if(location.hash!=='#story'){vu=false;return}const s=visuel(choix),r=$('rendu');r.width=s.width;r.height=s.height;r.getContext('2d').drawImage(s,0,0);const b=await new Promise(ok=>r.toBlob(ok,'image/png'));if(moi===tour)blob=b}
function preparer(){return pret||(pret=Promise.all([...['logo','gorille','mot','trait'].map(n=>image(`images/${n}-sticker.webp`).then(i=>images[n]=i)),document.fonts.load('80px Anton','AÉ')]).catch(e=>{pret=null;throw e}))}
let serie=0,vu=false;
// laisse finir la transition d'onglet avant tout dessin lourd
const souffle=async()=>{do await new Promise(o=>setTimeout(o,40));while(performance.now()-repos.onglet<650)};
async function vignettes(){const moi=++serie;for(const id of liste()){let s;if(sansTexte(id))s=await vue(id);else{await preparer();await souffle();if(moi!==serie)return;s=visuel(id)}if(moi!==serie)return;const c=$('modeles').querySelector(`[data-s=${id}] canvas`);const k=320/Math.max(s.width,s.height);c.width=s.width*k;c.height=s.height*k;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(s,0,0,c.width,c.height)}}
const maj=()=>{document.querySelectorAll('#modeles button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===choix));$('ltexte').hidden=!!TOUT[choix].fixe;$('story').classList.toggle('patchs',estPatch());document.querySelectorAll('#familles button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.g==='patch')===estPatch()));dire('');rendre().catch(()=>dire('Le visuel n’a pas pu se charger. Vérifie ta connexion et réessaie.'))};
const liste=()=>Object.keys(estPatch()?PATCHS:MODELES);
const menu=()=>{$('modeles').innerHTML=liste().map(i=>`<button data-s="${i}"><canvas></canvas><span>${TOUT[i].nom}</span></button>`).join('')};menu();
const dernier={patch:'p-decoupe',large:'signature'};
$('familles').onclick=e=>{const b=e.target.closest('button');if(!b||(b.dataset.g==='patch')===estPatch())return;dernier[estPatch()?'patch':'large']=choix;choix=dernier[b.dataset.g];menu();maj();vignettes().catch(()=>{})};
$('modeles').onclick=e=>{const b=e.target.closest('button');if(b){choix=b.dataset.s;maj()}};
let att=0;$('stexte').oninput=()=>{blob=null;clearTimeout(att);att=setTimeout(()=>{maj();vignettes().catch(()=>{})},250)};
const fichier=()=>new File([blob],`big-deal-${choix.replace('p-','patch-')}.png`,{type:'image/png'}),attendre=async()=>{for(let i=0;i<50&&!blob;i++)await new Promise(o=>setTimeout(o,60))};
// sur iPhone, le téléchargement passe par le menu de partage, où se trouve « Enregistrer l’image »
const iphone=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
$('senreg').onclick=async()=>{
  if(!blob)await attendre();if(!blob)return dire('Le visuel n’est pas prêt. Réessaie dans un instant.');
  if(iphone&&navigator.canShare&&navigator.canShare({files:[fichier()]})){try{await navigator.share({files:[fichier()]});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`big-deal-${choix.replace('p-','patch-')}.png`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);dire('Visuel téléchargé.')};
const ouvrir=()=>{if(vu)return;vu=true;maj();vignettes().catch(()=>{vu=false})};
addEventListener('hashchange',()=>{if(location.hash==='#story')ouvrir()});if(location.hash==='#story')ouvrir();
// en arrière-plan : aperçu et vignettes prêts avant la première ouverture
addEventListener('precharge',()=>{if(!vu)ouvrir()});
}
