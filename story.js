'use strict';
// Onglet Story : stickers PNG dessinés sur le téléphone. Rien n'est envoyé ni enregistré.
{
const {M,ORD,by,draw,anat}=window.BigDeal,$=i=>document.getElementById(i);
const ROUGE='#e3120b',NOIR='#0b0b0c',BLANC='#f4f4f4',GRIS='#c9ccd0';
const MUSCLES={Jambes:'qua glu ham add cal gme',Dos:'lat mid trap low',Pectoraux:'pec','Épaules':'del rdel',Bras:'bic tri fore',Abdos:'abs obl',Cardio:'qua glu ham cal'};
const etat={modele:'logo',fond:'rien',photo:null,exo:'developpe-couche',corps:'Jambes'};
const images={};let pret=null,blob=null,tour=0;
const image=src=>new Promise((ok,non)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=non;i.src=src});
const toile=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const police=(x,t,f)=>x.font=`${t}px ${f||"Anton, Impact, sans-serif"}`;
// écrit au centre, en réduisant la taille si le texte est trop long
function ecrire(x,t,cx,cy,max,taille,couleur,f){let s=taille;police(x,s,f);while(s>24&&x.measureText(t).width>max)police(x,s-=4,f);x.fillStyle=couleur;x.textAlign='center';x.textBaseline='middle';x.fillText(t,cx,cy+s*.04);return s}
// coupe un nom en deux lignes équilibrées
function lignes(t){const m=t.split(' ');if(m.length<2||t.length<12)return[t];let b=null;for(let i=1;i<m.length;i++){const a=[m.slice(0,i).join(' '),m.slice(i).join(' ')],e=Math.max(a[0].length,a[1].length);if(!b||e<b.e)b={a,e}}return b.a}
const bloc=(x,X,Y,w,h,r,c)=>{x.beginPath();x.roundRect(X,Y,w,h,r);x.fillStyle=c;x.fill()};
function carte(x,w,h){bloc(x,0,0,w,h,70,NOIR);const g=x.createRadialGradient(w/2,h*.42,20,w/2,h*.42,w*.75);g.addColorStop(0,'#7a130d');g.addColorStop(1,'#141416');bloc(x,0,0,w,h,70,g)}
const logo=(x,cx,y,w)=>x.drawImage(images.logo,cx-w/2,y,w,w*images.logo.height/images.logo.width);
const texte=()=>($('stexte').value.trim()||'Big Deal').toUpperCase();
const MODELES={
  logo:{champ:'texte',w:900,h:1010,f(x){logo(x,450,0,820);bloc(x,60,790,780,170,85,ROUGE);ecrire(x,texte(),450,875,680,104,'#fff')}},
  jour:{champ:'corps',w:900,h:1060,f(x){carte(x,900,1060);
    ecrire(x,'JOUR '+etat.corps.toUpperCase(),450,120,780,150,'#fff');
    anat.traces(MUSCLES[etat.corps].split(' ')).forEach((v,i)=>{x.save();x.translate(60+i*400,215);x.scale(1.9,1.9);for(const[d,c]of[[v.base,'#2b2e32'],[v.repos,'#83888f'],[v.actif,'#ff2a1f']]){x.fillStyle=c;x.fill(new Path2D(d))}x.restore()});
    logo(x,450,800,250)}},
  exercice:{champ:'exo',w:960,h:1010,async f(x){const m=by(etat.exo);carte(x,960,1010);
    // même dessin que dans l'app, sans le sol
    const svg=draw(m,.6).replace(/<rect y="185" width="320" height="15" fill="#17181a"\/>/,'');
    x.drawImage(await image('data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="848" viewBox="0 -12 320 212">${svg}</svg>`)),40,40,880,583);
    const l=lignes(m.n.toUpperCase());l.forEach((t,i)=>ecrire(x,t,480,(l.length>1?700:750)+i*118,840,112,'#fff'));
    ecrire(x,'BIG DEAL GYM',480,935,800,58,'#ff5a4f')}},
  bandeau:{champ:'texte',w:1100,h:560,f(x){x.translate(550,280);x.rotate(-.12);
    bloc(x,-520,-120,1040,210,40,ROUGE);ecrire(x,texte(),0,-10,920,126,'#fff');
    bloc(x,-300,70,600,96,30,NOIR);ecrire(x,'BIG DEAL GYM',0,118,540,62,'#fff')}},
  tampon:{champ:'texte',w:960,h:960,f(x){
    x.beginPath();x.arc(480,480,470,0,7);x.fillStyle=ROUGE;x.fill();x.beginPath();x.arc(480,480,345,0,7);x.fillStyle=NOIR;x.fill();
    logo(x,480,255,500);
    const arc=(t,haut)=>{police(x,84);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';const R=408,e=8;let tot=[...t].reduce((s,c)=>s+x.measureText(c).width+e,0);const k=Math.min(1,2.5*R/tot);police(x,84*k);const L=[...t].map(c=>x.measureText(c).width+e*k);tot=L.reduce((a,b)=>a+b,0);let a=-tot/2;[...t].forEach((c,i)=>{const an=(a+L[i]/2)/R*(haut?1:-1);x.save();x.translate(480,480);x.rotate(an);x.translate(0,haut?-R:R);x.fillText(c,0,4);x.restore();a+=L[i]})};
    arc(texte(),true);arc('DELÉMONT',false)}},
  barre:{champ:'texte',w:1100,h:620,f(x){
    bloc(x,50,210,1000,26,13,GRIS);
    for(const d of[-1,1])for(const[e,w,h,c]of[[300,62,400,ROUGE],[372,50,300,'#5a5f66'],[430,40,200,'#8b8e92']])bloc(x,550+d*e-(d<0?w:0),223-h/2,w,h,20,c);
    bloc(x,120,440,860,170,60,NOIR);ecrire(x,texte(),550,508,780,78,'#fff');ecrire(x,'BIG DEAL GYM, DELÉMONT',550,575,780,40,'#ff5a4f')}}
};
// contour blanc, comme un autocollant découpé
async function sticker(id){
  const d=MODELES[id],B=22,brut=toile(d.w+2*B,d.h+2*B),x=brut.getContext('2d');x.translate(B,B);await d.f(x);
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
function preparer(){return pret||(pret=Promise.all([image('images/logo-sticker.webp').then(i=>images.logo=i),image('images/mural.webp').then(i=>images.mur=i),document.fonts.load('80px Anton','AÉ')]).catch(e=>{pret=null;throw e}))}
async function vignettes(){await preparer();for(const id in MODELES){const s=await sticker(id),c=$('modeles').querySelector(`[data-s=${id}] canvas`),k=136/Math.max(s.width,s.height);c.width=s.width*k;c.height=s.height*k;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(s,0,0,c.width,c.height)}}
function ui(){
  const ch=MODELES[etat.modele].champ;for(const c of['texte','corps','exo'])$('l'+c).hidden=c!==ch;
  document.querySelectorAll('#modeles button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===etat.modele));
  document.querySelectorAll('#fonds button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===etat.fond));
  $('smot').textContent=etat.fond==='rien'?'Touche « Copier », puis colle le sticker dans ta story.':'Image au format story, prête à publier.';
}
const dire=t=>$('smot').textContent=t;
const maj=()=>{ui();rendre().catch(()=>dire('Le sticker n’a pas pu se charger. Vérifie ta connexion et réessaie.'))};
const NOMS={logo:'Logo',jour:'Partie du corps',exercice:'Exercice',bandeau:'Bandeau',tampon:'Tampon rond',barre:'Barre'};
$('modeles').innerHTML=Object.keys(MODELES).map(i=>`<button data-s="${i}" aria-label="${NOMS[i]}"><canvas></canvas></button>`).join('');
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
