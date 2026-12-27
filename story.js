'use strict';
// Onglet Story : stickers PNG dessinés sur le téléphone. Rien n'est envoyé ni enregistré.
{
const {M,ORD,by,draw,anat}=window.BigDeal,$=i=>document.getElementById(i);
const ROUGE='#e3120b',NOIR='#0b0b0c',BLANC='#f4f4f4',GRIS='#c9ccd0';
const MUSCLES={Jambes:'qua glu ham add cal gme',Dos:'lat mid trap low',Pectoraux:'pec','Épaules':'del rdel',Bras:'bic tri fore',Abdos:'abs obl',Cardio:'qua glu ham cal'};
const etat={modele:'decoupe',teinte:'rouge',fond:'rien',photo:null,exo:'developpe-couche',corps:'Jambes'};
const images={};let pret=null,blob=null,tour=0;
const image=src=>new Promise((ok,non)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=non;i.src=src});
const toile=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const police=(x,t,f)=>x.font=`${t}px ${f||"Anton, Impact, sans-serif"}`;
// écrit au centre, en réduisant la taille si le texte est trop long
function ecrire(x,t,cx,cy,max,taille,couleur,f){let s=taille;police(x,s,f);while(s>24&&x.measureText(t).width>max)police(x,s-=4,f);x.fillStyle=couleur;x.textAlign='center';x.textBaseline='middle';x.fillText(t,cx,cy+s*.04);return s}
// coupe un nom en deux lignes équilibrées
function lignes(t){const m=t.split(' ');if(m.length<2||t.length<12)return[t];let b=null;for(let i=1;i<m.length;i++){const a=[m.slice(0,i).join(' '),m.slice(i).join(' ')],e=Math.max(a[0].length,a[1].length);if(!b||e<b.e)b={a,e}}return b.a}
const bloc=(x,X,Y,w,h,r,c)=>{x.beginPath();x.roundRect(X,Y,w,h,r);x.fillStyle=c;x.fill()};
// c = couleur, s = texte posé dessus, v = version vive pour les textes sur noir
const TEINTES={rouge:{n:'Rouge',c:'#e3120b',s:'#ffffff',v:'#ff4a3d',f:'#5c0f0a'},blanc:{n:'Noir et blanc',c:'#f4f4f4',s:'#0b0b0c',v:'#f4f4f4',f:'#3c3f44'},or:{n:'Or',c:'#f0b429',s:'#0b0b0c',v:'#ffc94a',f:'#5a3f08'},glace:{n:'Bleu',c:'#37b4ff',s:'#0b0b0c',v:'#5cc4ff',f:'#0b3a5a'},acide:{n:'Vert acide',c:'#b9f227',s:'#0b0b0c',v:'#c8ff3d',f:'#38500a'}};
let T=TEINTES.rouge;
const rvb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),garde={};
// recolore uniquement le rouge du logo
function teint(nom){const k=nom+T.c;if(garde[k])return garde[k];const im=images[nom],c=toile(im.width,im.height),x=c.getContext('2d');x.drawImage(im,0,0);
  if(T.c!=='#e3120b'){const d=x.getImageData(0,0,c.width,c.height),p=d.data,q=rvb(T.c);for(let i=0;i<p.length;i+=4){const m=Math.max(p[i+1],p[i+2]),r=p[i]-m;if(r>14){const f=Math.min(1,r/200);for(let j=0;j<3;j++)p[i+j]=m+(q[j]-m)*f}}x.putImageData(d,0,0)}
  return garde[k]=c}
const pose=(x,im,cx,y,w)=>x.drawImage(im,cx-w/2,y,w,w*im.height/im.width);
const logo=(x,cx,y,w)=>pose(x,teint('logo'),cx,y,w);
const carte=(x,w,h)=>{const g=x.createRadialGradient(w/2,h*.42,20,w/2,h*.42,w*.75);g.addColorStop(0,T.f);g.addColorStop(1,'#111113');bloc(x,0,0,w,h,70,g)};
const texte=()=>$('stexte').value.trim().toUpperCase();
const hasard=g=>()=>(g=(g*16807)%2147483647)/2147483647;
const plaque=(x,cx,cy,w,h,t,fond,coul)=>{if(!t)return;bloc(x,cx-w/2,cy-h/2,w,h,h/2,fond||T.c);ecrire(x,t,cx,cy,w-90,h*.6,coul||T.s)};
const chemin=(x,P)=>{x.beginPath();P.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath()};
const MODELES={
  decoupe:{nom:'Découpé',champ:'texte',w:900,h:1010,f(x){logo(x,450,0,820);plaque(x,450,880,780,160,texte())}},
  // cadre irisé autour du logo
  holo:{nom:'Holo',champ:'texte',w:960,h:1090,marge:0,f(x){
    const g=x.createLinearGradient(0,0,960,1090),R={'#e3120b':['#ffd0e6','#ff7a6b','#ffe9a8','#ff9ed2','#c8b8ff','#ff6b5e'],'#f4f4f4':['#ffffff','#c9d3e6','#f6e3ff','#d4fff4','#fff6d6','#b9c4d6'],'#f0b429':['#fff3c4','#f0b429','#ffe08a','#ffd0a0','#fff7dd','#d99a12'],'#37b4ff':['#d6f3ff','#5cc4ff','#c9b8ff','#a8ffe9','#e6f6ff','#2f8dff'],'#b9f227':['#f2ffc4','#b9f227','#a8ffe0','#fff59a','#e2ffd0','#7fd41a']}[T.c];
    R.forEach((c,i)=>g.addColorStop(i/(R.length-1),c));bloc(x,0,0,960,1090,110,g);
    x.save();x.beginPath();x.roundRect(0,0,960,1090,110);x.clip();x.globalAlpha=.3;x.fillStyle='#fff';for(let i=-6;i<16;i++){x.save();x.translate(i*110,0);x.transform(1,0,-.5,1,0,0);x.fillRect(300,0,26,1090);x.restore()}x.restore();
    contourer(x,c=>{logo(c,480,60,800);plaque(c,480,935,760,140,texte(),NOIR,'#fff')},960,1090,14,'#fff')}},
  // enseigne lumineuse
  neon:{nom:'Néon',champ:'texte',w:960,h:1100,f(x){
    bloc(x,0,0,960,1100,90,'#0c0a0d');const g=x.createRadialGradient(480,470,40,480,470,620);g.addColorStop(0,T.f+'cc');g.addColorStop(1,'#0c0a0d00');bloc(x,0,0,960,1100,90,g);
    const im=images.trait,c=toile(im.width,im.height),y=c.getContext('2d');y.drawImage(im,0,0);y.globalCompositeOperation='source-in';y.fillStyle=T.v;y.fillRect(0,0,c.width,c.height);
    x.shadowColor=T.v;for(const b of[60,26,10]){x.shadowBlur=b;pose(x,c,480,95,800)}x.shadowBlur=0;x.globalAlpha=.55;pose(x,im,480,95,800);x.globalAlpha=1;
    x.lineWidth=9;x.strokeStyle=T.v;x.shadowColor=T.v;for(const b of[50,18]){x.shadowBlur=b;x.beginPath();x.roundRect(42,42,876,1016,60);x.stroke()}
    const t=texte();if(t){let s=130;police(x,s);while(x.measureText(t).width>740)police(x,s-=4);x.textAlign='center';x.textBaseline='middle';x.lineWidth=6;x.lineJoin='round';for(const b of[50,20,8]){x.shadowBlur=b;x.strokeText(t,480,945)}x.shadowBlur=0;x.lineWidth=2;x.strokeStyle='#ffffffb0';x.strokeText(t,480,945)}x.shadowBlur=0}},
  // le gorille traverse le mur
  mur:{nom:'Mur cassé',champ:'texte',w:1060,h:1120,f(x){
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
  peinture:{nom:'Peinture',champ:'texte',w:1060,h:1160,f(x){
    const h=hasard(4242);x.fillStyle=T.c;x.beginPath();const P=Array.from({length:22},(_,i)=>{const a=i/22*6.2832,k=i%2?.82+h()*.1:.98+h()*.16;return[530+Math.cos(a)*430*k,440+Math.sin(a)*380*k]});
    P.forEach((p,i)=>{const q=P[(i+1)%22],m=[(p[0]+q[0])/2,(p[1]+q[1])/2];i?x.quadraticCurveTo(...p,...m):x.moveTo(...m)});{const p=P[0],q=P[1];x.quadraticCurveTo(...p,(p[0]+q[0])/2,(p[1]+q[1])/2)}x.fill();
    for(const[a,l,e]of[[180,900,34],[265,985,24],[690,960,30],[805,890,40],[890,830,22]]){bloc(x,a-e/2,520,e,l-520,e/2,T.c);x.beginPath();x.arc(a,l-e*.2,e*.72,0,7);x.fill()}
    for(let i=0;i<34;i++){const a=h()*6.283,d=440+h()*90,r=5+h()*h()*30;x.beginPath();x.arc(530+Math.cos(a)*d,440+Math.sin(a)*d*.86,r,0,7);x.fill()}
    contourer(x,c=>logo(c,530,60,850),1060,1160,10,'#fff');
    plaque(x,530,1050,780,150,texte(),NOIR,'#fff')}},
  // affiche rétro : rayons, trame et ruban
  retro:{nom:'Rétro',champ:'texte',w:1040,h:1080,f(x){
    x.save();x.beginPath();x.arc(520,540,470,0,7);x.fillStyle='#f3e7d0';x.fill();x.clip();
    for(let i=0;i<24;i+=2){x.beginPath();x.moveTo(520,600);x.arc(520,600,760,i*Math.PI/12,(i+1)*Math.PI/12);x.closePath();x.fillStyle=T.c==='#f4f4f4'?'#9a9da3':T.c;x.fill()}
    x.fillStyle='#0b0b0c';for(let r=0;r<26;r++)for(let c=0;c<44;c++){const X=c*24+(r%2?12:0),Y=640+r*18,s=Math.max(0,(Y-640)/420)*13;x.beginPath();x.arc(X,Y,s,0,7);x.fill()}
    x.restore();x.lineWidth=26;x.strokeStyle=NOIR;x.beginPath();x.arc(520,540,470,0,7);x.stroke();
    contourer(x,c=>pose(c,teint('gorille'),520,70,960),1040,1080,10,'#f3e7d0');
    const n=T.c==='#f4f4f4'?'#f4f4f4':T.c;x.fillStyle='#000';chemin(x,[[70,735],[160,690],[160,860],[70,905],[105,820]]);x.fill();chemin(x,[[970,735],[880,690],[880,860],[970,905],[935,820]]);x.fill();
    bloc(x,110,660,820,190,18,n);ecrire(x,'BIG DEAL GYM',520,755,740,150,T.s);
    plaque(x,520,925,560,104,texte(),NOIR,'#fff')}},
  // image qui saute
  glitch:{nom:'Glitch',champ:'texte',w:1000,h:1030,f(x){
    const c=toile(1000,1030),y=c.getContext('2d');logo(y,500,10,820);if(texte()){bloc(y,120,800,760,170,12,NOIR);ecrire(y,texte(),500,885,680,120,'#fff')}
    const ton=k=>{const t=toile(1000,1030),z=t.getContext('2d');z.drawImage(c,0,0);z.globalCompositeOperation='source-in';z.fillStyle=k;z.fillRect(0,0,1000,1030);return t},A=ton(T.c==='#f4f4f4'?'#9fa3a9':T.c),B=ton(T.c==='#37b4ff'?'#ff3d81':'#19e3ff'),h=hasard(99);
    let Y=0;while(Y<1030){const e=Math.min(1030-Y,14+h()*70|0),s=h()<.34?(h()-.5)*96:0;x.drawImage(A,0,Y,1000,e,s-16,Y,1000,e);x.drawImage(B,0,Y,1000,e,s+16,Y,1000,e);x.drawImage(c,0,Y,1000,e,s,Y,1000,e);Y+=e}
    x.globalAlpha=.16;x.globalCompositeOperation='source-atop';x.fillStyle='#000';for(let i=0;i<1030;i+=8)x.fillRect(0,i,1000,3)}},
  // t-shirt : BIG DEAL empilé derrière le gorille
  street:{nom:'Street',champ:'texte',w:1000,h:1180,f(x){
    bloc(x,0,0,1000,1180,60,NOIR);x.textAlign='center';x.textBaseline='middle';police(x,250);const k=900/x.measureText('BIG DEAL').width;
    for(let i=0;i<5;i++){x.save();x.translate(500,125+i*205);x.scale(k,.86);police(x,250);if(i===3){x.fillStyle=T.c;x.fillText('BIG DEAL',0,8)}else{x.lineWidth=3.500;x.strokeStyle=i===4?T.v:'#6b6f75';x.strokeText('BIG DEAL',0,8)}x.restore()}
    x.save();x.shadowColor='#000';x.shadowBlur=60;pose(x,teint('gorille'),500,130,820);x.restore();
    const g=x.createLinearGradient(0,560,0,670);g.addColorStop(0,'#0b0b0c00');g.addColorStop(1,'#0b0b0c');x.fillStyle=g;x.fillRect(60,560,880,102);
    x.save();x.translate(500,745);x.scale(k,.86);police(x,250);x.fillStyle=T.c;x.fillText('BIG DEAL',0,8);x.restore();
    ecrire(x,texte()?texte()+'  /  DELÉMONT':'GYM  /  DELÉMONT',500,1105,860,58,'#fff')}},
  blason:{nom:'Blason',champ:'texte',w:940,h:1120,f(x){
    const forme=k=>{x.save();x.translate(470,540);x.scale(k,k);x.beginPath();x.moveTo(0,-540);x.bezierCurveTo(150,-450,320,-430,465,-450);x.bezierCurveTo(490,20,360,390,0,575);x.bezierCurveTo(-360,390,-490,20,-465,-450);x.bezierCurveTo(-320,-430,-150,-450,0,-540);x.closePath();x.restore()};
    forme(1);x.fillStyle=T.c;x.fill();forme(.95);x.fillStyle=NOIR;x.fill();forme(.915);x.lineWidth=5;x.strokeStyle=T.c;x.stroke();const g=x.createRadialGradient(470,430,20,470,430,480);g.addColorStop(0,T.f);g.addColorStop(1,NOIR);x.fillStyle=g;x.fill();
    logo(x,470,165,650);const t=texte();ecrire(x,t||'DELÉMONT',470,815,470,92,'#fff');if(t)ecrire(x,'DELÉMONT',470,905,300,46,T.v)}},
  tampon:{nom:'Tampon',champ:'texte',w:960,h:960,f(x){
    x.beginPath();x.arc(480,480,470,0,7);x.fillStyle=T.c;x.fill();x.beginPath();x.arc(480,480,345,0,7);x.fillStyle=NOIR;x.fill();logo(x,480,255,500);
    const arc=(t,haut)=>{police(x,84);x.fillStyle=T.s;x.textAlign='center';x.textBaseline='middle';const R=408,e=8;let tot=[...t].reduce((s,c)=>s+x.measureText(c).width+e,0);const k=Math.min(1,2.5*R/tot);police(x,84*k);const L=[...t].map(c=>x.measureText(c).width+e*k);tot=L.reduce((a,b)=>a+b,0);let a=-tot/2;[...t].forEach((c,i)=>{const an=(a+L[i]/2)/R*(haut?1:-1);x.save();x.translate(480,480);x.rotate(an);x.translate(0,haut?-R:R);x.fillText(c,0,4);x.restore();a+=L[i]})};
    arc(texte()||'BIG DEAL GYM',true);arc('DELÉMONT',false)}},
  jour:{nom:'Muscles',champ:'corps',w:900,h:1060,f(x){carte(x,900,1060);ecrire(x,'JOUR '+etat.corps.toUpperCase(),450,120,780,150,'#fff');
    anat.traces(MUSCLES[etat.corps].split(' ')).forEach((v,i)=>{x.save();x.translate(60+i*400,215);x.scale(1.9,1.9);for(const[d,c]of[[v.base,'#26282c'],[v.repos,'#6d7278'],[v.actif,T.v]]){x.fillStyle=c;x.fill(new Path2D(d))}x.restore()});logo(x,450,800,250)}},
  exercice:{nom:'Exercice',champ:'exo',w:960,h:1010,async f(x){const m=by(etat.exo);carte(x,960,1010);
    // même dessin que dans l'app, sans le sol
    const svg=draw(m,.6).replace(/<rect y="185" width="320" height="15" fill="#17181a"\/>/,'').replaceAll('#e3120b',T.v);
    x.drawImage(await image('data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="848" viewBox="0 -12 320 212">${svg}</svg>`)),40,40,880,583);
    const l=lignes(m.n.toUpperCase());l.forEach((t,i)=>ecrire(x,t,480,(l.length>1?700:750)+i*118,840,112,'#fff'));ecrire(x,'BIG DEAL GYM',480,935,800,58,T.v)}}
};
// dessine un élément avec un liseré autour
function contourer(x,f,w,h,e,couleur){const a=toile(w,h);f(a.getContext('2d'));const b=toile(w,h),y=b.getContext('2d');y.drawImage(a,0,0);y.globalCompositeOperation='source-in';y.fillStyle=couleur;y.fillRect(0,0,w,h);for(let i=0;i<24;i++)x.drawImage(b,Math.cos(i*Math.PI/12)*e,Math.sin(i*Math.PI/12)*e);x.drawImage(a,0,0)}
// contour blanc, comme un autocollant découpé
async function sticker(id){
  T=TEINTES[etat.teinte];const d=MODELES[id],B=22,brut=toile(d.w+2*B,d.h+2*B),x=brut.getContext('2d');x.translate(B,B);await d.f(x);
  const om=toile(brut.width,brut.height),o=om.getContext('2d');o.drawImage(brut,0,0);o.globalCompositeOperation='source-in';o.fillStyle='#fff';o.fillRect(0,0,om.width,om.height);
  const c=toile(brut.width,brut.height),y=c.getContext('2d');for(let i=0;i<32;i++)y.drawImage(om,Math.cos(i*Math.PI/16)*(B-6),Math.sin(i*Math.PI/16)*(B-6));
  y.drawImage(brut,0,0);return c;
}
function couvrir(x,im,w,h,py=.5){const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,k=Math.max(w/iw,h/ih);x.drawImage(im,(w-iw*k)/2,(h-ih*k)*py,iw*k,ih*k)}
async function rendre(){
  const moi=++tour;blob=null;await preparer();const s=await sticker(etat.modele);if(moi!==tour)return;
  const r=$('rendu'),x=r.getContext('2d');
  if(etat.fond==='rien'){r.width=s.width;r.height=s.height;x.drawImage(s,0,0)}
  else{r.width=1080;r.height=1920;const mur=etat.fond==='mur';
    couvrir(x,mur?images.mur:etat.photo,1080,1920);
    if(mur){const g=x.createLinearGradient(0,0,0,1920);g.addColorStop(0,'#070707cc');g.addColorStop(.5,'#07070766');g.addColorStop(1,'#070707ee');x.fillStyle=g;x.fillRect(0,0,1080,1920)}
    const k=Math.min(mur?860/s.width:680/s.width,mur?1000/s.height:640/s.height),w=s.width*k,h=s.height*k;
    x.drawImage(s,(1080-w)/2,mur?(1920-h)/2:1600-h,w,h)}
  $('apercu').classList.toggle('plein',etat.fond!=='rien');
  const b=await new Promise(ok=>r.toBlob(ok,'image/png'));if(moi===tour)blob=b;
}
function preparer(){return pret||(pret=Promise.all([image('images/logo-sticker.webp').then(i=>images.logo=i),image('images/gorille-sticker.webp').then(i=>images.gorille=i),image('images/trait-sticker.webp').then(i=>images.trait=i),image('images/mural.webp').then(i=>images.mur=i),document.fonts.load('80px Anton','AÉ')]).catch(e=>{pret=null;throw e}))}
let serie=0;
async function vignettes(){const moi=++serie;await preparer();for(const id in MODELES){await new Promise(o=>setTimeout(o,20));if(moi!==serie)return;const s=await sticker(id),c=$('modeles').querySelector(`[data-s=${id}] canvas`),k=136/Math.max(s.width,s.height);c.width=s.width*k;c.height=s.height*k;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(s,0,0,c.width,c.height)}}
function ui(){
  const ch=MODELES[etat.modele].champ;for(const c of['texte','corps','exo'])$('l'+c).hidden=c!==ch;
  document.querySelectorAll('#modeles button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===etat.modele));
  document.querySelectorAll('#teintes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===etat.teinte));
  document.querySelectorAll('#fonds button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===etat.fond));
  $('smot').textContent=etat.fond==='rien'?'Touche « Copier », puis colle le sticker dans ta story.':'Image au format story, prête à publier.';
}
const dire=t=>$('smot').textContent=t;
const maj=()=>{ui();rendre().catch(()=>dire('Le sticker n’a pas pu se charger. Vérifie ta connexion et réessaie.'))};
$('modeles').innerHTML=Object.entries(MODELES).map(([i,m])=>`<button data-s="${i}"><canvas></canvas><span>${m.nom}</span></button>`).join('');
$('teintes').innerHTML=Object.entries(TEINTES).map(([i,t])=>`<button data-c="${i}" aria-label="${t.n}"><i style="background:${t.c}"></i></button>`).join('');
$('teintes').onclick=e=>{const b=e.target.closest('button');if(b){etat.teinte=b.dataset.c;maj();vignettes().catch(()=>{})}};
$('scorps').innerHTML=ORD.map(g=>`<option>${g}</option>`).join('');
$('sexo').innerHTML=ORD.map(g=>`<optgroup label="${g}">${M.filter(m=>m.g===g).map(m=>`<option value="${m.id}"${m.id===etat.exo?' selected':''}>${m.n}</option>`).join('')}</optgroup>`).join('');
$('modeles').onclick=e=>{const b=e.target.closest('button');if(b){etat.modele=b.dataset.s;maj()}};
let att=0;$('stexte').oninput=()=>{blob=null;clearTimeout(att);att=setTimeout(maj,200)};
$('scorps').onchange=e=>{etat.corps=e.target.value;maj()};
$('sexo').onchange=e=>{etat.exo=e.target.value;maj()};
$('fonds').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.f==='photo'){$('sphoto').value='';$('sphoto').click();return}etat.fond=b.dataset.f;maj()};
$('sphoto').onchange=async e=>{const f=e.target.files[0];if(!f)return;const u=URL.createObjectURL(f);try{etat.photo=await image(u);etat.fond='photo';maj()}catch(x){dire('Cette photo ne s’ouvre pas. Essaie avec une autre.')}};
const fichier=()=>new File([blob],'big-deal-gym.png',{type:'image/png'}),attendre=async()=>{for(let i=0;i<50&&!blob;i++)await new Promise(o=>setTimeout(o,60));return blob};
const enregistrer=async()=>{if(!await attendre())return;const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='big-deal-gym.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);dire('Image enregistrée sur ton téléphone.')};
$('spartager').onclick=async()=>{
  if(!blob)await attendre();if(!blob)return;const d={files:[fichier()]};
  if(!navigator.canShare||!navigator.canShare(d))return enregistrer();
  try{await navigator.share(d)}catch(e){if(e.name!=='AbortError')dire('Le partage n’a pas marché. Essaie « Copier » ou « Enregistrer ».')}};
$('senreg').onclick=enregistrer;
$('scopier').onclick=async()=>{try{await navigator.clipboard.write([new ClipboardItem({'image/png':attendre()})]);dire(etat.fond==='rien'?'Sticker copié. Ouvre ta story et colle-le dessus.':'Image copiée.')}catch(e){dire('Ton téléphone ne permet pas de copier. Utilise « Partager » ou « Enregistrer ».')}};
let vu=false;const ouvrir=()=>{if(location.hash==='#story'&&!vu){vu=true;maj();vignettes().catch(()=>{vu=false})}};
addEventListener('hashchange',ouvrir);ouvrir();
}
