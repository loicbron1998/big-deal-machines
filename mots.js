'use strict';
// Les mots du gorille. Une phrase par ligne : ajoute ou retire librement.
// La dernière phrase de chaque ligne ressort en rouge sur les visuels.
const MOTS=[
"Tu es là. La moitié du travail est faite.",
"Un gorille ne saute pas le jour des jambes.",
"La charge attendra. Le geste, non.",
"Tu n'as pas besoin d'envie. Juste de tes baskets.",
"Personne ne regrette une séance finie.",
"Moins de miroir. Plus de mouvement.",
"Commence petit. Reviens demain.",
"Le canapé sera encore là ce soir.",
"Fort, c'est aussi savoir s'arrêter.",
"On ne compare pas. On avance.",
"Ta seule adversaire, c'est la flemme.",
"Le dos droit, la tête haute. Même dehors.",
"Chaque champion a eu un premier jour.",
"Demain commence aujourd'hui.",
"Pas de magie. De la régularité.",
"Tu doutes ? Fais-le quand même.",
"Le bruit, c'est bien. Le contrôle, c'est mieux.",
"La motivation passe. L'habitude reste.",
"Demande de l'aide. Les costauds le font.",
"La sueur, c'est ton corps qui applaudit.",
"Big Deal, c'est toi.",
"Lève-toi. Le reste suivra.",
"La patience pèse lourd. Et elle paie.",
"Ton futur dos te dit merci.",
"Bien fait vaut mieux que vite fait.",
"Tu n'es pas en retard. Tu es en route.",
"Souris. Tu soulèves.",
"Ce que tu fais souvent compte plus que ce que tu fais fort.",
"On vient pour les muscles. On reste pour l'équipe.",
"Tu as survécu à lundi. Tu peux tout faire.",
"Le premier pas ne demande aucun matériel.",
"Un jour sans ? Viens quand même.",
"Le repos aussi construit. Dors bien.",
"La porte est ouverte. À toi de la pousser.",
"Le fer est froid. Réchauffe-le.",
"Laisse ton ego au vestiaire.",
"Tu fais ça pour toi. C'est la meilleure raison.",
"Si c'était facile, il y aurait la queue.",
"Reviens. C'est tout le secret.",
"Plus fort qu'hier. C'est tout ce qui compte.",
"Tu ne perds jamais. Tu apprends.",
"Un pas lent reste un pas.",
"Fais-le pour celui que tu seras dans un an.",
"Ton rythme. Tes règles. Ton combat.",
"Les excuses ne brûlent rien.",
"Tombe sept fois. Remets de la magnésie.",
"Tu es plus solide que tu ne le crois.",
"On ne naît pas gorille. On le devient.",
"Silence. Ça travaille.",
"La seule mauvaise séance, c'est celle que tu n'as pas faite.",
"Ne baisse pas les bras. Sauf entre deux tractions.",
"Tout le monde veut le résultat. Toi, tu viens.",
"Discipline le matin. Fierté le soir.",
"Petit à petit, la barre se plie.",
"Tu as déjà fait plus dur que ça.",
"Transpire maintenant. Brille après.",
"Garde la tête froide et les muscles chauds.",
"Rien ne te résiste longtemps.",
"Le mur était là. Je suis passé à travers.",
"Fais du bruit avec tes résultats."];
{
const $=i=>document.getElementById(i),R='#e3120b',VIF='#ff4a3d',N='#0b0b0c',W=1080,H=1350;
const jour=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
// 7 et 60 sont premiers entre eux : toutes les phrases passent avant de revenir
let no=jour(),n=(no*7)%MOTS.length,style='mur',blob=null,tour=0,pret=null;const im={};
const montrer=()=>{$('mot').textContent=MOTS[n]};
const suivant=()=>{n=(n+7)%MOTS.length;montrer()};
const image=src=>new Promise((ok,non)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=non;i.src=src});
const charger=()=>pret||(pret=Promise.all([['mural','mural'],['logo','logo-sticker'],['gorille','gorille-sticker'],['mot','mot-sticker']].map(([k,f])=>image(`images/${f}.webp`).then(i=>im[k]=i)).concat(document.fonts.load('80px Anton','AÉ'))).catch(e=>{pret=null;throw e}));
const toile=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const pose=(x,i,cx,y,w)=>x.drawImage(i,cx-w/2,y,w,w*i.height/i.width);
// découpe chaque phrase en lignes équilibrées, à la plus grande taille qui tient ; la dernière phrase change de couleur
function composer(x,phrase,w,h,max){
  const bouts=(phrase.toUpperCase().match(/[^.?!]+[.?!]+/g)||[phrase.toUpperCase()]).map(b=>b.trim().replace(/ ([?!:;])/g,'\u00a0$1').split(' '));let s=max,r;
  do{x.font=`${s}px Anton, Impact, sans-serif`;const L=t=>x.measureText(t).width,e=L(' ');r=[];
    bouts.forEach((b,i)=>{const mots=b.map(m=>({m,k:L(m),fin:i>0&&i===bouts.length-1})),large=Math.max(...mots.map(o=>o.k));
      const couper=l=>{const q=[];let c=[],t=0;for(const o of mots){if(c.length&&t+e+o.k>l){q.push(c);c=[];t=0}t+=(c.length?e:0)+o.k;c.push(o)}q.push(c);return q};
      const n0=couper(w).length;let u=large,v=w;for(let k=0;k<14;k++){const m=(u+v)/2;couper(m+.5).length<=n0?v=m:u=m}r.push({large,l:couper(v+.5)})});
    const lignes=r.flatMap(o=>o.l);if(Math.max(...r.map(o=>o.large))<=w&&lignes.length*s*1.16<=h&&(s<max*.68||r.every(o=>{const t=o.l.map(l=>l.reduce((p,q)=>p+q.k,0));return t.length<2||t.at(-1)>.42*Math.max(...t)}))||s<=44)return{s,e,lignes};s-=4}while(1)}
function ecrire(x,c,cx,cy,k1,k2,gauche){const p=c.s*1.16;x.font=`${c.s}px Anton, Impact, sans-serif`;x.textBaseline='middle';x.textAlign='left';let y=cy-(c.lignes.length-1)*p/2;for(const l of c.lignes){const t=l.reduce((a,o)=>a+o.k,0)+c.e*(l.length-1);let X=gauche?cx:cx-t/2;for(const o of l){x.fillStyle=o.fin?k2:k1;x.fillText(o.m,X,y+c.s*.05);X+=o.k+c.e}y+=p}}
const STYLES={
  // le mur de la salle, la phrase dessous
  mur(x,t){x.fillStyle='#070707';x.fillRect(0,0,W,H);const k=1290/im.mural.width;x.drawImage(im.mural,Math.min(0,540-352*k*im.mural.width/880),-70,1290,1290*im.mural.height/im.mural.width);
    let g=x.createLinearGradient(0,560,0,900);g.addColorStop(0,'#07070700');g.addColorStop(1,'#070707');x.fillStyle=g;x.fillRect(0,560,W,H-560);g=x.createLinearGradient(0,0,0,240);g.addColorStop(0,'#070707b0');g.addColorStop(1,'#07070700');x.fillStyle=g;x.fillRect(0,0,W,240);
    g=x.createRadialGradient(540,1080,50,540,1080,620);g.addColorStop(0,'#5c0f0a90');g.addColorStop(1,'#5c0f0a00');x.fillStyle=g;x.fillRect(0,700,W,650);
    ecrire(x,composer(x,t,940,440,150),540,1060,'#fff',VIF)},
  // affiche rouge, gorille en bas
  affiche(x,t){let g=x.createRadialGradient(540,900,100,540,800,1100);g.addColorStop(0,'#f5241a');g.addColorStop(.6,R);g.addColorStop(1,'#a50c07');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.save();x.translate(540,1130);x.fillStyle='#00000012';for(let i=0;i<20;i++){x.rotate(Math.PI/10);x.beginPath();x.moveTo(0,0);x.lineTo(-130,-1700);x.lineTo(130,-1700);x.fill()}x.restore();
    x.fillStyle='#0b0b0c';for(let r=0;r<26;r++)for(let c=0;c<=45;c++){const Y=890+r*18,s=Math.max(0,(Y-890)/460)*13.5;x.beginPath();x.arc(c*24+(r%2?12:0),Y,s,0,7);x.fill()}
    ecrire(x,composer(x,t,920,560,176),540,370,'#fff',N);
    x.save();x.shadowColor='#0009';x.shadowBlur=50;pose(x,im.logo,540,732,690);x.restore()},
  // fond transparent, à poser sur sa propre photo
  sticker(x,t){const c=composer(x,t,900,560,150),p=c.s*1.16,h=c.lignes.length*p,haut=(H-(400+h+150))/2,y0=haut+330;
    x.save();x.shadowColor='#0008';x.shadowBlur=30;x.shadowOffsetY=8;const o=toile(W,H),y=o.getContext('2d');pose(y,im.gorille,540,haut,560);
    y.font=x.font;c.lignes.forEach((l,i)=>{const w=l.reduce((a,b)=>a+b.k,0)+c.e*(l.length-1)+70;y.beginPath();y.roundRect(540-w/2,y0+i*p-2,w,p+4,24);y.fillStyle=l[0].fin?R:N;y.fill()});
    ecrire(y,c,540,y0+h/2,'#fff','#fff');pose(y,im.mot,540,y0+h+22,300);x.drawImage(o,0,0);x.restore()}};
async function rendre(){const moi=++tour;blob=null;await charger();if(moi!==tour)return;const r=$('mrendu');r.width=W;r.height=H;STYLES[style](r.getContext('2d'),MOTS[n]);r.setAttribute('aria-label','Visuel : '+MOTS[n]);
  document.querySelectorAll('#mstyles button').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.m===style);const c=b.firstChild;const o=toile(W,H);STYLES[b.dataset.m](o.getContext('2d'),MOTS[n]);c.width=216;c.height=270;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(o,0,0,216,270)});
  $('mapercu').classList.toggle('clair',style==='sticker');const b=await new Promise(ok=>r.toBlob(ok,'image/png'));if(moi===tour)blob=b}
const dire=t=>$('mmot').textContent=t,echec=()=>dire('Le visuel n’a pas pu se charger. Vérifie ta connexion et réessaie.');
const maj=()=>{dire('');rendre().catch(echec)};
const fichier=()=>new File([blob],'big-deal-gym.png',{type:'image/png'}),attendre=async()=>{for(let i=0;i<60&&!blob;i++)await new Promise(o=>setTimeout(o,60));if(!blob)dire('Le visuel n’est pas prêt. Réessaie dans un instant.');return blob};
const partageable=()=>{try{return!!navigator.canShare&&navigator.canShare({files:[new File([''],'a.png',{type:'image/png'})]})}catch(e){return false}};
const telecharger=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='big-deal-gym.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);dire('Visuel téléchargé.')};
$('mpartager').hidden=!partageable();if($('mpartager').hidden)$('mtele').className='cta';
$('mpartager').onclick=async()=>{if(!await attendre())return;try{await navigator.share({files:[fichier()]})}catch(e){if(e.name!=='AbortError')dire('Le partage ne s’est pas ouvert. Télécharge le visuel, puis partage-le.')}};
$('mtele').onclick=async()=>{if(!await attendre())return;
  // sur iPhone, « Enregistrer l’image » se trouve dans le menu de partage
  if((/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)&&partageable()){try{await navigator.share({files:[fichier()]})}catch(e){}return}telecharger()};
$('motpart').onclick=()=>{$('motfen').showModal();$('motfen').scrollTop=0;maj()};
$('motautre').onclick=suivant;$('mautre').onclick=()=>{suivant();maj()};
$('mstyles').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.m!==style){style=b.dataset.m;maj()}};
$('mfermer').onclick=()=>$('motfen').close();$('motfen').onclick=e=>{if(e.target===$('motfen'))$('motfen').close()};
montrer();
// l'app peut rester ouverte jusqu'au lendemain
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&jour()!==no&&!$('motfen').open){no=jour();n=(no*7)%MOTS.length;montrer()}});
}
