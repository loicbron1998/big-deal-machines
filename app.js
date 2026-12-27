'use strict';
{
// adresse définitive imprimée sur les autocollants, une fois le domaine branché
const ADRESSE='app.bigdealgym.ch',BASE=location.origin+location.pathname.replace(/index\.html$/,'');
const $=i=>document.getElementById(i);
const M=EXERCICES;
const TYPE={'biceps-poulie':'Poulie','triceps-poulie':'Poulie','tirage-vertical':'Poulie','rowing-assis':'Poulie','hip-thrust':'Barre et haltères',velo:'Cardio'};
M.forEach(m=>m.t=m.t||TYPE[m.id]||'Machine');
const ORD=['Jambes','Dos','Pectoraux','Épaules','Bras','Abdos','Cardio'];M.sort((a,b)=>ORD.indexOf(a.g)-ORD.indexOf(b.g));
const by=id=>M.find(m=>m.id===id);
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const ik=(a,b,l,s)=>{const x=b[0]-a[0],y=b[1]-a[1],d=Math.hypot(x,y)||1,h=Math.sqrt(Math.max(0,l*l-d*d/4))*s;return[(a[0]+b[0])/2-y/d*h,(a[1]+b[1])/2+x/d*h]};
const L=(pts,w,c)=>`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(1))).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
function front(m,t){
  const st='#70757c',pad='#0c0c0d',skin='#d9dbde',hot='#e3120b',c=k=>m.hot.includes(k)?hot:skin,X=160,sy=m.seat?72:46,hy=m.seat?126:98;
  const P=k=>lerp(...m[k],t),el=P('el'),ha=P('hand'),kn=P('knee'),fo=P('foot'),both=f=>f(1)+f(-1),at=(p,d)=>[X+p[0]*d,p[1]];
  let s=`<rect y="185" width="320" height="15" fill="#17181a"/>`;
  if(m.eq==='cross')s+=both(d=>L([[X+118*d,185],[X+118*d,18]],9,st)+L([[X+118*d,22],at(ha,d)],2,'#c9ccd0')+`<circle cx="${X+118*d}" cy="22" r="8" fill="${st}"/>`)+L([[42,14],[278,14]],7,st);
  if(m.seat){s+=L([[X,150],[X,185]],10,st)+L([[X-42,185],[X+42,185]],7,st)+`<rect x="${X-25}" y="48" width="50" height="94" rx="8" fill="${pad}"/>`+L([[X-34,143],[X+34,143]],13,pad);
    if(m.eq==='fly')s+=L([[X-60,24],[X+60,24]],7,st)+both(d=>L([[X+34*d,24],[ha[0]*d+X,ha[1]-34],[ha[0]*d+X,ha[1]+14]],6,st));
    else s+=both(d=>L([[X,160],at([kn[0]+(m.eq==='abd'?13:-11),kn[1]+16],d)],6,st))}
  s+=both(d=>L([[X+9*d,hy],at(kn,d)],16,c('thigh'))+L([at(kn,d),at(fo,d)],12,skin)+L([at(fo,d),at([fo[0]+5,fo[1]+2],d)],9,'#f4f4f4'));
  s+=`<path d="M${X-22} ${sy}h44l-9 ${hy-sy}h-26z" fill="${c('torso')}" stroke="${c('torso')}" stroke-width="10" stroke-linejoin="round"/>`+L([[X,sy-4],[X,sy-14]],10,skin)+`<circle cx="${X}" cy="${sy-24}" r="12" fill="${skin}"/>`;
  if(m.eq==='abd'||m.eq==='add')s+=both(d=>L([at([kn[0]+(m.eq==='abd'?14:-12),kn[1]-9],d),at([kn[0]+(m.eq==='abd'?14:-12),kn[1]+13],d)],9,pad));
  return s+both(d=>L([[X+23*d,sy+2],at(el,d)],15,'#17181a')+L([[X+23*d,sy+2],at(el,d)],11,c('arm'))+L([at(el,d),at(ha,d)],9,skin)+(m.held?`<rect x="${at(ha,d)[0]-8}" y="${ha[1]-8}" width="16" height="16" rx="4" fill="#0c0c0d" stroke="#a4a8ad" stroke-width="2.500"/>`:`<circle cx="${at(ha,d)[0]}" cy="${ha[1]}" r="6.500" fill="#f4f4f4"/>`));
}
function draw(m,t,f=.1){
  if(m.fr)return front(m,t);
  const at=p=>Array.isArray(p[0])?lerp(...p,t):p,hip=at(m.hip),sh=at(m.sh),id=m.like||m.id,crk=!!m.crank,velo=id==='velo',stand=/poulie|squat/.test(id),hip2=id==='hip-thrust',curl=id==='leg-curl',hand=lerp(...m.hand,t),el=ik(sh,hand,30,m.es||1);
  let knee,foot;
  if(m.shin){knee=[178,130];const a=(m.shin[0]+(m.shin[1]-m.shin[0])*t)*Math.PI/180;foot=[178+46*Math.cos(a),130+46*Math.sin(a)]}
  else if(crk){const a=f*4*Math.PI,q=m.crank;foot=[q[0]+q[2]*Math.cos(a),q[1]+(q[3]||q[2])*Math.sin(a)];knee=ik(hip,foot,47,-1)}
  else{foot=lerp(...m.foot,t);knee=ik(hip,foot,47,-1)}
  const st='#70757c',dk='#3a3d42',pad='#0c0c0d',skin='#d9dbde',hot='#e3120b',c=k=>m.hot.includes(k)?hot:skin;
  const row=id==='rowing-assis'||/poulie/.test(id),lat=id==='tirage-vertical',lp=id==='presse-cuisses',sx=row?250:24,sq=id==='squat-guide',up=t*34;
  let s=`<rect y="185" width="320" height="15" fill="#17181a"/>`;
  if(!velo&&!sq&&!hip2&&!m.eq&&!m.free){
  s+=`<rect x="${sx}" y="30" width="42" height="155" fill="#1a1b1d"/><path d="M${sx} 185V30h42v155" fill="none" stroke="${st}" stroke-width="5"/>`;
  for(let i=0;i<9;i++){const y=172-i*9-(i>4?up:0);s+=`<rect x="${sx+6}" y="${y}" width="30" height="7" fill="${i===5?hot:'#a4a8ad'}"/>`}
  s+=L([[sx+21,32],[sx+21,100-up]],2,'#c9ccd0');}
  // siège et dossier
  const dx=sh[0]-hip[0],dy=sh[1]-hip[1],n=Math.hypot(dx,dy),ox=dy/n*18,oy=-dx/n*18;
  if(!stand&&!velo&&!hip2&&!m.eq){
  s+=L([[hip[0]-4,hip[1]+24],[hip[0]-4,185]],8,st)+L([[hip[0]-34,185],[hip[0]+60,185]],7,st);
  s+=L([[hip[0]-10,hip[1]+17],[hip[0]+(lp?12:36),hip[1]+17]],12,pad);
  }
  if(!row&&!lat&&!stand&&!velo&&!hip2&&!m.eq){if(id==='crunch')s+=L([[112,126],[96,72]],12,pad);else if(id!=='lombaires')s+=L([[hip[0]+ox,hip[1]+oy],[sh[0]+ox+dx*.1,sh[1]+oy+dy*.1]],12,pad);if(!m.free)s+=L([[sx+42,150],[hip[0]-20,150]],6,st)}
  if(lat)s+=L([[45,30],[45,12],[148,12]],6,st)+L([[148,12],hand],2,'#c9ccd0')+`<circle cx="148" cy="13" r="7" fill="${st}"/>`+L([[200,185],[200,112],[172,112]],5,st);
  if(id==='rowing-assis')s+=L([hand,[250,96]],2,'#c9ccd0')+`<circle cx="250" cy="96" r="7" fill="${st}"/>`+L([[202,185],[212,140]],7,st);
  if(id==='presse-pectoraux')s+=L([[166,28],[hand[0]+2,hand[1]]],6,st)+L([[45,28],[166,28]],6,st);
  if(id==='presse-epaules'&&!m.free)s+=L([[60,58],[hand[0],hand[1]]],6,st);
  if(lp)s+=L([[150,178],[270,146]],7,st)+L([[foot[0]+4,foot[1]-30],[foot[0]+14,foot[1]+26]],9,st)+L([[foot[0]+12,foot[1]+22],[foot[0]+16,foot[1]+44]],5,st);
  if(m.shin)s+=L([[178,142],foot],6,st);
  if(id==='biceps-poulie')s+=L([hand,[250,172]],2,'#c9ccd0')+`<circle cx="250" cy="172" r="7" fill="${st}"/>`;
  if(id==='triceps-poulie')s+=L([[271,30],[271,16],[172,16]],6,st)+L([[172,18],hand],2,'#c9ccd0')+`<circle cx="172" cy="18" r="7" fill="${st}"/>`;
  if(sq){const y=sh[1]-3;s+=L([[128,185],[128,10],[200,10],[200,185]],6,st)+L([[110,185],[215,185]],7,st)}
  if(hip2)s+=L([[86,185],[86,134]],9,st)+L([[60,185],[215,185]],7,st)+L([[74,130],[98,134]],14,pad)+L([[228,185],[hip[0]+4,hip[1]-20]],6,st);
  if(velo){s+=L([[80,185],[230,185]],8,st)+L([[146,150],[124,100]],8,st)+L([[146,150],[204,150],[190,72]],8,st)+L([[146,150],[146,185]],8,st)+`<circle cx="204" cy="150" r="26" fill="#1a1b1d" stroke="${st}" stroke-width="5"/><circle cx="204" cy="150" r="8" fill="${hot}"/>`+L([[108,99],[136,99]],10,pad)+L([[190,72],[196,56]],6,st);
    const f2=[2*m.crank[0]-foot[0],2*m.crank[1]-foot[1]],k2=ik(hip,f2,47,-1);s+=L([f2,[146,150],foot],5,'#c9ccd0')+L([hip,k2],16,'#5d6167')+L([k2,f2],11,'#5d6167')+L([f2,[f2[0]+13,f2[1]]],8,'#8b8e92')}
  const q=m.eq,cable=(x,y)=>L([hand,[x,y]],2,'#c9ccd0')+`<circle cx="${x}" cy="${y}" r="7" fill="${st}"/>`;
  if(id==='face-pull-poulie')s+=cable(250,52);
  if(id==='kickback-poulie')s+=L([foot,[250,174]],2,'#c9ccd0')+`<circle cx="250" cy="174" r="7" fill="${st}"/>`+L([[250,74],[190,74]],6,st);
  if(q==='bench')s+=L([[96,160],[96,185]],7,st)+L([[160,160],[160,185]],7,st)+L([[74,157],[170,157]],12,pad)+(m.pr?'':L([[70,185],[70,96]],6,st));
  if(q==='incline')s+=L([[96,130],[96,185]],7,st)+L([[150,164],[150,185]],7,st)+L([[134,161],[160,161]],12,pad)+L([[132,160],[80,113]],12,pad);
  if(q==='sol')s+=L([[66,187],[258,187]],6,'#5c0a07');
  if(q==='tractions')s+=L([[82,185],[82,20],[182,20],[182,185]],7,st);
  if(q==='dips')s+=L([[88,185],[88,112],[172,112],[172,185]],7,st);
  if(q==='chaise')s+=L([[96,185],[96,28]],8,st)+L([[74,185],[150,185]],7,st)+L([[110,36],[110,96]],11,pad)+L([[98,76],[162,76]],9,pad);
  if(q==='mollets')s+=L([[60,185],[60,20]],8,st)+L([[60,sh[1]+22],[sh[0]-14,sh[1]-7]],7,st)+L([[136,186],[172,186]],9,st)+L([[60,185],[190,185]],6,st);
  if(q==='tapis')s+=L([[62,184],[226,184]],10,pad)+L([[62,190],[232,190]],5,st)+L([[222,184],[208,70],[186,74]],7,st)+L([[204,56],[212,76]],9,hot);
  if(q==='ellip')s+=L([[60,187],[250,187]],8,st)+`<circle cx="222" cy="154" r="27" fill="#1a1b1d" stroke="${st}" stroke-width="5"/><circle cx="222" cy="154" r="8" fill="${hot}"/>`+L([[222,154],[208,60]],7,st)+L([[204,140],hand],6,st);
  if(q==='rameur')s+=L([[84,172],[240,172]],8,st)+L([[92,172],[92,185]],7,st)+L([[236,172],[236,185]],7,st)+L([[hip[0]-13,hip[1]+19],[hip[0]+13,hip[1]+19]],10,pad)+L([[206,170],[216,140]],7,st)+`<circle cx="250" cy="128" r="25" fill="#1a1b1d" stroke="${st}" stroke-width="5"/><circle cx="250" cy="128" r="7" fill="${hot}"/>`+L([hand,[240,116]],2,'#c9ccd0');
  if(m.foot2||(crk&&!velo)){const g2=m.foot2||[2*m.crank[0]-foot[0],2*m.crank[1]-foot[1]],k2=ik(hip,g2,47,-1);
    if(q==='ellip')s+=L([[g2[0]-10,g2[1]+8],[222,154]],5,st)+L([[foot[0]-10,foot[1]+8],[222,154]],5,st);
    s+=L([hip,k2],16,'#5d6167')+L([k2,g2],11,'#5d6167')+L([g2,[g2[0]+13,g2[1]]],8,'#8b8e92')}
  // personnage
  s+=L([hip,knee],17,c('thigh'))+L([knee,foot],12,c('calf'));
  const ang=m.fa?m.fa[0]+(m.fa[1]-m.fa[0])*t:lp?-70:m.shin?(-90+(m.shin[0]+(m.shin[1]-m.shin[0])*t)):id==='rowing-assis'?-55:0,r=ang*Math.PI/180;
  s+=L([foot,[foot[0]+14*Math.cos(r),foot[1]+14*Math.sin(r)]],9,'#f4f4f4');
  if(m.shin){const a=r+Math.PI/2,k=curl?-13:11;s+=`<circle cx="${foot[0]-8*Math.cos(a)+k*Math.cos(r)}" cy="${foot[1]-8*Math.sin(a)+k*Math.sin(r)}" r="8" fill="${pad}" stroke="${st}" stroke-width="2"/>`}
  s+=L([hip,sh],25,c('torso'))+L([[sh[0]+dx*.1,sh[1]+dy*.1],[sh[0]+dx*.42+3,sh[1]+dy*.42]],10,skin)+`<circle cx="${sh[0]+dx*.55+4}" cy="${sh[1]+dy*.55}" r="12" fill="${skin}"/>`;
  if(sq){const y=sh[1]-2;s+=`<circle cx="${sh[0]-6}" cy="${y}" r="21" fill="#0c0c0d" stroke="${st}" stroke-width="3"/><circle cx="${sh[0]-6}" cy="${y}" r="6" fill="${hot}"/>`}
  if(hip2)s+=`<circle cx="${hip[0]+4}" cy="${hip[1]-20}" r="19" fill="#0c0c0d" stroke="${st}" stroke-width="3"/><circle cx="${hip[0]+4}" cy="${hip[1]-20}" r="6" fill="${hot}"/>`;
  if(id==='lombaires')s+=`<circle cx="${sh[0]-20}" cy="${sh[1]+10}" r="10" fill="${pad}" stroke="${st}" stroke-width="2"/>`;
  if(lat)s+=L([[160,112],[176,112]],11,pad);
  s+=L([sh,el],m.hot.includes('torso')?14:12,'#17181a')+L([sh,el],10.5,c('arm'))+L([el,hand],9,skin);
  s+=lat?L([[hand[0]-8,hand[1]-3],[hand[0]+8,hand[1]+3]],6,'#f4f4f4'):`<circle cx="${hand[0]}" cy="${hand[1]}" r="6.500" fill="#f4f4f4"/>`;
  if(m.held==='bar'){const R=m.pr||20;s+=`<circle cx="${hand[0]}" cy="${hand[1]}" r="${R}" fill="#0c0c0d" fill-opacity=".88" stroke="${st}" stroke-width="3"/><circle cx="${hand[0]}" cy="${hand[1]}" r="${R*.28}" fill="${hot}"/>`}
  if(m.held==='db')s+=`<circle cx="${hand[0]}" cy="${hand[1]}" r="10" fill="#0c0c0d" stroke="#a4a8ad" stroke-width="2.500"/><circle cx="${hand[0]}" cy="${hand[1]}" r="3.500" fill="#a4a8ad"/>`;
  return s;
}
const qr=id=>{if(!window.qrcode)return'';const q=qrcode(0,'M');q.addData(BASE+'#'+id);q.make();return q.createSvgTag({cellSize:4,margin:0,scalable:true})};
const card=m=>`<div class="mc"><button class="m" data-go="${m.id}"><svg viewBox="0 -12 320 212" aria-hidden="true">${draw(m,.35)}</svg><b>${m.n}</b><span>${m.m}</span></button><button class="hz" data-fav="${m.id}" aria-pressed="${favs.includes(m.id)}" aria-label="${m.n} : favori"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500S3 14.800 3 8.700A4.700 4.700 0 0 1 12 7a4.700 4.700 0 0 1 9 1.700C21 14.800 12 20.500 12 20.500z"/></svg></button></div>`;
let favs=[];try{favs=JSON.parse(localStorage.getItem('bdg-favs'))||[]}catch(e){}
const ALL='Tous',ENG=['Machine','Poulie','Barre et haltères','Poids du corps','Cardio'];
let grp='Tous',typ=ALL,cur=null,playing=!matchMedia('(prefers-reduced-motion:reduce)').matches,clock=0,last=0;
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function list(){
  // une option sans aucun exercice pour l'autre filtre est grisée
  const opt=(id,all,vals,cur,ok)=>{const e=$(id);e.innerHTML=[all,...vals].map(v=>`<option${v===cur?' selected':''}${v!==all&&v!==cur&&!M.some(m=>ok(m,v))?' disabled':''}>${v}</option>`).join('');e.className=cur===all?'':'act'};
  opt('fcorps','Tous',ORD,grp,(m,v)=>m.g===v&&(typ===ALL||m.t===typ));
  opt('fengin',ALL,ENG,typ,(m,v)=>m.t===v&&(grp==='Tous'||m.g===grp));
  const q=norm($('q').value.trim()),r=M.filter(m=>(grp==='Tous'||m.g===grp)&&(typ===ALL||m.t===typ)&&norm([m.n,m.g,m.t,m.m].join(' ')).includes(q));
  $('list').innerHTML=r.map(card).join('');$('none').hidden=r.length>0;$('count').textContent=r.length+(r.length>1?' exercices':' exercice');$('raz').hidden=grp==='Tous'&&typ===ALL&&!$('q').value;
}
// scanner : la lecture se fait sur le téléphone, aucune image n'est envoyée
let flux=null,lecteur=null,essai=0;
const lireQR=()=>window.jsQR?Promise.resolve():new Promise((ok,non)=>{const e=document.createElement('script');e.src='lib/jsQR.js';e.onload=ok;e.onerror=non;document.head.append(e)});
function eteindre(){essai++;clearTimeout(lecteur);if(flux)flux.getTracks().forEach(t=>t.stop());flux=null;$('cam').srcObject=null;$('cam').hidden=true;$('vide').hidden=false;$('finder').className='finder';$('go').hidden=false;$('smsg').textContent=''}
// n'accepte que les codes de la salle : bonne adresse et exercice connu
function exercice(texte){try{const u=new URL(texte);return (u.host===location.host||u.host===ADRESSE)?by(u.hash.slice(1)):null}catch(e){return null}}
async function allumer(){
  eteindre();const moi=essai;$('go').hidden=true;$('smsg').textContent='Autorise la caméra si ton téléphone le demande.';
  let f;
  try{if(!navigator.mediaDevices)throw 0;[f]=await Promise.all([navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1280}},audio:false}),lireQR()])}
  catch(e){if(moi!==essai)return;$('go').hidden=false;$('smsg').textContent=e&&e.name==='NotAllowedError'?'La caméra est bloquée. Autorise-la dans les réglages de ton navigateur, puis réessaie.':'La caméra ne s’ouvre pas ici. Choisis l’exercice dans la liste.';return}
  if(moi!==essai){f.getTracks().forEach(t=>t.stop());return}
  flux=f;const v=$('cam');v.srcObject=f;v.hidden=false;$('vide').hidden=true;$('finder').className='finder busy';$('smsg').textContent='';await v.play().catch(()=>{});
  const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});
  const lire=()=>{
    if(moi!==essai)return;
    if(v.videoWidth){const k=Math.min(1,640/Math.max(v.videoWidth,v.videoHeight));c.width=v.videoWidth*k;c.height=v.videoHeight*k;x.drawImage(v,0,0,c.width,c.height);
      const q=jsQR(x.getImageData(0,0,c.width,c.height).data,c.width,c.height,{inversionAttempts:'dontInvert'});
      if(q&&q.data){const m=exercice(q.data);if(m){if(navigator.vibrate)navigator.vibrate(60);eteindre();go(m.id);return}$('smsg').textContent='Ce QR code n’est pas celui d’une machine Big Deal Gym.'}}
    lecteur=setTimeout(lire,160)};
  lire();
}
function favUI(){document.querySelectorAll('#list [data-fav]').forEach(b=>b.setAttribute('aria-pressed',favs.includes(b.dataset.fav)));$('nofav').hidden=favs.length>0;$('favlist').innerHTML=M.filter(m=>favs.includes(m.id)).map(card).join('');if(cur){const on=favs.includes(cur.id);$('fav').setAttribute('aria-pressed',on);$('fav').textContent=on?'♥ Favori':'♡ Favori'}}
const li=a=>a.map(x=>`<li>${x}</li>`).join('');
const icon=()=>{$('play').innerHTML=playing?'<svg viewBox="0 0 24 24"><path d="M5 3h5v18H5zM14 3h5v18h-5z"/></svg>':'<svg viewBox="0 0 24 24"><path d="M5 2l16 10L5 22z"/></svg>';$('play').setAttribute('aria-label',playing?'Pause':'Lecture')};
function frame(){
  const p=clock/3.6,f=p%1,t=f<.4?f/.4:f<.5?1:f<.95?1-(f-.5)/.45:0,e=t*t*(3-2*t);
  $('film').innerHTML=draw(cur,e,f);$('cue').textContent=cur.cue[f<.5?0:1];$('prog').style.width=p/3*100+'%';
}
function tick(now){if(!cur||!playing)return;clock=(clock+Math.min(.05,(now-last)/1000))%10.8;last=now;frame();requestAnimationFrame(tick)}
const start=()=>{last=performance.now();requestAnimationFrame(tick)};
const anat=(()=>{
    const O = [[0,30],[9,48],[10,62],[30,73],[47,78],[57,94],[61,120],[63,142],[68,160],[74,180],[75,204],[73,222],[78,238],[73,252],[65,246],[64,224],[57,196],[52,166],[46,142],[42,122],[39,136],[34,160],[32,178],[36,198],[42,216],[45,244],[42,276],[36,304],[38,330],[34,358],[26,388],[33,404],[28,411],[14,409],[13,388],[11,356],[10,330],[12,305],[7,270],[3,238],[0,230]];
    const FM = {
      trap: [[[9,62],[27,74],[12,77]]],
      pec: [[[2,86],[19,81],[37,87],[42,101],[35,113],[18,118],[2,112]]],
      del: [[[36,77],[49,81],[56,95],[58,113],[50,114],[44,99],[38,87]]],
      bic: [[[45,116],[54,116],[59,131],[60,150],[53,153],[47,137]]],
      fore: [[[54,161],[64,159],[70,178],[72,205],[67,215],[60,195],[55,177]]],
      abs: [[[2,121],[14,121],[15,133],[2,135]],[[2,138],[15,136],[15,149],[2,151]],[[2,154],[15,152],[15,166],[2,168]],[[2,171],[15,169],[14,188],[6,206],[2,208]]],
      obl: [[[18,122],[35,117],[34,142],[30,170],[33,192],[20,197],[17,160]]],
      gme: [[[33,197],[41,214],[42,228],[34,218],[27,208]]],
      add: [[[3,233],[12,226],[14,246],[12,268],[8,262]]],
      qua: [[[31,220],[42,232],[43,256],[40,282],[33,296],[29,270],[28,240]],[[17,222],[27,218],[28,252],[27,286],[21,292],[16,264],[15,240]],[[12,264],[18,276],[21,298],[15,304],[10,288]]],
      cal: [[[12,316],[16,326],[17,346],[14,360],[11,340]],[[25,314],[35,320],[35,344],[27,376],[23,346]]]
    };
    const BM = {
      trap: [[[1,56],[9,62],[31,75],[21,88],[11,116],[1,138]]],
      rdel: [[[34,77],[49,81],[57,95],[57,111],[47,106],[36,92]]],
      mid: [[[23,90],[35,95],[43,108],[29,116],[14,117]]],
      lat: [[[42,113],[40,130],[35,154],[28,172],[13,186],[7,150],[13,122],[29,120]]],
      tri: [[[46,112],[56,114],[61,130],[62,150],[54,153],[47,136]]],
      fore: FM.fore,
      low: [[[1,146],[5,152],[11,184],[10,199],[1,203]]],
      gme: [[[14,196],[32,184],[40,206],[30,203]]],
      glu: [[[2,208],[14,201],[31,207],[42,224],[37,243],[18,248],[3,240]]],
      ham: [[[6,252],[20,252],[22,280],[18,305],[12,292]],[[23,252],[39,246],[41,272],[34,305],[25,292]]],
      cal: [[[11,316],[22,312],[22,345],[16,362],[10,340]],[[24,312],[36,318],[37,340],[28,364],[24,345]]]
    };
    const sm = (P, k) => { const n = P.length, g = (i) => P[(i + n) % n], f = (v) => v.toFixed(1); let d = `M${f(P[0][0])} ${f(P[0][1])}`; for (let i = 0; i < n; i++) { const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2); d += `C${f(b[0] + (c[0] - a[0]) * k)} ${f(b[1] + (c[1] - a[1]) * k)} ${f(c[0] - (e[0] - b[0]) * k)} ${f(c[1] - (e[1] - b[1]) * k)} ${f(c[0])} ${f(c[1])}`; } return d + 'Z'; };
    const two = (P) => sm(P.map(([x, y]) => [100 + x, y]), 0.15) + sm(P.map(([x, y]) => [100 - x, y]), 0.15);
    const base = sm([...O.map(([x, y]) => [100 + x, y]), ...O.slice(1, -1).reverse().map(([x, y]) => [100 - x, y])], 0.13) + 'M100 6C112 6 118 16 117 29C116 43 109 53 100 53C91 53 84 43 83 29C82 16 88 6 100 6Z';
    const pick = (M, keys) => Object.keys(M).filter(keys).map((c) => M[c].map(two).join('')).join('');
    const W = { 'presse-cuisses': 'qua glu/ham add', 'leg-extension': 'qua/', 'leg-curl': 'ham/cal', 'squat-guide': 'qua glu/ham low abs', 'hip-thrust': 'glu/ham qua', 'souleve-roumain': 'ham glu/low fore', 'goblet-squat': 'qua glu/ham abs', fentes: 'qua glu/ham gme', mollets: 'cal/', abducteurs: 'gme/glu', adducteurs: 'add/', 'kickback-poulie': 'glu/ham', 'tirage-vertical': 'lat/bic mid rdel', 'rowing-assis': 'mid lat/bic rdel trap', lombaires: 'low/glu ham', 'souleve-de-terre': 'low glu ham/qua lat trap fore', 'rowing-barre': 'mid lat/bic rdel low', tractions: 'lat/bic mid fore', 'tirage-serre': 'lat/bic mid', 'presse-pectoraux': 'pec/tri del', 'developpe-couche': 'pec/tri del', 'developpe-incline': 'pec/del tri', butterfly: 'pec/del', 'croise-poulies': 'pec/del', dips: 'pec tri/del', pompes: 'pec/tri del abs', 'presse-epaules': 'del/tri trap', 'developpe-epaules-halteres': 'del/tri trap', 'elevations-laterales': 'del/rdel trap', oiseau: 'rdel/mid trap', 'face-pull-poulie': 'rdel/trap mid', 'biceps-poulie': 'bic/fore', 'triceps-poulie': 'tri/', 'curl-halteres': 'bic/fore', 'barre-front': 'tri/', crunch: 'abs/obl', planche: 'abs/obl low glu', 'releve-jambes': 'abs/obl', 'crunch-sol': 'abs/obl', velo: 'qua/glu cal ham', tapis: 'qua cal/glu ham', elliptique: 'qua glu/ham cal', rameur: 'lat mid qua/glu ham bic low' };
    const NM={qua:'Quadriceps',glu:'Fessiers',ham:'Ischio-jambiers',add:'Adducteurs',gme:'Petits fessiers',cal:'Mollets',low:'Bas du dos',abs:'Abdos',obl:'Obliques',lat:'Grand dorsal',mid:'Milieu du dos',trap:'Trapèzes',rdel:'Arrière épaules',del:'Épaules',pec:'Pectoraux',bic:'Biceps',tri:'Triceps',fore:'Avant-bras'};
    const F=id=>{
      const [p1,p2]=W[id].split('/').map(x=>x.split(' ').filter(Boolean));
      const fig=(M,l)=>`<svg viewBox="18 0 164 416" role="img" aria-label="Muscles travaillés, vue de ${l}"><path d="${base}" fill="#2b2e32"/><path d="${pick(M,c=>!p1.includes(c)&&!p2.includes(c))}" fill="#7a7f86"/><path d="${pick(M,c=>p2.includes(c))}" fill="#c4685f"/><path d="${pick(M,c=>p1.includes(c))}" fill="#ff2a1f"/></svg>`;
      const row=(c,k)=>`<div><div>${NM[c]}<span>${k?'Principal':'Secondaire'}</span></div><div class="t"><i${k?'':' class="z"'} style="width:${k?100:50}%"></i></div></div>`;
      return {duo:fig(FM,'face')+fig(BM,'dos'),bars:p1.map(c=>row(c,1)).join('')+p2.map(c=>row(c,0)).join('')};
    };
    return F;
})();
const muscles=id=>{const a=anat(id);$('duo').innerHTML=a.duo;$('mb').innerHTML=a.bars};
// transition : des bandes « Big Deal » traversent l'écran en diagonale, puis la fiche apparaît
const calm=matchMedia('(prefers-reduced-motion:reduce)');let gt=0,ga=[];
function passage(dlg){
  const G=$('pas'),D=850;clearTimeout(gt);ga.forEach(a=>a.cancel());ga=[];
  if(!dlg.open)dlg.showModal();dlg.focus({preventScroll:true});dlg.scrollTop=0;
  if(calm.matches||!G.showPopover)return;
  if(G.matches(':popover-open'))G.hidePopover();
  G.showPopover();dlg.classList.add('wait');
  ga.push(G.animate([{opacity:0},{opacity:1,offset:.25},{opacity:1,offset:.68},{opacity:0}],{duration:D,fill:'both'}));
  G.querySelectorAll('span').forEach((e,i)=>ga.push(e.animate([{transform:`translateX(${i%2?-14:14}%)`},{transform:`translateX(${i%2?6:-6}%)`}],{duration:D,fill:'both',easing:'ease-out'})));
  gt=setTimeout(()=>{dlg.classList.remove('wait');gt=setTimeout(()=>{G.hidePopover();ga.forEach(a=>a.cancel());ga=[]},D*.55)},D*.45);
}
let under='',vue='';
function route(){
  const h=location.hash.slice(1),m=by(h),was=cur;cur=m||null;
  if(!m)under=h;
  const v=under==='scanner'?'scan':under==='favoris'?'favs':under==='contact'||under==='story'||under==='jeu'?under:'home',S=$('fiche');
  for(const s of['home','scan','jeu','favs','story','contact'])$(s).hidden=s!==v;
  // changement d'onglet : le contenu arrive du côté où l'on va
  const T=['home','jeu','favs','story','contact'],nav=document.querySelector('nav');nav.classList.toggle('fixe',!vue);nav.style.setProperty('--i',Math.max(0,T.indexOf(v)));
  if(vue&&v!==vue&&!calm.matches){const d=T.indexOf(v)>T.indexOf(vue)?1:-1;$(v).animate([{opacity:0,transform:`translateX(${d*36}px)`},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.3,1)'})}
  vue=v;
  if(!m){$('clip').innerHTML='';if(S.open)S.close()}
  document.querySelectorAll('nav button').forEach(b=>{const on=b.dataset.go===(v==='favs'?'favoris':v==='contact'||v==='story'||v==='jeu'?v:'machines');on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
  // après une fiche, on ne rallume pas seul : le même code serait relu aussitôt
  if(v==='scan'&&!m&&!was){if(!flux)allumer()}else eteindre();favUI();if(window.Jeu)Jeu.voir(v==='jeu'&&!m);
  if(m){clock=0;const film=m.video||m.yt;for(const x of['anim','barre','prov'])$(x).hidden=!!film;$('clip').hidden=!film;
    $('clip').innerHTML=m.yt?`<iframe src="https://www.youtube-nocookie.com/embed/${m.yt}?rel=0&playsinline=1" title="Vidéo : ${m.n}" allow="fullscreen; encrypted-media" allowfullscreen></iframe>`:m.video?`<video src="${m.video}" controls playsinline preload="metadata"></video>`:'';
    $('fn').textContent=m.n;$('fm').textContent=m.m;muscles(m.id);$('fr').innerHTML=li(m.r);$('fe').innerHTML=li(m.e);$('fx').innerHTML=li(m.x);$('fqr').innerHTML=qr(m.id);$('film').setAttribute('aria-label','Démonstration : '+m.n);icon();frame();if(playing&&!was)start();if(m!==was)passage(S)}
  else if(!was)$('view').scrollTop=0;
}
const go=h=>{if(location.hash.slice(1)===h)route();else location.hash=h};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.go)go(d.go);else if(d.fav)flip(d.fav);
});
$('q').addEventListener('input',list);
$('fcorps').onchange=e=>{grp=e.target.value;list()};
$('fengin').onchange=e=>{typ=e.target.value;list()};
$('raz').onclick=()=>{grp='Tous';typ=ALL;$('q').value='';list()};
$('go').onclick=allumer;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&flux)eteindre()});
$('play').onclick=()=>{playing=!playing;icon();if(playing)start()};
const flip=id=>{favs=favs.includes(id)?favs.filter(x=>x!==id):[...favs,id];try{localStorage.setItem('bdg-favs',JSON.stringify(favs))}catch(e){}favUI()};
$('fav').onclick=()=>flip(cur.id);
const shut=()=>location.replace('#'+(under||'machines'));
document.querySelectorAll('.back').forEach(b=>b.onclick=shut);$('fiche').addEventListener('cancel',e=>{if(e.target===$('fiche')){e.preventDefault();shut()}});
$('fiche').addEventListener('click',e=>{if(e.target===$('fiche'))shut()});
addEventListener('hashchange',route);
// installation : bouton natif sur Android, marche à suivre sur iPhone
const installee=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true,ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);let invite=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();invite=e;$('inst').hidden=false});
addEventListener('appinstalled',()=>{$('inst').hidden=true});
if(!installee&&(ios||/Android/.test(navigator.userAgent)))$('inst').hidden=false;
$('inst').onclick=async()=>{if(invite){invite.prompt();const c=await invite.userChoice;invite=null;if(c.outcome==='accepted')$('inst').hidden=true}else{$('pios').hidden=!ios;$('pand').hidden=ios;$('aide').showModal()}};
$('afermer').onclick=()=>$('aide').close();$('aide').onclick=e=>{if(e.target===$('aide'))$('aide').close()};
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
list();route();
}
