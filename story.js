'use strict';
// Onglet Story : stickers PNG dessinés sur le téléphone. Rien n'est envoyé ni enregistré.
{
const $=i=>document.getElementById(i);
const ROUGE='#e3120b',NOIR='#0b0b0c',BLANC='#f4f4f4',GRIS='#c9ccd0';
const etat={modele:'decoupe',teinte:'rouge',fond:'rien',photo:null};
const images={};let pret=null,blob=null,tour=0;
const image=src=>new Promise((ok,non)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=non;i.src=src});
const toile=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const police=(x,t,f)=>x.font=`${f?'700 ':''}${t}px ${f||"Anton, Impact, sans-serif"}`;
// écrit au centre, en réduisant la taille si le texte est trop long
function ecrire(x,t,cx,cy,max,taille,couleur,f){let s=taille;police(x,s,f);while(s>24&&x.measureText(t).width>max)police(x,s-=4,f);x.fillStyle=couleur;x.textAlign='center';x.textBaseline='middle';x.fillText(t,cx,cy+s*.04);return s}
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
    for(let i=0;i<24;i+=2){x.beginPath();x.moveTo(520,600);x.arc(520,600,760,i*Math.PI/12,(i+1)*Math.PI/12);x.closePath();x.fillStyle=T.c==='#f4f4f4'?'#9a9da3':T.c;x.fill()}
    x.fillStyle='#0b0b0c';for(let r=0;r<26;r++)for(let c=0;c<44;c++){const X=c*24+(r%2?12:0),Y=640+r*18,s=Math.max(0,(Y-640)/420)*13;x.beginPath();x.arc(X,Y,s,0,7);x.fill()}
    x.restore();x.lineWidth=26;x.strokeStyle=NOIR;x.beginPath();x.arc(520,540,470,0,7);x.stroke();
    contourer(x,c=>pose(c,teint('gorille'),520,70,960),1040,1080,10,'#f3e7d0');
    const n=T.c==='#f4f4f4'?'#f4f4f4':T.c;x.fillStyle='#000';chemin(x,[[70,735],[160,690],[160,860],[70,905],[105,820]]);x.fill();chemin(x,[[970,735],[880,690],[880,860],[970,905],[935,820]]);x.fill();
    bloc(x,110,660,820,190,18,n);ecrire(x,'BIG DEAL GYM',520,755,740,150,T.s);
    plaque(x,520,925,560,104,texte(),NOIR,'#fff')}},
  // image qui saute
  glitch:{nom:'Glitch',champ:'texte',w:1000,h:()=>texte()?1030:760,f(x){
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
  tampon:{nom:'Tampon',champ:'texte',w:960,h:960,f(x){
    x.beginPath();x.arc(480,480,470,0,7);x.fillStyle=T.c;x.fill();x.beginPath();x.arc(480,480,345,0,7);x.fillStyle=NOIR;x.fill();logo(x,480,255,500);
    const arc=(t,haut)=>{police(x,84);x.fillStyle=T.s;x.textAlign='center';x.textBaseline='middle';const R=408,e=8;let tot=[...t].reduce((s,c)=>s+x.measureText(c).width+e,0);const k=Math.min(1,2.5*R/tot);police(x,84*k);const L=[...t].map(c=>x.measureText(c).width+e*k);tot=L.reduce((a,b)=>a+b,0);let a=-tot/2;[...t].forEach((c,i)=>{const an=(a+L[i]/2)/R*(haut?1:-1);x.save();x.translate(480,480);x.rotate(an);x.translate(0,haut?-R:R);x.fillText(c,0,4);x.restore();a+=L[i]})};
    arc(texte()||'BIG DEAL GYM',true);arc('DELÉMONT',false)}},
};
// ---- carte : vrai contour des cantons (Natural Earth, domaine public)
const SALLE=[7.345,47.354],LARG=.6775; // position de la salle ; cos(47°)
const projet=(o,k,X,Y)=>([a,b])=>[X+(a-o[0])*LARG*k,Y+(o[1]-b)*k];
const tracer=(x,n,p)=>{x.beginPath();for(const r of images.cantons[n]){for(let i=0;i<r.length;i+=2){const q=p([r[i],r[i+1]]);i?x.lineTo(...q):x.moveTo(...q)}x.closePath()}};
function epingle(x,X,Y,R,anneau,ombre=40){x.save();x.translate(X,Y);x.shadowColor='#000a';x.shadowBlur=ombre;x.shadowOffsetY=ombre/3;x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-R*.35,-R*.75,-R*1.12,-R*1.2,-R*1.12,-R*2.05);x.arc(0,-R*2.05,R*1.12,Math.PI,0);x.bezierCurveTo(R*1.12,-R*1.2,R*.35,-R*.75,0,0);x.fillStyle=anneau;x.fill();x.restore();
  x.save();x.beginPath();x.arc(X,Y-R*2.05,R*.95,0,7);x.fillStyle=NOIR;x.fill();x.clip();pose(x,teint('gorille'),X,Y-R*2.72,R*2.1);x.restore()}
const point=(x,p,r,c)=>{x.beginPath();x.arc(...p,r,0,7);x.fillStyle=c;x.fill()};
const gauche=(x,t,X,Y,s,c,f)=>{police(x,s,f);x.textAlign='left';x.textBaseline='middle';x.fillStyle=c;x.fillText(t,X,Y)};
const COND="'Barlow Condensed', sans-serif";
const nuit=(x,cy=900)=>{x.fillStyle='#0a0a0b';x.fillRect(0,0,1080,1920);const g=x.createRadialGradient(540,cy,40,540,cy,980);g.addColorStop(0,T.f);g.addColorStop(1,'#0a0a0b00');x.fillStyle=g;x.fillRect(0,0,1080,1920)};
// canton en relief
function jura(x,k,X,Y,ep){const o=[6.838,47.4992];for(let i=ep;i>0;i-=2){tracer(x,'Jura',projet(o,k,X,Y+i));x.fillStyle=i>ep-4?'#000':T.f;x.fill()}
  const p=projet(o,k,X,Y);tracer(x,'Jura',p);x.fillStyle=T.c;x.fill();x.save();x.clip();const g=x.createLinearGradient(0,Y,0,Y+k*.36);g.addColorStop(0,'#ffffff40');g.addColorStop(.5,'#ffffff00');g.addColorStop(1,'#00000055');x.fillStyle=g;x.fillRect(0,0,2000,2000);x.restore();return p}
// disque de fonte vu de face
function disque(x,cx,cy,R){
  const anneau=(r,a,b)=>{const g=x.createLinearGradient(cx-r,cy-r,cx+r,cy+r);g.addColorStop(0,a);g.addColorStop(1,b);x.beginPath();x.arc(cx,cy,r,0,7);x.fillStyle=g;x.fill()};
  anneau(R,'#4b4e54','#0d0d0f');anneau(R*.97,'#1d1e21','#2b2d31');anneau(R*.93,T.c,T.c);x.save();x.globalAlpha=.28;anneau(R*.93,'#ffffff','#000000');x.restore();anneau(R*.66,'#0d0d0f','#4b4e54');anneau(R*.64,'#26282c','#101113');
  const t='BIG DEAL GYM   DELÉMONT   ',rr=R*.795;police(x,R*.19);const L=[...t].map(c=>x.measureText(c).width),tot=L.reduce((a,b)=>a+b,0),pas=(Math.PI*2*rr-tot)/t.length;let a=-L[0]/2-(tot+pas*t.length)*.22;x.textAlign='center';x.textBaseline='middle';x.fillStyle=T.s;
  [...t].forEach((c,i)=>{x.save();x.translate(cx,cy);x.rotate((a+L[i]/2)/rr);x.translate(0,-rr);x.fillText(c,0,R*.01);x.restore();a+=L[i]+pas});
  logo(x,cx,cy-R*.42,R*.96)}
const jour=()=>new Date().toLocaleDateString('fr-CH',{day:'2-digit',month:'2-digit',year:'numeric'});
const code=(x,X,Y,w,h,c)=>{const r=hasard(2800);x.fillStyle=c;let a=X;while(a<X+w-14){const e=3+(r()*4|0)*3;x.fillRect(a,Y,e,h);a+=e+4+(r()*3|0)*3}};
Object.assign(MODELES,{
  jura:{nom:'Jura',champ:'',w:1080,h:1000,f(x){const p=jura(x,2110,25,235,44);point(x,p([7.0752,47.4156]),10,T.s);point(x,p([6.9967,47.2556]),10,T.s);gauche(x,'Porrentruy',...p([7.09,47.4156]),40,T.s,COND);gauche(x,'Saignelégier',...p([7.011,47.2556]),36,T.s,COND);epingle(x,...p(SALLE),150,'#fff',0)}},
  disque:{nom:'Disque',champ:'',w:1000,h:1000,f(x){disque(x,500,500,496)}},
  ticket:{nom:'Ticket',champ:'',w:1180,h:560,f(x){
    x.beginPath();x.roundRect(0,0,1180,560,36);for(const Y of[0,560]){x.moveTo(870,Y);x.arc(836,Y,34,0,7)}x.fillStyle=T.c;x.fill('evenodd');
    x.save();x.globalCompositeOperation='destination-out';for(const Y of[0,560]){x.beginPath();x.arc(836,Y,34,0,7);x.fill()}x.restore();
    x.setLineDash([14,14]);x.lineWidth=5;x.strokeStyle=T.s;x.beginPath();x.moveTo(836,50);x.lineTo(836,510);x.stroke();x.setLineDash([]);
    bloc(x,34,34,330,492,22,NOIR);x.save();x.beginPath();x.roundRect(34,34,330,492,22);x.clip();pose(x,teint('gorille'),199,190,520);x.restore();
    gauche(x,'BIG DEAL GYM',400,120,78,T.s);gauche(x,'Entrée du jour',402,226,46,T.s,COND);gauche(x,jour(),400,315,92,T.s);gauche(x,'Rue Saint-Georges 6, Delémont',402,440,33,T.s,COND);
    x.save();x.translate(1010,280);x.rotate(Math.PI/2);code(x,-210,-95,420,130,T.s);police(x,46);x.textAlign='center';x.textBaseline='middle';x.fillText('DELÉMONT',0,80);x.restore()}}
});
// ---- grands visuels, format story
const GRANDS={
  gcarte:{nom:'Carte du Jura',f(x){nuit(x,1050);
    const o=[6.838,47.4992],k=1960,p0=projet(o,k,62,960);x.lineWidth=2.5;x.strokeStyle='#ffffff1f';for(const n in images.cantons){tracer(x,n,p0);x.stroke()}
    logo(x,540,120,560);ecrire(x,'AU CŒUR DU JURA',540,735,900,120,'#fff');
    const p=jura(x,k,62,960,52);point(x,p([7.0752,47.4156]),11,T.s);point(x,p([6.9967,47.2556]),11,T.s);gauche(x,'Porrentruy',...p([7.091,47.4156]),38,T.s,COND);gauche(x,'Saignelégier',...p([7.011,47.2556]),35,T.s,COND);
    const q=p(SALLE);x.strokeStyle=T.s;for(const[r,a]of[[40,.8],[70,.45],[100,.2]]){x.globalAlpha=a;x.lineWidth=5;x.beginPath();x.ellipse(q[0],q[1],r,r*.5,0,0,7);x.stroke()}x.globalAlpha=1;epingle(x,...q,112,'#fff');
    ecrire(x,'DELÉMONT',540,1700,900,170,T.v);ecrire(x,'47.354° N    7.345° E',540,1815,800,50,'#d0d3d7',COND)}},
  gsuisse:{nom:'Suisse',f(x){nuit(x,1000);
    const p=projet([5.956,47.808],328,36,740);for(const n in images.cantons){tracer(x,n,p);x.fillStyle='#2b2d32';x.fill();x.lineWidth=2;x.strokeStyle='#5d6169';x.stroke()}
    x.save();x.shadowColor=T.v;x.shadowBlur=60;tracer(x,'Jura',p);x.fillStyle=T.c;x.fill();x.fill();x.restore();epingle(x,...p(SALLE),84,T.c);
    ecrire(x,'BIG DEAL GYM',540,210,940,220,'#fff');ecrire(x,'DELÉMONT, SUISSE',540,370,800,88,T.v);
    contourer(x,c=>logo(c,540,1440,440),1080,1920,1,'#0000')}},
  gouvert:{nom:'Enseigne',f(x){
    const h=hasard(12);x.fillStyle='#0d0d0f';x.fillRect(0,0,1080,1920);for(let r=0;r<30;r++)for(let c=-1;c<8;c++){const n=26+h()*13|0;x.fillStyle=`rgb(${n},${n},${n+3})`;x.fillRect(c*156+(r%2?78:0)+4,r*66+4,148,58)}
    const g=x.createRadialGradient(540,760,60,540,760,900);g.addColorStop(0,T.c+'70');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,1080,1920);const v=x.createLinearGradient(0,0,0,1920);v.addColorStop(0,'#000b');v.addColorStop(.3,'#0000');v.addColorStop(.8,'#0000');v.addColorStop(1,'#000c');x.fillStyle=v;x.fillRect(0,0,1080,1920);
    const im=images.trait,c=toile(im.width,im.height),y=c.getContext('2d');y.drawImage(im,0,0);y.globalCompositeOperation='source-in';y.fillStyle=T.v;y.fillRect(0,0,c.width,c.height);x.shadowColor=T.v;for(const b of[80,34,12]){x.shadowBlur=b;pose(x,c,540,250,940)}x.shadowBlur=0;x.globalAlpha=.6;pose(x,im,540,250,940);x.globalAlpha=1;
    const neon=(t,Y,s,k)=>{police(x,s);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.strokeStyle=k;x.shadowColor=k;x.lineWidth=s/22;for(const b of[70,28,10]){x.shadowBlur=b;x.strokeText(t,540,Y)}x.shadowBlur=0;x.lineWidth=2.5;x.strokeStyle='#ffffffc0';x.strokeText(t,540,Y)};
    neon('OUVERT',1290,270,'#fff4dc');neon('5H À 23H',1520,150,T.v);neon('TOUS LES JOURS',1680,80,'#fff4dc')}},
  gmission:{nom:'Affiche',f(x){x.fillStyle=T.c;x.fillRect(0,0,1080,1920);x.save();x.globalAlpha=.09;x.fillStyle='#000';for(let i=0;i<30;i+=2){x.beginPath();x.moveTo(540,1250);x.arc(540,1250,1700,i*Math.PI/15,(i+1)*Math.PI/15);x.fill()}x.restore();
    ['TON OBJECTIF.','NOTRE MISSION.'].forEach((t,i)=>{police(x,100);const s=970/x.measureText(t).width*100;ecrire(x,t,540,190+i*235,1000,s,i?NOIR:T.s)});
    contourer(x,c=>pose(c,teint('gorille'),540,640,1560),1080,1920,8,'#fff');x.fillStyle=NOIR;x.fillRect(0,1560,1080,360);police(x,100);const s=960/x.measureText('BIG DEAL GYM').width*100;ecrire(x,'BIG DEAL GYM',540,1690,1000,s,'#fff');ecrire(x,'RUE SAINT-GEORGES 6, DELÉMONT',540,1846,960,50,T.v)}},
  gdisque:{nom:'Fonte',f(x){nuit(x,960);x.save();x.shadowColor='#000';x.shadowBlur=90;x.shadowOffsetY=40;x.beginPath();x.arc(540,900,500,0,7);x.fillStyle='#000';x.fill();x.restore();disque(x,540,900,505);police(x,100);const s=940/x.measureText('SOULÈVE LOURD').width*100;ecrire(x,'SOULÈVE LOURD',540,215,1000,s,'#fff');ecrire(x,'DELÉMONT, JURA',540,1640,900,130,T.v)}},
  gmagazine:{nom:'Magazine',photo:true,champ:'texte',f(x){couvrir(x,etat.photo||images.mur,1080,1920);const g=x.createLinearGradient(0,0,0,1920);g.addColorStop(0,'#000000b0');g.addColorStop(.26,'#00000010');g.addColorStop(.58,'#00000010');g.addColorStop(1,'#000000e6');x.fillStyle=g;x.fillRect(0,0,1080,1920);
    police(x,100);const s=1000/x.measureText('BIG DEAL').width*100;ecrire(x,'BIG DEAL',540,275,1040,s,T.v);gauche(x,'Delémont, '+jour(),44,60,44,'#fff',COND);
    gauche(x,'L’ÉDITION',44,1400,70,T.v);const t=texte()||'MUSCLE';let z=230;police(x,z);while(x.measureText(t).width>980)police(x,z-=6);gauche(x,t,44,1440+z*.62,z,'#fff');gauche(x,'Force, sueur et fonte à Delémont',44,1745,56,'#fff',COND);
    bloc(x,800,1780,236,96,8,'#fff');code(x,818,1792,205,72,'#000');logo(x,130,1775,130)}}
};
for(const i in GRANDS)MODELES[i]=Object.assign({grand:true,w:1080,h:1920,champ:''},GRANDS[i]);
const ORDRE=['decoupe','jura','disque','ticket','neon','mur','street','peinture','retro','glitch','tampon'];
// dessine un élément avec un liseré autour
function contourer(x,f,w,h,e,couleur){const a=toile(w,h);f(a.getContext('2d'));const b=toile(w,h),y=b.getContext('2d');y.drawImage(a,0,0);y.globalCompositeOperation='source-in';y.fillStyle=couleur;y.fillRect(0,0,w,h);for(let i=0;i<24;i++)x.drawImage(b,Math.cos(i*Math.PI/12)*e,Math.sin(i*Math.PI/12)*e);x.drawImage(a,0,0)}
// contour blanc, comme un autocollant découpé
async function sticker(id){
  T=TEINTES[etat.teinte];const d=MODELES[id],w=d.w,h=typeof d.h==='function'?d.h():d.h;if(d.grand){const c=toile(w,h);d.f(c.getContext('2d'));return c}
  const B=22,brut=toile(w+2*B,h+2*B),x=brut.getContext('2d');x.translate(B,B);d.f(x,w,h);
  const om=toile(brut.width,brut.height),o=om.getContext('2d');o.drawImage(brut,0,0);o.globalCompositeOperation='source-in';o.fillStyle='#fff';o.fillRect(0,0,om.width,om.height);
  const c=toile(brut.width,brut.height),y=c.getContext('2d');for(let i=0;i<32;i++)y.drawImage(om,Math.cos(i*Math.PI/16)*(B-6),Math.sin(i*Math.PI/16)*(B-6));
  y.drawImage(brut,0,0);return c;
}
function couvrir(x,im,w,h,py=.5){const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,k=Math.max(w/iw,h/ih);x.drawImage(im,(w-iw*k)/2,(h-ih*k)*py,iw*k,ih*k)}
async function rendre(){
  const moi=++tour;blob=null;await preparer();const s=await sticker(etat.modele);if(moi!==tour)return;
  const r=$('rendu'),x=r.getContext('2d');
  const seul=etat.fond==='rien'||MODELES[etat.modele].grand;
  if(seul){r.width=s.width;r.height=s.height;x.drawImage(s,0,0)}
  else{r.width=1080;r.height=1920;const mur=etat.fond==='mur';
    couvrir(x,mur?images.mur:etat.photo,1080,1920);
    if(mur){const g=x.createLinearGradient(0,0,0,1920);g.addColorStop(0,'#070707cc');g.addColorStop(.5,'#07070766');g.addColorStop(1,'#070707ee');x.fillStyle=g;x.fillRect(0,0,1080,1920)}
    const k=Math.min(mur?860/s.width:680/s.width,mur?1000/s.height:640/s.height),w=s.width*k,h=s.height*k;
    x.drawImage(s,(1080-w)/2,mur?(1920-h)/2:1600-h,w,h)}
  $('apercu').classList.toggle('plein',r.height===1920);
  const b=await new Promise(ok=>r.toBlob(ok,'image/png'));if(moi===tour)blob=b;
}
function preparer(){return pret||(pret=Promise.all([image('images/logo-sticker.webp').then(i=>images.logo=i),image('images/gorille-sticker.webp').then(i=>images.gorille=i),image('images/trait-sticker.webp').then(i=>images.trait=i),image('images/mural.webp').then(i=>images.mur=i),fetch('images/cantons.json').then(r=>r.json()).then(j=>images.cantons=j),document.fonts.load('700 40px "Barlow Condensed"','AÉ'),document.fonts.load('80px Anton','AÉ')]).catch(e=>{pret=null;throw e}))}
let serie=0;
async function vignettes(){const moi=++serie;await preparer();for(const id of liste()){await new Promise(o=>setTimeout(o,20));if(moi!==serie)return;const s=await sticker(id),c=$('modeles').querySelector(`[data-s=${id}] canvas`),k=136/Math.max(s.width,s.height);c.width=s.width*k;c.height=s.height*k;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(s,0,0,c.width,c.height)}}
function ui(){
  const m=MODELES[etat.modele];$('ltexte').hidden=!m.champ;$('fonds').hidden=!!m.grand;$('sphotob').hidden=!m.photo;
  document.querySelectorAll('#familles button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.g==='1')===!!m.grand));
  document.querySelectorAll('#modeles button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===etat.modele));
  document.querySelectorAll('#teintes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===etat.teinte));
  document.querySelectorAll('#fonds button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===etat.fond));
  $('smot').textContent=!m.grand&&etat.fond==='rien'?'Touche « Copier », puis colle le sticker dans ta story.':'Image au format story, prête à publier.';
}
const dire=t=>$('smot').textContent=t;
const maj=()=>{ui();rendre().catch(()=>dire('Le sticker n’a pas pu se charger. Vérifie ta connexion et réessaie.'))};
const liste=()=>MODELES[etat.modele].grand?Object.keys(GRANDS):ORDRE;
const menu=()=>{$('modeles').innerHTML=liste().map(i=>`<button data-s="${i}"><canvas></canvas><span>${MODELES[i].nom}</span></button>`).join('');$('modeles').scrollLeft=0};menu();
$('familles').onclick=e=>{const b=e.target.closest('button');if(!b)return;const g=b.dataset.g==='1';if(g===!!MODELES[etat.modele].grand)return;etat.modele=g?'gcarte':'decoupe';menu();maj();vignettes().catch(()=>{})};
$('sphotob').onclick=()=>{$('sphoto').value='';$('sphoto').click()};
$('teintes').innerHTML=Object.entries(TEINTES).map(([i,t])=>`<button data-c="${i}" aria-label="${t.n}"><i style="background:${t.c}"></i></button>`).join('');
$('teintes').onclick=e=>{const b=e.target.closest('button');if(b){etat.teinte=b.dataset.c;maj();vignettes().catch(()=>{})}};
$('modeles').onclick=e=>{const b=e.target.closest('button');if(b){etat.modele=b.dataset.s;maj()}};
let att=0;$('stexte').oninput=()=>{blob=null;clearTimeout(att);att=setTimeout(maj,200)};
$('fonds').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.f==='photo'){$('sphoto').value='';$('sphoto').click();return}etat.fond=b.dataset.f;maj()};
$('sphoto').onchange=async e=>{const f=e.target.files[0];if(!f)return;const u=URL.createObjectURL(f);try{etat.photo=await image(u);if(!MODELES[etat.modele].photo)etat.fond='photo';maj()}catch(x){dire('Cette photo ne s’ouvre pas. Essaie avec une autre.')}};
const fichier=()=>new File([blob],'big-deal-gym.png',{type:'image/png'}),attendre=async()=>{for(let i=0;i<50&&!blob;i++)await new Promise(o=>setTimeout(o,60));return blob};
const enregistrer=async()=>{if(!await attendre())return;const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='big-deal-gym.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);dire('Image enregistrée sur ton téléphone.')};
$('spartager').onclick=async()=>{
  if(!blob)await attendre();if(!blob)return;const d={files:[fichier()]};
  if(!navigator.canShare||!navigator.canShare(d))return enregistrer();
  try{await navigator.share(d)}catch(e){if(e.name!=='AbortError')dire('Le partage n’a pas marché. Essaie « Copier » ou « Enregistrer ».')}};
$('senreg').onclick=enregistrer;
$('scopier').onclick=async()=>{try{await navigator.clipboard.write([new ClipboardItem({'image/png':attendre()})]);dire(etat.fond==='rien'&&!MODELES[etat.modele].grand?'Sticker copié. Ouvre ta story et colle-le dessus.':'Image copiée.')}catch(e){dire('Ton téléphone ne permet pas de copier. Utilise « Partager » ou « Enregistrer ».')}};
let vu=false;const ouvrir=()=>{if(location.hash==='#story'&&!vu){vu=true;maj();vignettes().catch(()=>{vu=false})}};
addEventListener('hashchange',ouvrir);ouvrir();
}
