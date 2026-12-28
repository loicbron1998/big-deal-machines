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
const n1=v=>v.toFixed(1),ligne=(pts,w,c,o)=>`<polyline points="${pts.map(p=>p.map(n1)).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o?` opacity="${o}"`:''}/>`;
// tubes en acier et mousses : un reflet donne le volume
const L=(pts,w,c)=>c==='#70757c'?ligne(pts,w,'#50555c')+ligne(pts.map(p=>[p[0]-w*.16,p[1]-w*.16]),w*.34,'#b9bec6'):c==='#0c0c0d'?ligne(pts,w+2,'#000')+ligne(pts,w,'#2b2d32')+ligne(pts.map(p=>[p[0]-w*.1,p[1]-w*.2]),w*.2,'#6d7179',.8):ligne(pts,w,c);
const disque=(x,y,R)=>`<circle cx="${n1(x)}" cy="${n1(y)}" r="${R}" fill="#121315" stroke="#8b9098" stroke-width="1.600"/><circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(R*.80)}" fill="none" stroke="#e3120b" stroke-width="${n1(R*.13)}"/><circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(R*.56)}" fill="#26282c"/><path d="M${n1(x-R*.62)} ${n1(y-R*.34)}A${n1(R*.7)} ${n1(R*.7)} 0 0 1 ${n1(x)} ${n1(y-R*.7)}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.500"/><circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(Math.max(2,R*.2))}" fill="#d5d9de"/>`;
const PEAU='#d79c74',OMBRE='#a86c48',CHAUD='#f0251a',CHAUDO='#9c0f08',NOIR='#0b0b0c';
// membre : trois épaisseurs, un peu plus de muscle d'un côté (b)
function membre(a,c,r0,r1,r2,p=.38,b=0){
  const x=c[0]-a[0],y=c[1]-a[1],d=Math.hypot(x,y)||1,u=[x/d,y/d],v=[-u[1],u[0]],q=(o,k,w)=>[a[0]+u[0]*d*o+v[0]*k,a[1]+u[1]*d*o+v[1]*k].map(n1).join(' ');
  return`M${q(0,r0)}C${q(p*.5,r1+b+.6)} ${q(p,r1+b+.6)} ${q(p+.12,r1+b*.8)}S${q(.86,r2+.4)} ${q(1,r2)}A${r2} ${r2} 0 0 0 ${q(1,-r2)}C${q(.86,-r2-.4)} ${q(p+.3,-r1+b*.3)} ${q(p+.12,-r1+b*.2)}S${q(p*.4,-r1-.4)} ${q(0,-r0)}A${r0} ${r0} 0 0 0 ${q(0,r0)}Z`}
// pièces du corps : liseré clair dessous (comme le logo), puis couleur, contour et reflet
const piece=(d,f,o,e='')=>({d,f,o,e}),liseré=l=>`<path d="${l.flat().map(p=>p.d).join('')}" fill="#f4f4f4" stroke="#f4f4f4" stroke-width="5.200" stroke-linejoin="round"/>`,// un groupe partage le même contour : pas de trait en travers des articulations
  corps=l=>l.map(g=>{g=[g].flat();return`<path d="${g.map(p=>p.d).join('')}" fill="none" stroke="${NOIR}" stroke-width="3.200" stroke-linejoin="round"/>`+g.map(p=>`<path d="${p.d}" fill="${p.f}"/>${p.e}`).join('')}).join('');
const trait=(a,c,k,o,w,coul)=>{const x=c[0]-a[0],y=c[1]-a[1],d=Math.hypot(x,y)||1,v=[-y/d*o,x/d*o],q=t=>[a[0]+x*t+v[0],a[1]+y*t+v[1]].map(n1).join(' ');return`<path d="M${q(k[0])}L${q(k[1])}" stroke="${coul}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`};
const peau=h=>h?CHAUD:PEAU,ombreDe=h=>h?CHAUDO:OMBRE,clair=h=>h?'#ff8d80':'#f3c9a8';
const jambe=(h,k,f,cu,mo)=>{const mi=lerp(h,k,.42);return[[
  piece(membre(k,f,6.6,7.2,3.9,.3,1.2),peau(mo),0,trait(k,f,[.12,.55],-3.2,1.7,clair(mo))+trait(k,f,[.1,.6],4.4,1.500,ombreDe(mo))),
  piece(membre(h,k,10.6,10.4,6.7,.36,-.6),peau(cu),0,trait(h,k,[.45,.86],-4,2,clair(cu))+trait(h,k,[.46,.9],3.4,1.600,ombreDe(cu)))],
  piece(membre(h,mi,11.4,11.5,10.9,.5),'#1f2125',0,trait(h,mi,[.1,.95],-6.5,1.600,'#5b5f66'))]};
const chaussure=(f,r)=>{const c=Math.cos(r),s=Math.sin(r),q=(x,y)=>[f[0]+x*c-y*s,f[1]+x*s+y*c].map(n1).join(' ');return piece(`M${q(-6.500,-4)}C${q(-8,3)} ${q(-7,5)} ${q(-5,5.200)}L${q(16,5.200)}C${q(20,5)} ${q(19,0)} ${q(13,-1.200)}C${q(8,-2.200)} ${q(6,-4.500)} ${q(4.500,-6)}Z`,'#f4f4f4',0,`<path d="M${q(-6,3.700)}L${q(17.500,3.700)}" stroke="#e3120b" stroke-width="2.200" stroke-linecap="round"/>`)};
const bras=(s,e,m,h)=>[[main_(m),
  piece(membre(e,m,5.2,5.6,3.3,.28,.5),PEAU,0,trait(e,m,[.1,.6],-2.200,1.500,clair(0))),
  piece(membre(s,e,7.6,7.5,5.1,.42,.7),peau(h),0,trait(s,e,[.2,.72],-3,1.900,clair(h))+trait(s,e,[.3,.85],3.200,1.400,ombreDe(h)))]];
const main_=p=>piece(`M${n1(p[0]-4.8)} ${n1(p[1])}a4.8 4.8 0 1 0 9.6 0a4.8 4.8 0 1 0-9.600 0Z`,PEAU,0);
// buste de profil : dos, poitrine et débardeur ; la tête suit l'axe du buste
function buste(h,s,chaud){
  const x=s[0]-h[0],y=s[1]-h[1],d=Math.hypot(x,y)||1,u=[x/d,y/d],v=[-u[1],u[0]],q=(o,k)=>[h[0]+u[0]*d*o+v[0]*k,h[1]+u[1]*d*o+v[1]*k].map(n1).join(' '),f=chaud?CHAUD:'#eceef1',o=chaud?CHAUDO:'#a9aeb6';
  return piece(`M${q(-.08,10)}C${q(.2,8.500)} ${q(.32,9)} ${q(.5,12)}S${q(.86,15.500)} ${q(1.02,9)}L${q(1.13,3)}L${q(1.11,-6)}C${q(1.02,-12.500)} ${q(.78,-13.500)} ${q(.6,-12)}S${q(.2,-8.500)} ${q(-.08,-11)}Z`,f,0,
    `<path d="M${q(.5,10)}C${q(.62,12)} ${q(.68,8)} ${q(.66,4)}" fill="none" stroke="${o}" stroke-width="1.700" stroke-linecap="round"/><path d="M${q(.08,-7)}C${q(.4,-6)} ${q(.62,-9)} ${q(.8,-9.500)}" fill="none" stroke="${o}" stroke-width="2" stroke-linecap="round"/><path d="M${q(.16,3)}L${q(.42,4)}" stroke="${chaud?'#ffd9d4':'#e3120b'}" stroke-width="3.200" stroke-linecap="round"/>`)}
function tete(s,u,c){
  const v=[-u[1],u[0]],z=1.16,q=(a,k)=>[c[0]+(u[0]*a+v[0]*k)*z,c[1]+(u[1]*a+v[1]*k)*z].map(n1).join(' ');
  return[[piece(membre([s[0]+u[0]*2,s[1]+u[1]*2],[c[0]-u[0]*5-v[0],c[1]-u[1]*5-v[1]],8,6.600,6.200,.5),PEAU,0),
   piece(`M${q(-11,3.500)}C${q(-11.500,7.500)} ${q(-8.500,9.300)} ${q(-5,9)}L${q(-3.600,9.300)}L${q(-1.500,11.600)}L${q(1.500,9.800)}C${q(5,10.300)} ${q(11,7)} ${q(11,0)}C${q(11,-8)} ${q(5,-10.600)} ${q(-1,-9.600)}C${q(-6,-8.500)} ${q(-9,-5)} ${q(-9,-1.500)}Z`,PEAU,0,
    `<path d="M${q(-9.500,2)}C${q(-9,-3)} ${q(-7,-7)} ${q(-3,-8.500)}" fill="none" stroke="${OMBRE}" stroke-width="2" stroke-linecap="round"/><path d="M${q(4.500,9.600)}C${q(10,8.500)} ${q(12.500,4)} ${q(12.200,0)}C${q(12,-8.500)} ${q(5,-11.500)} ${q(-1,-10.300)}C${q(-4.500,-9.500)} ${q(-5,-7)} ${q(-4,-5)}L${q(.5,-4.600)}L${q(1.500,-1.800)}L${q(6,-1)}L${q(6.500,5)}Z" fill="#1c1513"/><path d="M${q(-2.500,-3.600)}C${q(.8,-4)} ${q(.8,-.6)} ${q(-2.300,-1.200)}" fill="${PEAU}" stroke="${OMBRE}" stroke-width="1.300"/><path d="M${q(1.800,5.300)}L${q(1.400,7.700)}" stroke="${NOIR}" stroke-width="1.700" stroke-linecap="round"/><path d="M${q(3.700,4.500)}L${q(3,8.400)}" stroke="#1c1513" stroke-width="1.500" stroke-linecap="round"/><path d="M${q(-6.300,6)}L${q(-6,9)}" stroke="#7c4630" stroke-width="1.300" stroke-linecap="round"/>`)]]}
const sol=(x,w)=>`<rect y="185" width="320" height="15" fill="#131416"/><rect y="185" width="320" height="1.500" fill="#ffffff2e"/><ellipse cx="${n1(x)}" cy="187.500" rx="${w}" ry="4.500" fill="#000" opacity=".55"/>`;
function front(m,t){
  const st='#70757c',pad='#0c0c0d',skin='#d9dbde',hot='#e3120b',c=k=>m.hot.includes(k)?hot:skin,X=160,sy=m.seat?72:46,hy=m.seat?126:98;
  const P=k=>lerp(...m[k],t),el=P('el'),ha=P('hand'),kn=P('knee'),fo=P('foot'),both=f=>f(1)+f(-1),at=(p,d)=>[X+p[0]*d,p[1]];
  let s=sol(160,70);
  if(m.eq==='cross')s+=both(d=>L([[X+118*d,185],[X+118*d,18]],9,st)+L([[X+118*d,22],at(ha,d)],2,'#c9ccd0')+`<circle cx="${X+118*d}" cy="22" r="8" fill="${st}"/>`)+L([[42,14],[278,14]],7,st);
  if(m.seat){s+=L([[X,150],[X,185]],10,st)+L([[X-42,185],[X+42,185]],7,st)+`<rect x="${X-25}" y="48" width="50" height="94" rx="8" fill="${pad}"/>`+L([[X-34,143],[X+34,143]],13,pad);
    if(m.eq==='fly')s+=L([[X-60,24],[X+60,24]],7,st)+both(d=>L([[X+34*d,24],[ha[0]*d+X,ha[1]-34],[ha[0]*d+X,ha[1]+14]],6,st));
    else s+=both(d=>L([[X,160],at([kn[0]+(m.eq==='abd'?13:-11),kn[1]+16],d)],6,st))}
  const H=k=>m.hot.includes(k),dos=[],dev=[];
  for(const d of[-1,1]){const h=[X+9.500*d,hy],k=at(kn,d),f=at(fo,d);dos.push(...jambe(h,k,f,H('thigh'),H('calf')),piece(`M${n1(f[0]-4.500)} ${n1(f[1]-5)}h9l${n1(1+2.500*d)} 9.500a2 2 0 0 1-2 2h-9.500a2 2 0 0 1-2-2Z`,'#f4f4f4',0,`<path d="M${n1(f[0]-5)} ${n1(f[1]+5)}h10.500" stroke="#e3120b" stroke-width="2" stroke-linecap="round"/>`))}
  const ch=H('torso'),hh=hy-sy,o=ch?CHAUDO:'#a9aeb6';
  const cou=piece(membre([X,sy+2],[X,sy-14],8,6.200,5.800,.5),PEAU,0),
    bu=piece(`M${X-11} ${sy-7}C${X-18} ${sy-5} ${X-25} ${sy-4} ${X-27} ${sy+3}C${X-27} ${sy+16} ${X-19} ${sy+hh*.55} ${X-17} ${sy+hh*.75}L${X-18} ${hy+4}H${X+18}L${X+17} ${sy+hh*.75}C${X+19} ${sy+hh*.55} ${X+27} ${sy+16} ${X+27} ${sy+3}C${X+25} ${sy-4} ${X+18} ${sy-5} ${X+11} ${sy-7}Q${X} ${sy+5} ${X-11} ${sy-7}Z`,ch?CHAUD:'#eceef1',0,
      `<path d="M${X-19} ${sy+16}Q${X-9} ${sy+22} ${X-1} ${sy+16}M${X+19} ${sy+16}Q${X+9} ${sy+22} ${X+1} ${sy+16}M${X} ${sy+10}V${hy-6}" fill="none" stroke="${o}" stroke-width="1.700" stroke-linecap="round"/><text x="${X}" y="${sy+31}" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="8" fill="${ch?'#fff':'#e3120b'}">BIG DEAL</text>`),
    te=piece(`M${X-9.500} ${sy-26}C${X-9.500} ${sy-39} ${X+9.500} ${sy-39} ${X+9.500} ${sy-26}C${X+9.500} ${sy-18} ${X+5} ${sy-12.500} ${X} ${sy-12.500}S${X-9.500} ${sy-18} ${X-9.500} ${sy-26}Z`,PEAU,0,
      `<path d="M${X-9.800} ${sy-25}C${X-12} ${sy-40} ${X+12} ${sy-40} ${X+9.800} ${sy-25}C${X+8} ${sy-30} ${X+6} ${sy-31.500} ${X} ${sy-31.500}S${X-8} ${sy-30} ${X-9.800} ${sy-25}Z" fill="#1c1513" stroke="${NOIR}" stroke-width="1"/><path d="M${X-6.500} ${sy-27.200}l3.800 .6M${X+6.500} ${sy-27.200}l-3.800 .6" stroke="#1c1513" stroke-width="1.400" stroke-linecap="round"/><path d="M${X-2.600} ${sy-17}h5.200" stroke="#7c4630" stroke-width="1.300" stroke-linecap="round"/><path d="M${X} ${sy-24}l-1.200 3.600h2" fill="none" stroke="${OMBRE}" stroke-width="1.200"/><path d="M${X-4.500} ${sy-25.500}v.6M${X+4.500} ${sy-25.500}v.6" stroke="${NOIR}" stroke-width="2.200" stroke-linecap="round"/>`);
  for(const d of[-1,1])dev.push(...bras([X+24*d,sy+4],at(el,d),at(ha,d),H('arm')));
  s+=liseré([...dos,cou,bu,te,...dev])+corps([...dos,cou,bu,te]);
  if(m.eq==='abd'||m.eq==='add')s+=both(d=>L([at([kn[0]+(m.eq==='abd'?14:-12),kn[1]-9],d),at([kn[0]+(m.eq==='abd'?14:-12),kn[1]+13],d)],9,pad));
  s+=corps(dev);
  return s+both(d=>m.held?disque(at(ha,d)[0],ha[1],9.500):'');
}
const loin=(h,k,f)=>`<g>${corps([[piece(membre(k,f,6.3,6.8,3.7,.3,1),'#7d543c',0),piece(membre(h,k,10,9.8,6.4,.36),'#7d543c',0)],piece(membre(h,lerp(h,k,.42),10.8,10.8,10.2,.5),'#121315',0),{...chaussure(f,0),f:'#9da1a8',e:''}])}</g>`;
function draw(m,t,f=.1){
  if(m.fr)return front(m,t);
  const at=p=>Array.isArray(p[0])?lerp(...p,t):p,hip=at(m.hip),sh=at(m.sh),id=m.like||m.id,crk=!!m.crank,velo=id==='velo',stand=/poulie|squat/.test(id),hip2=id==='hip-thrust',curl=id==='leg-curl',hand=lerp(...m.hand,t),el=ik(sh,hand,30,m.es||1);
  let knee,foot;
  if(m.shin){knee=[178,130];const a=(m.shin[0]+(m.shin[1]-m.shin[0])*t)*Math.PI/180;foot=[178+46*Math.cos(a),130+46*Math.sin(a)]}
  else if(crk){const a=f*4*Math.PI,q=m.crank;foot=[q[0]+q[2]*Math.cos(a),q[1]+(q[3]||q[2])*Math.sin(a)];knee=ik(hip,foot,47,-1)}
  else{foot=lerp(...m.foot,t);knee=ik(hip,foot,47,-1)}
  const st='#70757c',dk='#3a3d42',pad='#0c0c0d',skin='#d9dbde',hot='#e3120b',c=k=>m.hot.includes(k)?hot:skin;
  const row=id==='rowing-assis'||/poulie/.test(id),lat=id==='tirage-vertical',lp=id==='presse-cuisses',sx=row?250:24,sq=id==='squat-guide',up=t*34;
  let s=sol(160,70);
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
    const f2=[2*m.crank[0]-foot[0],2*m.crank[1]-foot[1]],k2=ik(hip,f2,47,-1);s+=L([f2,[146,150],foot],5,'#c9ccd0')+loin(hip,k2,f2)}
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
    s+=loin(hip,k2,g2)}
  // personnage
  const ang=m.fa?m.fa[0]+(m.fa[1]-m.fa[0])*t:lp?-70:m.shin?(-90+(m.shin[0]+(m.shin[1]-m.shin[0])*t)):id==='rowing-assis'?-55:0,r=ang*Math.PI/180,H=k=>m.hot.includes(k);
  const u=[dx/n,dy/n],av=[...jambe(hip,knee,foot,H('thigh'),H('calf')),chaussure(foot,r)],bu=[...tete(sh,u,[sh[0]+dx*.50+3,sh[1]+dy*.50]),buste(hip,sh,H('torso'))],br=[...bras([sh[0]-dx*.04,sh[1]-dy*.04],el,hand,H('arm'))];
  s+=liseré([...av,...bu,...br])+corps(bu.slice(0,1))+corps(av)+corps(bu.slice(1));
  if(m.shin){const a=r+Math.PI/2,k=curl?-13:11;s+=`<circle cx="${foot[0]-8*Math.cos(a)+k*Math.cos(r)}" cy="${foot[1]-8*Math.sin(a)+k*Math.sin(r)}" r="8" fill="${pad}" stroke="${st}" stroke-width="2"/>`}
  if(sq){const y=sh[1]-2;s+=disque(sh[0]-6,y,21)}
  if(hip2)s+=disque(hip[0]+4,hip[1]-20,19);
  if(id==='lombaires')s+=`<circle cx="${sh[0]-20}" cy="${sh[1]+10}" r="10" fill="${pad}" stroke="${st}" stroke-width="2"/>`;
  if(lat)s+=L([[160,112],[176,112]],11,pad);
  if(lat)s+=L([[hand[0]-11,hand[1]-4],[hand[0]+11,hand[1]+4]],4.500,'#d5d9de');
  s+=corps(br);
  if(m.held==='bar')s+=`<g opacity=".94">${disque(hand[0],hand[1],m.pr||20)}</g>`;
  if(m.held==='db')s+=disque(hand[0],hand[1],10.500);
  return s;
}
const qr=id=>{if(!window.qrcode)return'';const q=qrcode(0,'M');q.addData(BASE+'#'+id);q.make();return q.createSvgTag({cellSize:4,margin:0,scalable:true})};
const photo=(m,g)=>`images/machines/${m.id}${g?'':'-p'}.webp`,suisse=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich'}).format(new Date()),neuf=m=>m.neuf&&m.neuf>=suisse(); // date suisse, AAAA-MM-JJ
const card=m=>`<div class="mc"><button class="m" data-go="${m.id}">${m.photo?`<img src="${photo(m)}" alt="" loading="lazy">`:`<svg viewBox="0 -12 320 212" aria-hidden="true">${draw(m,.35)}</svg>`}${neuf(m)?'<i class="neuf">Nouveau</i>':`<i>${m.t}</i>`}<b>${m.n}</b><span>${m.m}</span></button><button class="hz" data-fav="${m.id}" aria-pressed="${favs.includes(m.id)}" aria-label="${m.n} : favori"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500S3 14.800 3 8.700A4.700 4.700 0 0 1 12 7a4.700 4.700 0 0 1 9 1.700C21 14.800 12 20.500 12 20.500z"/></svg></button></div>`;
let favs=[];try{favs=JSON.parse(localStorage.getItem('bdg-favs'))||[]}catch(e){}
const ALL='Tous',ENG=['Machine','Poulie','Barre et haltères','Poids du corps','Cardio'];
let grp='Tous',typ=ALL,cur=null,playing=!matchMedia('(prefers-reduced-motion:reduce)').matches,clock=0,last=0;
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function list(){
  // une option sans aucun exercice pour l'autre filtre est grisée
  const opt=(id,all,vals,cur,ok,nom,tout)=>{const e=$(id);e.innerHTML=[all,...vals].map(v=>`<option value="${v}"${v===cur?' selected':''}${v!==all&&v!==cur&&!M.some(m=>ok(m,v))?' disabled':''}>${v!==all?v:cur===all?nom:tout}</option>`).join('');e.className=cur===all?'':'act'};
  opt('fcorps','Tous',ORD,grp,(m,v)=>m.g===v&&(typ===ALL||m.t===typ),'Partie du corps','Tout le corps');
  opt('fengin',ALL,ENG,typ,(m,v)=>m.t===v&&(grp==='Tous'||m.g===grp),'Engin','Tous les engins');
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
// ne redessine un bloc que si son contenu a changé : les photos restent en place
function poser(id,h){const e=$(id);if(e.fait!==h){e.fait=h;e.innerHTML=h}}
window.repos={geste:-1e4,onglet:-1e4}; // partagé avec story.js
for(const t of['pointerdown','touchmove','wheel','keydown','hashchange'])addEventListener(t,()=>{repos.geste=performance.now();if(t==='hashchange')repos.onglet=repos.geste},{passive:true,capture:true});
function favUI(){const n=favs.filter(by).length,mf=$('mesfav'),nb=mf.querySelector('b'),ici=vue==='favs';mf.classList.toggle('ret',ici);mf.dataset.go=ici?avant:'favoris';mf.querySelector('span').textContent=ici?'Retour':'Favoris';mf.setAttribute('aria-label',ici?'Retour':n?`Favoris, ${n}`:'Favoris');nb.textContent=n;nb.hidden=ici||!n;document.querySelectorAll('#list [data-fav]').forEach(b=>b.setAttribute('aria-pressed',favs.includes(b.dataset.fav)));$('nofav').hidden=favs.length>0;poser('favlist',M.filter(m=>favs.includes(m.id)).map(card).join(''));if(cur){const on=favs.includes(cur.id);$('fav').setAttribute('aria-pressed',on);$('fav').textContent=on?'♥ Favori':'♡ Favori'}}
const li=a=>a.map(x=>`<li>${x}</li>`).join('');
const icon=()=>{$('play').innerHTML=playing?'<svg viewBox="0 0 24 24"><path d="M5 3h5v18H5zM14 3h5v18h-5z"/></svg>':'<svg viewBox="0 0 24 24"><path d="M5 2l16 10L5 22z"/></svg>';$('play').setAttribute('aria-label',playing?'Pause':'Lecture')};
function frame(){
  if(cur.photo)return;
  const p=clock/3.6,f=p%1,t=f<.4?f/.4:f<.5?1:f<.95?1-(f-.5)/.45:0,e=t*t*(3-2*t);
  $('film').innerHTML=draw(cur,e,f);$('cue').textContent=cur.cue[f<.5?0:1];$('prog').style.width=p/3*100+'%';
}
function tick(now){if(!cur||cur.photo||!playing)return;clock=(clock+Math.min(.05,(now-last)/1000))%10.8;last=now;frame();requestAnimationFrame(tick)}
const start=()=>{last=performance.now();requestAnimationFrame(tick)};
let MUS;const anat=(()=>{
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
    const W = MUS = { 'presse-cuisses': 'qua glu/ham add', 'leg-extension': 'qua/', 'leg-curl': 'ham/cal', 'squat-guide': 'qua glu/ham low abs', 'hip-thrust': 'glu/ham qua', 'hip-thrust-guide': 'glu/ham qua', 'hip-extension': 'glu ham/low', 'hip-thrust-debout': 'ham glu/low', 'kickback-pendulum': 'glu/ham', 'rdl-fentes-bulgares': 'glu ham/qua low', 'souleve-roumain': 'ham glu/low fore', 'goblet-squat': 'qua glu/ham abs', fentes: 'qua glu/ham gme', mollets: 'cal/', abducteurs: 'gme/glu', adducteurs: 'add/', 'kickback-poulie': 'glu/ham', 'tirage-vertical': 'lat/bic mid rdel', 'rowing-assis': 'mid lat/bic rdel trap', lombaires: 'low/glu ham', 'souleve-de-terre': 'low glu ham/qua lat trap fore', 'rowing-barre': 'mid lat/bic rdel low', tractions: 'lat/bic mid fore', 'tirage-serre': 'lat/bic mid', 'presse-pectoraux': 'pec/tri del', 'developpe-couche': 'pec/tri del', 'developpe-incline': 'pec/del tri', butterfly: 'pec/del', 'croise-poulies': 'pec/del', dips: 'pec tri/del', pompes: 'pec/tri del abs', 'presse-epaules': 'del/tri trap', 'developpe-epaules-halteres': 'del/tri trap', 'elevations-laterales': 'del/rdel trap', oiseau: 'rdel/mid trap', 'face-pull-poulie': 'rdel/trap mid', 'biceps-poulie': 'bic/fore', 'triceps-poulie': 'tri/', 'curl-halteres': 'bic/fore', 'barre-front': 'tri/', crunch: 'abs/obl', planche: 'abs/obl low glu', 'releve-jambes': 'abs/obl', 'crunch-sol': 'abs/obl', velo: 'qua/glu cal ham', tapis: 'qua cal/glu ham', elliptique: 'qua glu/ham cal', rameur: 'lat mid qua/glu ham bic low' };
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
let under='',vue='',avant='machines',retour=false;
// changement d'onglet : les éléments visibles montent l'un après l'autre
function monte(z){
  if(calm.matches)return;const bas=innerHeight;
  [...z.querySelectorAll('.tete>*,.lead>*,.annonce,.finder,.pad>*,.grid>*,#actul>*,#evl>*,.rien,.pub>*')]
    .filter(e=>!e.matches('.grid,#gliste,#snews,#sev')&&e.offsetParent&&e.getBoundingClientRect().top<bas).slice(0,14)
    .forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(34px)'},{opacity:1,transform:'none'}],{duration:380,delay:Math.min(i,9)*32,easing:'cubic-bezier(.2,.8,.25,1)',fill:'backwards'}));
}
function route(){
  const h=location.hash.slice(1),m=by(h),was=cur;cur=m||null;
  // Contact est une fenêtre : l'onglet ouvert derrière ne change pas
  const ct=h==='contact',K=$('contact');if(!m&&!ct)under=h;
  if(ct){if(!K.open)K.showModal();K.scrollTop=0}else if(K.open)K.close();
  const v=under==='scanner'?'scan':under==='favoris'?'favs':under==='galerie'||under==='story'||under==='actus'?under:'home',S=$('fiche');
  for(const s of['home','scan','actus','favs','story','galerie'])$(s).hidden=s!==v;if(v!=='favs')avant=v==='home'||v==='scan'?'machines':v;
  const T=['home','actus','story','galerie','favs'],nav=document.querySelector('nav');nav.classList.toggle('fixe',!vue||vue==='favs');nav.classList.toggle('sans',v==='favs');if(v!=='favs')nav.style.setProperty('--i',Math.max(0,T.indexOf(v)));
  const entre=v!==vue,bouge=vue&&entre;vue=v;
  if(!m){$('clip').innerHTML='';if(S.open)S.close()}
  document.querySelectorAll('nav button').forEach(b=>{const on=b.dataset.go===(v==='favs'||v==='galerie'||v==='story'||v==='actus'?v:'machines');on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
  // après une fiche, on ne rallume pas seul : le même code serait relu aussitôt
  if(v==='scan'&&!m&&!was&&!ct){if(!flux)allumer()}else eteindre();favUI();if(v==='actus'&&!m&&entre)actusLues();photosUI(v==='galerie'&&!m);
  if(m){clock=0;const film=m.video||m.yt,vue_=film||m.photo;for(const x of['anim','barre'])$(x).hidden=!!vue_;$('prov').hidden=!!film;$('prov').textContent=m.photo?'La vidéo explicative de cette machine arrive bientôt.':'Animation provisoire : la vidéo tournée dans la salle prendra cette place.';$('clip').hidden=!vue_;$('clip').classList.toggle('ph',!film&&!!m.photo);
    $('clip').innerHTML=m.yt?`<iframe src="https://www.youtube-nocookie.com/embed/${m.yt}?rel=0&playsinline=1" title="Vidéo : ${m.n}" allow="fullscreen; encrypted-media" allowfullscreen></iframe>`:m.video?`<video src="${m.video}" controls playsinline preload="metadata"></video>`:m.photo?`<img src="${photo(m,1)}" alt="${m.n}, la machine de la salle">`:'';
    $('fn').textContent=m.n;$('fm').textContent=m.m;muscles(m.id);$('fr').innerHTML=li(m.r);$('fe').innerHTML=li(m.e);$('fx').innerHTML=li(m.x);$('fqr').innerHTML=qr(m.id);options(m);$('film').setAttribute('aria-label','Démonstration : '+m.n);icon();frame();if(playing&&!m.photo&&(!was||was.photo))start();if(m!==was)passage(S)}
  else if(!was&&!ct&&!retour)$('view').scrollTop=0;
  retour=ct;if(bouge&&!m)monte($(v));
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
// ---- actualités : écrites dans actus.js
const enCours=()=>{const j=suisse();return ACTUS.filter(a=>a.date<=j&&(!a.fin||a.fin>=j)).sort((a,b)=>a.date<b.date?1:-1)},cleActu=a=>a.date+'|'+a.titre;
const dateFr=d=>new Intl.DateTimeFormat('fr-CH',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(d+'T00:00:00Z')).replace(/^1 /,'1er ');
let lues=[];try{lues=JSON.parse(localStorage.getItem('bdg-actus'))||[]}catch(e){}
const ech=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const lienSur=u=>/^(https:\/\/|tel:|mailto:)/.test(u||'')?u:'';
// événements : du plus proche au plus lointain, retirés le lendemain
const aVenir=()=>typeof EVENEMENTS==='undefined'?[]:EVENEMENTS.filter(e=>e.date>=suisse()).sort((a,b)=>a.date+(a.debut||'')<b.date+(b.debut||'')?-1:1),cleEv=e=>'ev|'+e.id+'|'+e.date+'|'+(e.debut||'');
const dansJ=d=>{const n=Math.round((Date.parse(d)-Date.parse(suisse()))/864e5);return n===0?'Aujourd’hui':n===1?'Demain':`Dans ${n} jours`};
const hFr=h=>{const[a,b]=h.split(':');return +a+'\u00a0h'+(b==='00'?'':'\u00a0'+b)};
function evCarte(e,neuf){
  const d=new Date(e.date+'T00:00:00Z'),f=o=>new Intl.DateTimeFormat('fr-CH',{...o,timeZone:'UTC'}).format(d),jour=f({weekday:'long'}),h=e.debut?(e.fin?`de ${hFr(e.debut)} à ${hFr(e.fin)}`:`dès ${hFr(e.debut)}`):'';
  return`<article class="actu ev">${e.photo?`<img src="${ech(e.photo)}" alt="" loading="lazy">`:''}<div><div class="evh"><div class="jour" aria-hidden="true"><b>${d.getUTCDate()}</b>${f({month:'short'}).replace('.','')}</div><div><small>${dansJ(e.date)}${neuf?'<em>Nouveau</em>':''}</small><h2>${ech(e.titre)}</h2></div></div>
  <p class="quand">${jour[0].toUpperCase()+jour.slice(1)} ${dateFr(e.date)}${h?', '+h:''}${e.lieu?'<br>'+ech(e.lieu):''}</p>${e.texte?`<p>${ech(e.texte).replace(/\n/g,'<br>')}</p>`:''}
  ${e.viens===false?'':`<a class="cta" href="${ech('https://wa.me/41763962164?text='+encodeURIComponent(`Bonjour, je viens à « ${e.titre} » le ${dateFr(e.date)}.`))}" target="_blank" rel="noopener">Je viens</a>`}<a class="inst" href="agenda/${ech(e.id)}.ics">Ajouter à mon calendrier</a>${lienSur(e.lien)?`<a class="inst" href="${ech(e.lien)}" target="_blank" rel="noopener">${ech(e.bouton||'En savoir plus')}</a>`:''}</div></article>`}
// point rouge sur Galerie tant que des photos n'ont pas été vues
let vuesPh=[];try{vuesPh=JSON.parse(localStorage.getItem('bdg-photos'))||[]}catch(e){}
function photosUI(lu){
  if(lu){vuesPh=GALERIE.map(p=>p.src);garde('bdg-photos',vuesPh)}
  const n=GALERIE.filter(p=>!vuesPh.includes(p.src)).length;$('pointg').hidden=!n;
  document.querySelector('nav [data-go=galerie]').setAttribute('aria-label',n?`Galerie, ${n} nouvelle${n>1?'s':''} photo${n>1?'s':''}`:'Galerie')}
const nonLus=()=>({news:enCours().filter(a=>!lues.includes(cleActu(a))),ev:aVenir().filter(e=>!lues.includes(cleEv(e)))});
let aseg='news';
function actusUI(){
  const l=enCours(),ev=aVenir(),{news:neuves,ev:nev}=nonLus();
  $('noactu').hidden=l.length>0;$('noev').hidden=ev.length>0;poser('evl',ev.map(e=>evCarte(e,nev.includes(e))).join(''));
  poser('actul',l.map(a=>`<article class="actu">${a.photo?`<img src="${ech(a.photo)}" alt="" loading="lazy">`:''}<div><small>${dateFr(a.date)}${neuves.includes(a)?'<em>Nouveau</em>':''}</small><h2>${ech(a.titre)}</h2><p>${ech(a.texte||'').replace(/\n/g,'<br>')}</p>${a.machines?`<div class="machs">${a.machines.map(by).filter(m=>m&&m.photo).map((m,i)=>`<button data-go="${m.id}"><img src="${photo(m,!i)}" alt="" loading="lazy"><b>${m.n}</b></button>`).join('')}</div>`:''}${lienSur(a.lien)?`<a class="cta" href="${ech(a.lien)}" target="_blank" rel="noopener">${ech(a.bouton||'En savoir plus')}</a>`:''}</div></article>`).join(''));
  actusPoints()}
function actusPoints(){
  const{news:neuves,ev:nev}=nonLus(),n=neuves.length+nev.length;
  $('point').hidden=$('annonce').hidden=!n;if(n){$('annk').textContent=nev[0]?'Événement · '+dansJ(nev[0].date).toLowerCase():'Actualité';$('annt').textContent=(nev[0]||neuves[0]).titre}
  document.querySelector('nav [data-go=actus]').setAttribute('aria-label',n?`Actus, ${n} nouvelle${n>1?'s':''}`:'Actus');
  $('aseg').querySelectorAll('button').forEach(b=>{const k=b.dataset.s;b.setAttribute('aria-pressed',k===aseg);b.querySelector('i').hidden=!(k==='ev'?nev:neuves).length});
  $('snews').hidden=aseg!=='news';$('sev').hidden=aseg!=='ev'}
// ouvrir une rubrique éteint son point rouge ; « Nouveau » reste visible jusqu'à la prochaine visite
function actusSeg(k){aseg=k;const cle=nonLus()[k].map(k==='ev'?cleEv:cleActu),ok=[...enCours().map(cleActu),...aVenir().map(cleEv)];lues=[...lues.filter(x=>ok.includes(x)),...cle];garde('bdg-actus',lues);actusPoints()}
// en arrivant : les événements d'abord s'il y en a un nouveau, comme dans le bandeau
function actusLues(){actusUI();actusSeg(nonLus().ev.length?'ev':'news')}
$('aseg').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.s!==aseg){actusSeg(b.dataset.s);monte($(b.dataset.s==='ev'?'sev':'snews'))}};
// ---- galerie : photos écrites dans galerie.js, choix créés d'après leurs dates et leurs albums
let gouv=new Set(),galb='',gmoi='',grec=true,gvue=[],gn=0;
const moisFr=k=>{const t=new Intl.DateTimeFormat('fr-CH',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(k+'-01T00:00:00Z'));return t[0].toUpperCase()+t.slice(1)};
function galerie(){
  const mois=p=>p.date.slice(0,7),uniq=f=>[...new Set(GALERIE.map(f))],choix=(id,tous,l,cur,nom,ok)=>{const e=$(id);e.innerHTML=`<option value="">${tous}</option>`+l.map(v=>`<option value="${ech(v)}"${v===cur?' selected':''}${v===cur||ok(v)?'':' disabled'}>${ech(nom(v))}</option>`).join('');e.className=cur?'act':''};
  choix('galbum','Tous',uniq(p=>p.album).sort((a,b)=>a.localeCompare(b,'fr')),galb,v=>v,v=>GALERIE.some(p=>p.album===v&&(!gmoi||mois(p)===gmoi)));
  choix('gmois','Toutes',uniq(mois).sort().reverse(),gmoi,moisFr,v=>GALERIE.some(p=>mois(p)===v&&(!galb||p.album===galb)));
  gvue=GALERIE.map((p,i)=>({p,i})).filter(({p})=>(!galb||p.album===galb)&&(!gmoi||mois(p)===gmoi)).sort((a,b)=>(a.p.date===b.p.date?0:a.p.date<b.p.date===grec?1:-1)||a.i-b.i).map(x=>x.p);
  $('gcount').textContent=gvue.length?gvue.length+(gvue.length>1?' photos':' photo'):'Aucune photo pour l’instant';$('gfiltres').hidden=!GALERIE.length;$('gordre').hidden=gvue.length<2;$('gordre').textContent=grec?'Plus récentes d’abord':'Plus anciennes d’abord';
  // un titre par événement et par mois
  const gr=[];gvue.forEach((p,i)=>{const k=mois(p)+'|'+p.album;let g=gr.find(x=>x.k===k);if(!g)gr.push(g={k,p,l:[]});g.l.push([p,i])});
  // cinq photos par événement, la sixième case ouvre la suite
  $('gliste').innerHTML=gr.map(({k,p,l})=>{const tout=gouv.has(k)||l.length<7,vu=tout?l:l.slice(0,5);return`<article class="pub"><h3>${ech(p.album)}</h3><p class="note gm">${l.every(([q])=>q.date===p.date)?dateFr(p.date):moisFr(mois(p))}</p>${ALBUMS[p.album]?`<p class="gt">${ech(ALBUMS[p.album]).replace(/\S+-\S+/g,'<span style="white-space:nowrap">$&</span>')}</p>`:''}<div class="gal">${vu.map(([p,i])=>`<button data-photo="${i}" aria-label="${ech(p.titre||p.album)}, ouvrir en grand"><img src="${ech(p.mini||p.src)}" alt="" loading="lazy"${p.haut!=null?` style="object-position:50% ${+p.haut}%"`:''}></button>`).join('')}${tout?'':`<button class="plus" data-suite="${ech(k)}" aria-label="Voir les ${l.length-5} autres photos"><img src="${ech(l[5][0].mini||l[5][0].src)}" alt="" loading="lazy"><b>+${l.length-5}</b></button>`}</div>${gouv.has(k)&&l.length>6?`<button class="moins" data-suite="${ech(k)}">Voir moins</button>`:''}</article>`}).join('')}
$('galbum').onchange=e=>{galb=e.target.value;galerie()};$('gmois').onchange=e=>{gmoi=e.target.value;galerie()};$('gordre').onclick=()=>{grec=!grec;galerie()};
function grand(n){gn=(n+gvue.length)%gvue.length;const p=gvue[gn];$('vimg').src=p.src;$('vimg').alt=p.titre||p.album;$('vt').textContent=p.titre||p.album;$('vd').textContent=[p.titre?p.album:'',dateFr(p.date),`${gn+1} sur ${gvue.length}`].filter(Boolean).join(' · ');$('vav').hidden=$('vap').hidden=gvue.length<2}
$('gliste').onclick=e=>{const s=e.target.closest('[data-suite]');if(s){const k=s.dataset.suite,o=gouv.delete(k);if(!o)gouv.add(k);const n=[...$('gliste').querySelectorAll('.gal')].indexOf(s.closest('.gal')||s.previousElementSibling);galerie();const g=$('gliste').querySelectorAll('.gal')[n];if(o)g.closest('.pub').scrollIntoView({block:'start'});else g.children[5].focus({preventScroll:true});return}
  const b=e.target.closest('[data-photo]');if(b){grand(+b.dataset.photo);$('visio').showModal();history.pushState({photo:1},'')}};
$('vav').onclick=()=>grand(gn-1);$('vap').onclick=()=>grand(gn+1);
// le bouton « retour » du téléphone ferme la photo sans quitter la galerie
const vfermer=()=>history.back();$('vferme').onclick=vfermer;$('visio').addEventListener('cancel',e=>{e.preventDefault();vfermer()});addEventListener('popstate',()=>{if($('visio').open)$('visio').close()});
{let x0=null;const V=$('visio');V.addEventListener('pointerdown',e=>{x0=[e.clientX,e.clientY]});V.addEventListener('pointerup',e=>{if(!x0)return;const a=e.clientX-x0[0],b=e.clientY-x0[1];x0=null;if(Math.abs(a)>45&&Math.abs(a)>Math.abs(b)*1.4&&gvue.length>1)grand(gn+(a<0?1:-1));else if(b>90&&b>Math.abs(a)*1.4||e.target===V&&Math.abs(a)+Math.abs(b)<8)vfermer()});V.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')grand(gn-1);if(e.key==='ArrowRight')grand(gn+1)})}
// ---- gardé sur le natel du client, jamais envoyé
const garde=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}},relire=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
let notes=relire('bdg-notes',{}),nt=0;try{localStorage.removeItem('bdg-seance')}catch(e){}
// machine occupée : les exercices qui partagent le plus de muscles, de préférence sur un autre engin
const autres=m=>{const f=id=>(MUS[id]||'/').split('/').map(x=>x.split(' ').filter(Boolean)),[a,b]=f(m.id);
  return M.filter(o=>o!==m).map(o=>{const[c,d]=f(o.id),k=c.filter(x=>a.includes(x)).length*4+c.filter(x=>b.includes(x)).length+d.filter(x=>a.includes(x)||b.includes(x)).length*.6-c.filter(x=>!a.includes(x)).length*1.2+(o.t!==m.t?.5:0)+(o.g===m.g?1:0);return{o,k,p:c.some(x=>a.includes(x))}}).filter(x=>x.p||m.g==='Cardio'&&x.o.g==='Cardio').sort((x,y)=>y.k-x.k).slice(0,3).map(x=>x.o)};
const vign=(m,e=.35)=>m.photo?`<img src="${photo(m)}" alt="" loading="lazy">`:`<svg viewBox="28 -12 264 212" aria-hidden="true">${draw(m,e)}</svg>`;
// les derniers exercices ouverts, le plus récent d'abord
try{localStorage.removeItem('bdg-vus')}catch(e){} // ancienne liste « vus récemment »
// souci sur une machine : le message part de WhatsApp, écrit d'avance
const souci=m=>'https://wa.me/41763962164?text='+encodeURIComponent(`Bonjour, il y a un souci avec « ${m.n} » à la salle : `);
function options(m){
  $('souci').href=souci(m);
  $('note').value=notes[m.id]||'';$('nmot').textContent='Gardée sur ton natel. Toi seul la vois.';
  $('autres').innerHTML=autres(m).map(o=>`<button data-go="${o.id}">${vign(o)}<b>${o.n}</b></button>`).join('')}
$('note').oninput=()=>{if(!cur)return;const v=$('note').value;if(v.trim())notes[cur.id]=v;else delete notes[cur.id];const ok=garde('bdg-notes',notes);clearTimeout(nt);nt=setTimeout(()=>$('nmot').textContent=ok?'Enregistrée sur ton natel.':'Ton navigateur bloque l’enregistrement. La note sera perdue à la fermeture.',350)};
const flip=id=>{favs=favs.includes(id)?favs.filter(x=>x!==id):[...favs,id];try{localStorage.setItem('bdg-favs',JSON.stringify(favs))}catch(e){}favUI()};
$('fav').onclick=()=>flip(cur.id);
const shut=()=>location.replace('#'+(under||'machines'));
document.querySelectorAll('.back').forEach(b=>b.onclick=shut);$('fiche').addEventListener('cancel',e=>{if(e.target===$('fiche')){e.preventDefault();shut()}});
$('fiche').addEventListener('click',e=>{if(e.target===$('fiche'))shut()});
$('cferme').onclick=shut;$('contact').addEventListener('cancel',e=>{e.preventDefault();shut()});$('contact').addEventListener('click',e=>{if(e.target===$('contact'))shut()});
addEventListener('hashchange',route);
// installation : bouton natif sur Android, marche à suivre sur iPhone
const installee=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true,ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);let invite=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();invite=e;$('inst').hidden=false});
addEventListener('appinstalled',()=>{$('inst').hidden=true});
if(!installee&&(ios||/Android/.test(navigator.userAgent)))$('inst').hidden=false;
$('inst').onclick=async()=>{if(invite){invite.prompt();const c=await invite.userChoice;invite=null;if(c.outcome==='accepted')$('inst').hidden=true}else{$('pios').hidden=!ios;$('pand').hidden=ios;$('aide').showModal()}};
$('afermer').onclick=()=>$('aide').close();$('aide').onclick=e=>{if(e.target===$('aide'))$('aide').close()};
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
// horaires : tous les jours de 5 h à 23 h, à l'heure suisse
const OUVRE=5,FERME=23;
function horaire(){const h=+new Intl.DateTimeFormat('fr-CH',{hour:'2-digit',hourCycle:'h23',timeZone:'Europe/Zurich'}).formatToParts(new Date()).find(p=>p.type==='hour').value,clos=FERMETURES.includes(suisse()),on=!clos&&h>=OUVRE&&h<FERME;
  document.querySelectorAll('.etat').forEach(e=>{e.classList.toggle('on',on);e.textContent=on?`Ouvert jusqu’à ${FERME} h`:clos?'Fermé aujourd’hui':`Fermé, ouvre à ${OUVRE} h`})}
horaire();setInterval(horaire,6e4);document.addEventListener('visibilitychange',horaire);
list();actusUI();galerie();route();
// une fois l'app affichée, tout le reste se charge en arrière-plan, du plus utile au plus lourd
async function precharger(){
  const pause=async()=>{while(performance.now()-repos.geste<350)await new Promise(o=>setTimeout(o,120))},eco=navigator.connection&&navigator.connection.saveData;
  // les photos déjà dans les onglets cachés
  const la=[...document.querySelectorAll('#actus img,#favs img,#galerie img,#list img')];
  await Promise.all([0,1,2].map(async()=>{let i;while(i=la.shift()){await pause();i.loading='eager';try{await i.decode()}catch(e){}}}));
  dispatchEvent(new Event('precharge'));if(eco)return;
  // puis les grandes, gardées pour l'ouverture d'une fiche, d'une photo et pour le hors-ligne
  const gr=[...GALERIE.map(p=>p.mini||p.src),...M.filter(m=>m.photo).map(m=>photo(m,1)),...GALERIE.map(p=>p.src)];
  for(const u of new Set(gr)){await pause();await new Promise(o=>{const i=new Image();i.onload=i.onerror=o;i.src=u})}
}
const pret=()=>setTimeout(precharger,400);document.readyState==='complete'?pret():addEventListener('load',pret,{once:true});
}
