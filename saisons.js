'use strict';
// Habillage de saison : décor de l'accueil et stickers. Tout change seul, selon la date du téléphone.
// Pour voir une saison à l'avance : ajouter ?saison=noel (ou an, ete, aout, halloween, aucune) à l'adresse.
const SAISONS={
  an:{nom:'Nouvel an',du:[12,27],au:[1,6]},
  ete:{nom:'Été',du:[6,21],au:[8,31]},
  aout:{nom:'1er août',du:[7,28],au:[8,2]},
  halloween:{nom:'Halloween',du:[10,15],au:[10,31]},
  noel:{nom:'Noël',du:[12,1],au:[12,26]}};
const Saison=(()=>{
const R='#e3120b',RF='#8f0d08',VIF='#ff4a3d',N='#0b0b0c',B='#f4f4f4',PI=Math.PI;
const jour=new Date(),demande=new URLSearchParams(location.search).get('saison');
const dans=(d,{du,au})=>{const n=(d.getMonth()+1)*100+d.getDate(),a=du[0]*100+du[1],b=au[0]*100+au[1];return a<=b?n>=a&&n<=b:n>=a||n<=b};
// la plus courte période gagne : le 1er août passe avant l'été
const trouver=d=>['aout','an','noel','halloween','ete'].find(k=>dans(d,SAISONS[k]))||'';
const id=demande!==null?(SAISONS[demande]?demande:''):trouver(jour);
const annee=jour.getMonth()===11||demande==='an'&&jour.getMonth()>5?jour.getFullYear()+1:jour.getFullYear();
const hasard=g=>()=>(g=(g*16807)%2147483647)/2147483647;
const toile=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const TITRE={noel:['JOYEUX','NOËL'],an:['BONNE ANNÉE',String(annee)],halloween:['HAPPY','HALLOWEEN'],ete:['MODE','ÉTÉ'],aout:['VIVE LE','1ER AOÛT']};

/* ---------- accessoires du gorille ----------
   Origine : entre les deux yeux. Unité : l'écart entre les yeux. */
function trace(x,f,fond,e=.10){x.beginPath();f(x);x.lineJoin='round';x.lineCap='round';x.lineWidth=e+.13;x.strokeStyle=B;x.stroke();x.lineWidth=e;x.strokeStyle=N;x.stroke();x.fillStyle=fond;x.fill()}
const ACC={
  noel(x){
    const g=x.createLinearGradient(-1.4,0,2,0);g.addColorStop(0,VIF);g.addColorStop(.45,R);g.addColorStop(1,RF);
    trace(x,c=>{c.moveTo(-1.42,-1.25);c.bezierCurveTo(-1.35,-2.5,-.5,-3.75,.55,-3.7);c.bezierCurveTo(1.6,-3.6,2.15,-2.7,2.2,-1.75);c.bezierCurveTo(1.85,-2.35,1.6,-2.45,1.25,-2.45);c.bezierCurveTo(1.4,-2.0,1.45,-1.6,1.42,-1.25);c.closePath()},g);
    x.strokeStyle='#5c0f0a';x.lineWidth=.07;x.beginPath();x.moveTo(1.25,-2.45);x.quadraticCurveTo(.9,-2.75,.35,-2.75);x.moveTo(-.7,-1.7);x.quadraticCurveTo(-.55,-2.5,.05,-3.0);x.stroke();
    const boules=[];for(let i=0;i<=12;i++){const v=i/12*2-1;boules.push([v*1.5,-1.38+.32*v*v,.27+.04*Math.sin(i*2.3)])}boules.push([2.2,-1.55,.34],[2.36,-1.66,.24],[2.05,-1.42,.24]);
    for(const[e,k]of[[.17,B],[.10,N],[0,'#fff']]){x.fillStyle=k;for(const[a,b,r]of boules){x.beginPath();x.arc(a,b,r+e,0,7);x.fill()}}
    x.fillStyle='#c9ccd0';for(const[a,b,r]of boules){x.beginPath();x.arc(a+.04,b+r*.55,r*.36,0,7);x.fill()}},
  an(x){x.save();x.rotate(-.13);
    const cone=c=>{c.moveTo(-.98,-1.95);c.lineTo(.02,-4.35);c.lineTo(1.02,-1.95);c.quadraticCurveTo(0,-1.55,-.98,-1.95);c.closePath()};
    trace(x,cone,R);x.save();x.beginPath();cone(x);x.clip();x.lineWidth=.34;x.strokeStyle=B;for(let i=0;i<4;i++){x.beginPath();x.moveTo(-1.4,-1.75-i*.78);x.lineTo(1.4,-2.45-i*.78);x.stroke()}const g=x.createLinearGradient(-1,0,1,0);g.addColorStop(0,'#fff3');g.addColorStop(.5,'#0000');g.addColorStop(1,'#0007');x.fillStyle=g;x.fillRect(-2,-5,4,4);x.restore();
    // pompon en papier
    for(const[e,k]of[[.10,B],[.04,N],[0,VIF]]){x.beginPath();for(let i=0;i<24;i++){const a=i/24*2*PI,r=(i%2?.24:.52)+e;x.lineTo(.02+Math.cos(a)*r,-4.38+Math.sin(a)*r)}x.closePath();x.fillStyle=k;x.fill()}x.restore()},
  halloween(x){x.save();x.rotate(-.07);
    trace(x,c=>{c.moveTo(-1.12,-1.6);c.bezierCurveTo(-.85,-2.5,-.75,-3.0,-.35,-3.7);c.bezierCurveTo(0,-4.2,.8,-4.35,1.35,-3.95);c.bezierCurveTo(.85,-3.85,.72,-3.55,.80,-3.1);c.bezierCurveTo(.88,-2.6,1.05,-2.1,1.15,-1.6);c.closePath()},'#232428');
    trace(x,c=>c.ellipse(0,-1.5,2.35,.42,0,0,7),'#232428');
    x.beginPath();x.moveTo(-1.02,-1.98);x.quadraticCurveTo(0,-1.6,1.06,-1.98);x.lineTo(1.16,-1.56);x.quadraticCurveTo(0,-1.16,-1.12,-1.56);x.closePath();x.fillStyle=R;x.fill();
    x.strokeStyle='#ffd24a';x.lineWidth=.11;x.strokeRect(-.26,-1.78,.52,.40);x.strokeStyle='#ffffff55';x.lineWidth=.06;x.beginPath();x.moveTo(-.62,-2.35);x.quadraticCurveTo(-.45,-3.1,-.1,-3.6);x.stroke();x.restore()},
  ete(x){
    x.lineCap='round';for(const[e,k]of[[.34,B],[.22,N]]){x.lineWidth=e;x.strokeStyle=k;x.beginPath();x.moveTo(-1.38,-.28);x.lineTo(1.38,-.28);x.stroke()}
    for(const s of[-1,1]){const v=c=>{c.moveTo(s*.14,-.40);c.lineTo(s*1.24,-.42);c.quadraticCurveTo(s*1.30,.42,s*.78,.52);c.quadraticCurveTo(s*.22,.52,s*.14,-.40);c.closePath()};
      const g=x.createLinearGradient(0,-.4,0,.5);g.addColorStop(0,'#1a0606');g.addColorStop(.55,RF);g.addColorStop(1,'#ff7a3d');trace(x,v,g,.12);x.save();x.beginPath();v(x);x.clip();x.strokeStyle='#ffffffa0';x.lineWidth=.13;x.beginPath();x.moveTo(s*.7-.35,.5);x.lineTo(s*.7+.15,-.5);x.stroke();x.lineWidth=.05;x.beginPath();x.moveTo(s*.7-.12,.5);x.lineTo(s*.7+.38,-.5);x.stroke();x.restore()}},
  aout(x){
    const g=x.createLinearGradient(-1.4,-2.8,1.4,-1);g.addColorStop(0,VIF);g.addColorStop(.5,R);g.addColorStop(1,RF);
    trace(x,c=>{c.moveTo(-1.48,-1.02);c.bezierCurveTo(-1.6,-2.3,-.9,-3.0,0,-3.0);c.bezierCurveTo(.9,-3.0,1.6,-2.3,1.48,-1.02);c.quadraticCurveTo(0,-1.55,-1.48,-1.02);c.closePath()},g);
    x.strokeStyle='#5c0f0a';x.lineWidth=.05;x.beginPath();x.moveTo(-.62,-1.3);x.quadraticCurveTo(-.78,-2.4,-.1,-2.98);x.moveTo(.62,-1.3);x.quadraticCurveTo(.78,-2.4,.1,-2.98);x.stroke();
    x.fillStyle='#fff';x.fillRect(-.15,-2.58,.30,.96);x.fillRect(-.48,-2.25,.96,.30);
    trace(x,c=>{c.moveTo(-1.52,-1.06);c.quadraticCurveTo(0,-1.72,1.52,-1.06);c.quadraticCurveTo(1.35,-.55,.9,-.62);c.quadraticCurveTo(0,-.95,-.9,-.62);c.quadraticCurveTo(-1.35,-.55,-1.52,-1.06);c.closePath()},RF);
    x.beginPath();x.arc(0,-3.0,.11,0,7);x.fillStyle=RF;x.fill()}};
const coiffer=(x,k,ox,oy,u,a=0)=>{x.save();x.translate(ox,oy);x.rotate(a);x.scale(u,u);ACC[k](x);x.restore()};

/* ---------- petits motifs ---------- */
const flocon=(x,X,Y,r,k='#fff',a=0)=>{x.save();x.translate(X,Y);x.rotate(a);x.strokeStyle=k;x.lineWidth=r*.13;x.lineCap='round';for(let i=0;i<6;i++){x.rotate(PI/3);x.beginPath();x.moveTo(0,0);x.lineTo(0,-r);x.moveTo(0,-r*.55);x.lineTo(r*.26,-r*.82);x.moveTo(0,-r*.55);x.lineTo(-r*.26,-r*.82);x.stroke()}x.restore()};
const feu=(x,X,Y,r,k,g,plat)=>{const h=hasard(g);x.save();x.lineCap='round';if(!plat){x.shadowColor=k;x.shadowBlur=r*.12}for(let i=0;i<30;i++){const a=i/30*2*PI+h()*.12,d=r*(.72+h()*.28),b=d*(.3+h()*.25);const G=x.createLinearGradient(X+Math.cos(a)*b,Y+Math.sin(a)*b,X+Math.cos(a)*d,Y+Math.sin(a)*d);G.addColorStop(0,plat?k:'#0000');G.addColorStop(1,k);x.strokeStyle=G;x.lineWidth=r*(plat?.035:.018);x.beginPath();x.moveTo(X+Math.cos(a)*b,Y+Math.sin(a)*b);x.lineTo(X+Math.cos(a)*d,Y+Math.sin(a)*d+r*.03);x.stroke();x.fillStyle=i%3?k:'#fff';x.beginPath();x.arc(X+Math.cos(a)*d,Y+Math.sin(a)*d+r*.03,r*.025,0,7);x.fill()}x.restore()};
const confetti=(x,n,w,h,g,libre)=>{const q=hasard(g);for(let i=0;i<n;i++){const X=q()*w,Y=q()*h,s=7+q()*11,a=q()*PI,k=[R,B,VIF,'#ffd24a'][i%4];if(libre&&!libre(X,Y))continue;x.save();x.translate(X,Y);x.rotate(a);x.fillStyle=k;x.fillRect(-s/2,-s/5,s,s/2.5);x.restore()}};
const chauve=(x,X,Y,s,k,a=0)=>{x.save();x.translate(X,Y);x.rotate(a);x.scale(s,s);x.beginPath();x.moveTo(0,-.12);x.lineTo(-.09,-.30);x.lineTo(-.14,-.10);x.quadraticCurveTo(-.45,-.42,-1,-.34);x.quadraticCurveTo(-.80,-.08,-.82,.16);x.quadraticCurveTo(-.62,.0,-.46,.18);x.quadraticCurveTo(-.28,.06,0,.34);x.quadraticCurveTo(.28,.06,.46,.18);x.quadraticCurveTo(.62,.0,.82,.16);x.quadraticCurveTo(.80,-.08,1,-.34);x.quadraticCurveTo(.45,-.42,.14,-.10);x.lineTo(.09,-.30);x.closePath();x.fillStyle=k;x.fill();x.restore()};
const citrouille=(x,X,Y,r,lueur)=>{x.save();x.translate(X,Y);if(lueur){const g=x.createRadialGradient(0,0,0,0,0,r*2.4);g.addColorStop(0,'#ff6a1f99');g.addColorStop(1,'#ff6a1f00');x.fillStyle=g;x.fillRect(-r*2.4,-r*2.4,r*4.8,r*4.8)}
  x.fillStyle='#3d2a14';x.beginPath();x.moveTo(-r*.12,-r*.7);x.quadraticCurveTo(-r*.05,-r*1.05,r*.22,-r*1.1);x.lineTo(r*.26,-r*.98);x.quadraticCurveTo(r*.1,-r*.95,r*.12,-r*.7);x.closePath();x.fill();
  for(const[d,w,k]of[[-.62,.42,'#c23a08'],[.62,.42,'#a82f06'],[-.32,.46,'#e2500f'],[.32,.46,'#cf450b'],[0,.42,'#f2611a']]){x.fillStyle=k;x.beginPath();x.ellipse(d*r,0,w*r,r*.78,0,0,7);x.fill()}
  x.fillStyle='#ffe08a';for(const s of[-1,1]){x.beginPath();x.moveTo(s*r*.62,-r*.34);x.lineTo(s*r*.18,-r*.10);x.lineTo(s*r*.56,-r*.02);x.closePath();x.fill()}x.beginPath();x.moveTo(-r*.66,r*.16);x.lineTo(-r*.40,r*.24);x.lineTo(-r*.28,r*.14);x.lineTo(-r*.10,r*.28);x.lineTo(r*.10,r*.28);x.lineTo(r*.28,r*.14);x.lineTo(r*.40,r*.24);x.lineTo(r*.66,r*.16);x.quadraticCurveTo(r*.4,r*.60,0,r*.58);x.quadraticCurveTo(-r*.4,r*.60,-r*.66,r*.16);x.fill();x.restore()};
const palme=(x,X,Y,L,a,k)=>{x.save();x.translate(X,Y);x.rotate(a);x.fillStyle=k;x.strokeStyle=k;x.lineWidth=L*.018;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(L*.5,-L*.20,L,L*.12);x.stroke();for(let i=1;i<20;i++){const v=i/20,px=2*(1-v)*v*L*.5+v*v*L,py=2*(1-v)*v*-L*.20+v*v*L*.12,l=L*.34*Math.sin(PI*Math.min(1,v*.86+.12));for(const s of[-1,1]){x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+l*.35,py+s*l*.45,px+l*.62,py+s*l*.9+l*.12);x.quadraticCurveTo(px+l*.16,py+s*l*.5,px-L*.022,py);x.fill()}}x.restore()};
const croix=(x,X,Y,s,k='#fff')=>{x.fillStyle=k;x.fillRect(X-s*.16,Y-s*.5,s*.32,s);x.fillRect(X-s*.5,Y-s*.16,s,s*.32)};
// guirlande : fil en arc, puis un motif posé dessus
const guirlande=(x,x0,y0,x1,y1,creux,n,f)=>{const p=v=>[x0+(x1-x0)*v,y0+(y1-y0)*v+Math.sin(PI*v)*creux];x.strokeStyle='#060607';x.lineWidth=3;x.beginPath();for(let i=0;i<=30;i++)x.lineTo(...p(i/30));x.stroke();for(let i=0;i<n;i++)f(...p((i+.5)/n),i)};
const ampoule=(x,X,Y,i)=>{const k=i%2?'#ffe9c4':VIF;x.save();x.shadowColor=k;x.shadowBlur=26;x.fillStyle=k;x.beginPath();x.ellipse(X,Y+15,7.5,11,0,0,7);x.fill();x.fill();x.restore();x.fillStyle='#1c1c1f';x.fillRect(X-4,Y-1,8,8)};
const lampion=(x,X,Y,r)=>{x.save();x.shadowColor='#ff4a2a';x.shadowBlur=r*1.1;const g=x.createRadialGradient(X,Y+r*1.15,r*.1,X,Y+r*1.15,r);g.addColorStop(0,'#ff7a4a');g.addColorStop(1,'#c4120b');x.fillStyle=g;x.beginPath();x.arc(X,Y+r*1.15,r,0,7);x.fill();x.restore();x.strokeStyle='#7d0b06';x.lineWidth=1.5;for(const e of[.35,.75]){x.beginPath();x.ellipse(X,Y+r*1.15,r*e,r,0,0,7);x.stroke()}croix(x,X,Y+r*1.15,r*1.0);x.fillStyle='#17181a';x.fillRect(X-r*.3,Y,r*.6,r*.22)};

/* ---------- décor de l'accueil : dessiné sur un plan de 880 × 770, calé sur la photo du mur ---------- */
const mur=x=>coiffer(x,id,352,229,41,.09);
const DECOR={
  noel(x){const h=hasard(12);guirlande(x,-10,8,330,20,56,9,(a,b,i)=>ampoule(x,a,b,i));guirlande(x,330,20,890,4,70,14,(a,b,i)=>ampoule(x,a,b,i+1));
    for(let i=0;i<110;i++){const s=h();x.fillStyle=`rgba(255,255,255,${.25+s*.55})`;x.beginPath();x.arc(h()*880,h()*700,1+s*s*4.5,0,7);x.fill()}for(const[a,b,r]of[[90,250,22],[620,190,26],[800,280,18],[150,520,16],[590,560,20]])flocon(x,a,b,r,'#ffffffc0',a);
    mur(x)},
  an(x){x.globalCompositeOperation='screen';feu(x,690,120,130,'#ff5a45',3);feu(x,110,150,95,'#ffd98a',8);feu(x,560,60,70,'#ffffff',5);feu(x,820,270,80,'#ffd98a',11);x.globalCompositeOperation='source-over';
    confetti(x,150,880,560,21,(a,b)=>!(a>190&&a<515&&b>120&&b<520));x.save();x.font='112px Anton, Impact, sans-serif';x.textAlign='center';x.textBaseline='middle';x.translate(700,285);x.rotate(-.06);x.lineJoin='round';x.strokeStyle='#ff4a3d';x.shadowColor='#ff2413';for(const b of[46,22,8]){x.shadowBlur=b;x.lineWidth=6;x.strokeText(annee,0,0)}x.shadowBlur=0;x.lineWidth=2;x.strokeStyle='#ffe9e4';x.strokeText(annee,0,0);x.restore();mur(x)},
  halloween(x){let g=x.createRadialGradient(715,140,30,715,140,250);g.addColorStop(0,'#ff8a4a77');g.addColorStop(1,'#ff5a2a00');x.fillStyle=g;x.fillRect(400,-120,480,520);x.fillStyle='#f7d9b8';x.beginPath();x.arc(715,140,72,0,7);x.fill();x.fillStyle='#dcb894';for(const[a,b,r]of[[690,120,15],[738,160,11],[722,104,7],[700,172,8]]){x.beginPath();x.arc(a,b,r,0,7);x.fill()}
    for(const[a,b,s,r]of[[665,110,44,-.2],[780,190,34,.25],[590,60,26,.1],[570,200,22,-.15],[120,190,30,.2],[840,90,24,-.3]])chauve(x,a,b,s,'#050506',r);
    // toile d'araignée
    x.strokeStyle='#ffffff70';x.lineWidth=1.6;const A=[0,.2,.42,.68,.95,1.22,1.42,PI/2];for(const a of A){x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a)*230,Math.sin(a)*230);x.stroke()}for(const r of[50,90,135,185,225]){x.beginPath();A.forEach((a,i)=>{const X=Math.cos(a)*r,Y=Math.sin(a)*r;if(!i)return x.moveTo(X,Y);const m=(a+A[i-1])/2;x.quadraticCurveTo(Math.cos(m)*r*.86,Math.sin(m)*r*.86,X,Y)});x.stroke()}
    citrouille(x,690,560,58,1);citrouille(x,800,590,42,1);citrouille(x,75,590,40,1);mur(x)},
  ete(x){let g=x.createRadialGradient(765,405,20,765,405,430);g.addColorStop(0,'#ffd9a0ee');g.addColorStop(.25,'#ff9a4a88');g.addColorStop(1,'#ff5a2a00');x.fillStyle=g;x.fillRect(0,0,880,770);x.fillStyle='#ff7a2a1f';x.fillRect(0,0,880,770);x.save();x.translate(765,405);for(let i=0;i<16;i++){x.rotate(PI/8);x.fillStyle='#ffe0b01e';x.beginPath();x.moveTo(-10,-90);x.lineTo(-34,-520);x.lineTo(34,-520);x.lineTo(10,-90);x.fill()}x.restore();
    for(const[a,b,l,r]of[[-30,-30,300,.35],[-40,-20,270,.85],[-20,-40,250,-.02],[910,-30,310,2.75],[920,-10,280,2.25],[900,-50,250,3.12]])palme(x,a,b,l,r,'#0a0605');mur(x)},
  aout(x){x.globalCompositeOperation='screen';feu(x,700,190,140,'#ff5a45',3);feu(x,120,200,90,'#ffffff',8);feu(x,570,90,70,'#ffb09a',5);x.globalCompositeOperation='source-over';guirlande(x,-10,4,300,14,50,4,(a,b)=>lampion(x,a,b,21));guirlande(x,300,14,890,0,64,7,(a,b)=>lampion(x,a,b,21));mur(x)}};

/* ---------- stickers de saison ---------- */
// images : celles de l'onglet Story (logo 900 px de large, gorille, mot)
const ecrire=(x,t,cx,cy,max,s,k)=>{x.font=`${s}px Anton, Impact, sans-serif`;while(s>24&&x.measureText(t).width>max)x.font=`${s-=4}px Anton, Impact, sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=k;x.fillText(t,cx,cy+s*.04);return s};
const FOND={noel:(x,w,h)=>{const q=hasard(5);for(let i=0;i<26;i++)flocon(x,q()*w,q()*h,14+q()*34,'#ffffff'+(i%3?'38':'70'),q()*3)},an:(x,w,h)=>{feu(x,w*.16,h*.2,w*.2,VIF,3,1);feu(x,w*.86,h*.24,w*.17,B,8,1);feu(x,w*.8,h*.78,w*.13,VIF,5,1);confetti(x,60,w,h,9)},halloween:(x,w,h)=>{for(const[a,b,s,r]of[[.14,.16,.11,-.2],[.86,.14,.12,.2],[.90,.44,.07,-.1],[.09,.46,.07,.2],[.30,.06,.05,0]])chauve(x,w*a,h*b,w*s,'#050506',r)},ete:(x,w,h)=>{for(const[a,b,r]of[[-.04,.02,.4],[-.04,.05,.95],[1.04,.02,2.74],[1.04,.05,2.2]])palme(x,w*a,h*b,w*.42,r,'#4a0a06')},aout:(x,w,h)=>{feu(x,w*.16,h*.24,w*.18,'#fff',3,1);feu(x,w*.85,h*.22,w*.17,'#fff',8,1)}};
const tete=(x,im,cx,y,w)=>{const k=w/im.width;x.drawImage(im,cx-w/2,y,w,im.height*k);coiffer(x,id,cx-w/2+383.5*k,y+222*k,93*k)};
// le logo et le gorille ont le même dessin, à une échelle près : on retrouve les yeux par proportion
const teteLogo=(x,I,cx,y,w)=>{const im=I.logo,k=w/im.width,e=im.width/I.gorille.width;x.drawImage(im,cx-w/2,y,w,im.height*k);const r=LOGO;coiffer(x,id,cx-w/2+r.x*im.width*k,y+r.y*im.height*k,r.u*im.width*k)};
const LOGO={x:.493,y:.302,u:.1195};
const haut={noel:170,an:250,halloween:220,ete:10,aout:95}[id]||0;
const STICKERS=!id?{}:{
  's-gorille':{nom:'Gorille',patch:1,w:900,h:735+haut+200,f(x,I){teteLogo(x,I,450,haut,820);x.fillStyle=R;x.beginPath();x.roundRect(50,haut+725,800,170,85);x.fill();ecrire(x,TITRE[id].join(' '),450,haut+812,690,112,'#fff')}},
  's-rond':{nom:'Rond',patch:1,w:1000,h:1000,f(x,I){x.save();x.beginPath();x.arc(500,500,500,0,7);x.clip();const g=x.createRadialGradient(500,430,60,500,430,620);g.addColorStop(0,'#ff3a2a');g.addColorStop(.6,'#c4120b');g.addColorStop(1,'#5c0f0a');x.fillStyle=g;x.fillRect(0,0,1000,1000);FOND[id](x,1000,1000);
      x.save();x.shadowColor='#000a';x.shadowBlur=40;const c=toile(1000,1000);tete(c.getContext('2d'),I.gorille,500,id==='an'?265:id==='ete'?170:225,720);x.drawImage(c,0,0);x.restore();
      x.fillStyle=N;x.fillRect(0,640,1000,400);x.fillStyle=B;x.fillRect(0,640,1000,8);x.restore();x.lineWidth=20;x.strokeStyle=N;x.beginPath();x.arc(500,500,488,0,7);x.stroke();
      const[a,b]=TITRE[id];ecrire(x,a,500,692,600,70,'#fff');ecrire(x,b,500,832,600,132,VIF);ecrire(x,'BIG DEAL GYM',500,930,300,38,'#fff')}},
  's-large':{nom:'Bandeau',w:1600,h:690+Math.round(haut*.8),f(x,I){const H=690+Math.round(haut*.8),c=toile(1600,H),y=c.getContext('2d'),d=Math.round(haut*.8);
      if(id==='halloween')for(const[a,b,s,r]of[[840,70,60,-.2],[1500,90,84,.2],[1160,60,44,.1]])chauve(y,a,b+d*.4,s,R,r);else if(id==='noel'){const q=hasard(8);for(let i=0;i<16;i++)flocon(y,760+q()*800,30+q()*(d+110),14+q()*30,i%3?'#fff':VIF,q()*3)}else if(id==='an'||id==='aout'){feu(y,900,100+d*.4,120,VIF,3,1);feu(y,1440,110+d*.4,130,'#fff',8,1);feu(y,1180,70+d*.4,70,VIF,5,1)}else{y.save();y.translate(1180,128);y.scale(.74,.74);for(let i=0;i<18;i++){y.rotate(PI/9);y.fillStyle=i%2?VIF:'#fff';y.beginPath();y.moveTo(-9,-104);y.lineTo(0,-176);y.lineTo(9,-104);y.fill()}y.fillStyle=R;y.beginPath();y.arc(0,0,88,0,7);y.fill();y.restore()}
      tete(y,I.gorille,400,60+d,760);const[a,b]=TITRE[id];
      ecrire(y,a,1180,(id==='ete'?300:250)+d,760,id==='ete'?82:104,'#fff');ecrire(y,b,1180,(id==='ete'?458:445)+d,760,id==='ete'?160:205,VIF);y.drawImage(I.mot,1180-150,568+d,300,300*I.mot.height/I.mot.width);
      x.save();x.shadowColor='#000000b0';x.shadowBlur=34;x.shadowOffsetY=8;x.drawImage(c,0,0);x.restore()}}};

/* ---------- mise en place ---------- */
const jourNo=d=>Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);
function mot(d=new Date()){const n=jourNo(d),s=MOTS_SAISON[id];return s&&n%2===0?s[(n/2)%s.length]:MOTS[(n*7)%MOTS.length]}
function habiller(){
  document.getElementById('mot').textContent=mot();
  const c=document.getElementById('decor');c.hidden=!id;if(!id)return;c.width=1320;c.height=1155;const x=c.getContext('2d');x.scale(1.5,1.5);
  document.fonts.load('80px Anton','AÉ7').catch(()=>{}).then(()=>{x.clearRect(0,0,880,770);DECOR[id](x)});
}
habiller();
// l'app peut rester ouverte jusqu'au lendemain
let vu=jourNo(jour);document.addEventListener('visibilitychange',()=>{const n=jourNo(new Date());if(!document.hidden&&n!==vu){vu=n;if(demande===null&&trouver(new Date())!==id)location.reload();else document.getElementById('mot').textContent=mot()}});
return{id,nom:id&&SAISONS[id].nom,STICKERS,mot};
})();
