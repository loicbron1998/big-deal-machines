'use strict';
// Onglet Story : visuels PNG à fond transparent, dessinés sur le téléphone. Rien n'est envoyé ni enregistré.
{
const $=i=>document.getElementById(i),ROUGE='#e3120b',VIF='#ff4a3d',NOIR='#0b0b0c',W=1600;
const images={};let choix='signature',pret=null,blob=null,tour=0;
const image=src=>new Promise((ok,non)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=non;i.src=src});
const toile=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const police=(x,t)=>{x.font=`${t}px Anton, Impact, sans-serif`;x.textBaseline='middle'};
const pose=(x,im,cx,y,w)=>x.drawImage(im,cx-w/2,y,w,w*im.height/im.width);
const sous=()=>($('stexte').value.trim()||'Delémont').toUpperCase();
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
  signature:{nom:'Signature',h:640,f(x){ombre(x,c=>{pose(c,images.gorille,400,60,800);pose(c,images.mot,1180,150,780);c.fillStyle='#fff';c.fillRect(800,470,760,5);ecrire(c,sous(),1180,530,740,74,'#fff',16)},W,640)}},
  neon:{nom:'Néon',h:700,f(x){
    const t=teinter(images.trait,VIF);
    // le tracé contient le gorille et le nom : on les sépare pour les mettre côte à côte
    const im=images.trait,H=im.height,cut=H*.655,part=(src,a,b,cx,y,w)=>{const h=(b-a)*w/im.width;x.drawImage(src,0,a,im.width,b-a,cx-w/2,y,w,h)};
    x.save();x.shadowColor='#000000d0';x.shadowBlur=90;part(t,0,cut,430,90,850);part(t,cut,H,1170,190,820);x.restore();
    x.shadowColor=ROUGE;for(const b of[70,30,10]){x.shadowBlur=b;part(t,0,cut,430,90,850);part(t,cut,H,1170,190,820)}x.shadowBlur=0;x.globalAlpha=.75;part(im,0,cut,430,90,850);part(im,cut,H,1170,190,820);x.globalAlpha=1;
    let s=92;x.letterSpacing='14px';police(x,s);while(x.measureText(sous()).width>740)police(x,s-=3);x.textAlign='center';x.lineJoin='round';x.strokeStyle='#fff1d6';x.shadowColor='#ffb566';x.lineWidth=4;for(const b of[50,20,8]){x.shadowBlur=b;x.strokeText(sous(),1177,560)}x.shadowBlur=0;x.lineWidth=2;x.strokeStyle='#fff';x.strokeText(sous(),1177,560)}},
  // grand coup de pinceau
  pinceau:{nom:'Pinceau',h:760,f(x){
    const h=hasard(815),c=toile(W,760),y=c.getContext('2d');y.lineCap='round';
    for(let i=0;i<150;i++){const v=i/150,Y=400+v*250+(h()-.5)*12,a=40+Math.abs(v-.45)*170+h()*90,b=1560-Math.abs(v-.5)*230-h()*190;y.strokeStyle=h()<.16?'#b80d07':ROUGE;y.lineWidth=2+h()*7;y.globalAlpha=.8+h()*.2;y.beginPath();y.moveTo(a,Y+26);y.bezierCurveTo(480,Y-24,1000,Y+20,b,Y-34);y.stroke()}
    y.globalAlpha=1;y.fillStyle=ROUGE;for(let i=0;i<46;i++){const r=2+h()*h()*15;y.beginPath();y.arc(1330+h()*250,340+h()*330,r,0,7);y.fill()}
    x.save();x.shadowColor='#00000080';x.shadowBlur=26;x.drawImage(c,0,0);x.restore();
    ombre(x,c=>c.drawImage(fondu(860,.24),370,20),W,760,30);
    ombre(x,c=>{ecrire(c,'BIG DEAL GYM',800,540,1240,200,'#fff')},W,760,16,'#00000090');ombre(x,c=>ecrire(c,sous(),800,700,900,66,'#fff',18),W,760,18)}},
  // trois griffures
  griffes:{nom:'Griffes',fixe:true,h:760,f(x){
    const h=hasard(31),griffe=(X,Y,L,E)=>{const A=[],B=[];for(let i=0;i<=26;i++){const v=i/26,e=E*Math.sin(Math.PI*Math.pow(v,.75))*(.8+h()*.4),px=X+v*L,py=Y-v*L*.17+Math.sin(v*3)*16;A.push([px,py-e]);B.unshift([px,py+e*(.7+h()*.4)])}return[...A,...B]};
    x.save();x.shadowColor='#000000a0';x.shadowBlur=26;for(const[X,Y,L,E]of[[70,330,1420,26],[20,480,1560,38],[110,640,1380,24]]){chemin(x,griffe(X,Y,L,E));x.fillStyle=ROUGE;x.fill()}x.restore();
    ombre(x,c=>c.drawImage(fondu(900,.2),350,60),W,760,40);ombre(x,c=>pose(c,images.mot,800,520,640),W,760,30,'#000000e0')}},
  // barre chargée, nom au centre
  barre:{nom:'Barre',h:620,f(x){ombre(x,c=>{
    const cyl=(X,Y,w,h,r,a,b)=>{const g=c.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,b);g.addColorStop(.35,a);g.addColorStop(1,b);c.beginPath();c.roundRect(X,Y,w,h,r);c.fillStyle=g;c.fill()};
    cyl(20,298,1560,24,12,'#f1f2f4','#7b7f86');for(const d of[-1,1])for(const[e,w,h,a,b]of[[520,58,520,'#ff3a30','#a50c07'],[586,58,520,'#ff3a30','#a50c07'],[652,44,360,'#6b7077','#2a2c30'],[702,34,220,'#aeb2b8','#5d6168']])cyl(800+d*e-(d<0?w:0),310-h/2,w,h,16,a,b)},W,620);
    ombre(x,c=>{pose(c,images.gorille,800,20,560);pose(c,images.mot,800,345,560)},W,620,40,'#000000e0');ombre(x,c=>ecrire(c,sous(),800,570,700,58,'#fff',16),W,620,16)}},
  // nom répété en contour, gorille devant
  echo:{nom:'Écho',fixe:true,h:820,f(x){police(x,250);const k=1500/x.measureText('BIG DEAL GYM').width;
    ombre(x,c=>{[0,1,2,3].forEach(i=>{c.save();c.translate(800,130+i*188);c.scale(k,.8);police(c,250);c.textAlign='center';if(i===3){c.fillStyle=ROUGE;c.fillText('BIG DEAL GYM',0,8)}else{c.lineWidth=4;c.strokeStyle='#fff';c.globalAlpha=.4+i*.28;c.strokeText('BIG DEAL GYM',0,8)}c.restore()})},W,820,18);
    ombre(x,c=>c.drawImage(fondu(880,.12),360,40),W,820,46,'#000000e0');
    ombre(x,c=>{c.save();c.translate(800,694);c.scale(k,.8);police(c,250);c.textAlign='center';c.fillStyle=ROUGE;c.fillText('BIG DEAL GYM',0,8);c.restore()},W,820,24)}},
  glitch:{nom:'Glitch',h:560,f(x){
    const H=560,c=toile(W,H),y=c.getContext('2d');pose(y,images.gorille,360,70,640);police(y,300);y.fillStyle='#fff';y.textAlign='left';const s=860/y.measureText('BIG DEAL').width*300;police(y,s);y.fillText('BIG DEAL',690,215);ecrire(y,'GYM  /  '+sous(),1120,425,840,90,'#fff',8);
    const A=teinter(c,'#ff1f3d'),B=teinter(c,'#19e3ff'),h=hasard(57),o=toile(W,H),z=o.getContext('2d');let Y=0;while(Y<H){const e=Math.min(H-Y,10+h()*46|0),d=h()<.36?(h()-.5)*110:0;z.drawImage(A,0,Y,W,e,d-15,Y,W,e);z.drawImage(B,0,Y,W,e,d+15,Y,W,e);z.drawImage(c,0,Y,W,e,d,Y,W,e);Y+=e}
    x.save();x.shadowColor='#00000099';x.shadowBlur=26;x.drawImage(o,0,0);x.restore()}},
  // rubans en travers, comme dans l'app
  rubans:{nom:'Rubans',h:720,f(x){const ruban=(Y,a,h,fond,coul,t,d)=>{x.save();x.translate(800,Y);x.rotate(a);x.shadowColor='#000000a0';x.shadowBlur=26;x.shadowOffsetY=10;x.fillStyle=fond;x.fillRect(-1000,-h/2,2000,h);x.shadowColor='#0000';police(x,h*.72);x.textAlign='left';x.fillStyle=coul;const u=t+'     ',l=x.measureText(u).width;for(let X=-x.measureText(t).width/2+d-l*4;X<1000;X+=l)x.fillText(u,X,h*.03);x.restore()};
    ruban(450,.1,120,NOIR,'#fff',sous(),430);ombre(x,c=>pose(c,images.gorille,800,20,700),W,720,44,'#000000e0');ruban(455,-.12,170,ROUGE,'#fff','BIG DEAL GYM',0);}},
  // très discret, tout en blanc
  discret:{nom:'Discret',h:420,f(x){ombre(x,c=>{const im=images.trait,k=im.height*.655;const b=teinter(im,'#fff');for(const[a,e]of[[0,0],[1.500,0],[0,1.500],[1.500,1.500]])c.drawImage(b,0,0,im.width,k,70+a,40+e,560,560*k/im.width);c.fillStyle='#fff';c.fillRect(680,70,4,290);police(c,170);c.textAlign='left';const s=800/c.measureText('BIG DEAL GYM').width*170;police(c,s);c.fillText('BIG DEAL GYM',730,170);c.letterSpacing='14px';let z=66;police(c,z);while(c.measureText(sous()).width>800)police(c,z-=2);c.fillText(sous(),732,318);c.letterSpacing='0px'},W,420,26)}}
};
function visuel(id){const d=MODELES[id],c=toile(W,d.h);d.f(c.getContext('2d'));return c}
const dire=t=>$('smot').textContent=t;
async function rendre(){const moi=++tour;blob=null;await preparer();if(moi!==tour)return;const s=visuel(choix),r=$('rendu');r.width=s.width;r.height=s.height;r.getContext('2d').drawImage(s,0,0);const b=await new Promise(ok=>r.toBlob(ok,'image/png'));if(moi===tour)blob=b}
function preparer(){return pret||(pret=Promise.all([...['gorille','mot','trait'].map(n=>image(`images/${n}-sticker.webp`).then(i=>images[n]=i)),document.fonts.load('80px Anton','AÉ')]).catch(e=>{pret=null;throw e}))}
let serie=0;
async function vignettes(){const moi=++serie;await preparer();for(const id in MODELES){await new Promise(o=>setTimeout(o,20));if(moi!==serie)return;const s=visuel(id),c=$('modeles').querySelector(`[data-s=${id}] canvas`);c.width=320;c.height=320*s.height/W;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(s,0,0,c.width,c.height)}}
const maj=()=>{document.querySelectorAll('#modeles button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===choix));$('ltexte').hidden=!!MODELES[choix].fixe;dire('');rendre().catch(()=>dire('Le visuel n’a pas pu se charger. Vérifie ta connexion et réessaie.'))};
$('modeles').innerHTML=Object.entries(MODELES).map(([i,m])=>`<button data-s="${i}"><canvas></canvas><span>${m.nom}</span></button>`).join('');
$('modeles').onclick=e=>{const b=e.target.closest('button');if(b){choix=b.dataset.s;maj()}};
let att=0;$('stexte').oninput=()=>{blob=null;clearTimeout(att);att=setTimeout(()=>{maj();vignettes().catch(()=>{})},250)};
const fichier=()=>new File([blob],`big-deal-${choix}.png`,{type:'image/png'}),attendre=async()=>{for(let i=0;i<50&&!blob;i++)await new Promise(o=>setTimeout(o,60))};
// sur iPhone, le téléchargement passe par le menu de partage, où se trouve « Enregistrer l’image »
const iphone=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
$('senreg').onclick=async()=>{
  if(!blob)await attendre();if(!blob)return dire('Le visuel n’est pas prêt. Réessaie dans un instant.');
  if(iphone&&navigator.canShare&&navigator.canShare({files:[fichier()]})){try{await navigator.share({files:[fichier()]});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`big-deal-${choix}.png`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);dire('Visuel téléchargé.')};
let vu=false;const ouvrir=()=>{if(location.hash==='#story'&&!vu){vu=true;maj();vignettes().catch(()=>{vu=false})}};
addEventListener('hashchange',ouvrir);ouvrir();
}
