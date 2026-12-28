// Crée un fichier de calendrier par événement de actus.js. À lancer depuis le dossier du projet : node agenda/creer.js
const fs=require('fs'),path=require('path'),ici=__dirname;
const EV=new Function(fs.readFileSync(path.join(ici,'../actus.js'),'utf8')+';return EVENEMENTS')();
const p=n=>String(n).padStart(2,'0'),court=d=>d.toISOString().replace(/[-:]|\.\d+/g,'');
// heure suisse vers UTC, été comme hiver
const utc=(j,h)=>{const t=new Date(`${j}T${h}:00Z`),l=new Date(t.toLocaleString('sv-SE',{timeZone:'Europe/Zurich'}).replace(' ','T')+'Z');return new Date(t-(l-t))};
const txt=s=>String(s).replace(/([\\;,])/g,'\\$1').replace(/\n/g,'\\n');
// 75 octets au plus par ligne
const plie=l=>{let o='',n=0;for(const c of l){const k=Buffer.byteLength(c);if(n+k>73){o+='\r\n ';n=1}o+=c;n+=k}return o};
for(const f of fs.readdirSync(ici))if(f.endsWith('.ics'))fs.unlinkSync(path.join(ici,f));
for(const e of EV){
  if(!/^[a-z0-9-]+$/.test(e.id))throw Error('id à corriger : '+e.id);
  let q;if(e.debut){const a=utc(e.date,e.debut);let b=e.fin?utc(e.date,e.fin):new Date(+a+72e5);if(b<=a)b=new Date(+b+864e5);q=['DTSTART:'+court(a),'DTEND:'+court(b)]}
  else{const s=new Date(Date.parse(e.date)+864e5).toISOString().slice(0,10);q=['DTSTART;VALUE=DATE:'+e.date.replace(/-/g,''),'DTEND;VALUE=DATE:'+s.replace(/-/g,'')]}
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Big Deal Gym//Agenda//FR','METHOD:PUBLISH','BEGIN:VEVENT',`UID:${e.id}@bigdealgym.ch`,'DTSTAMP:'+court(new Date()),...q,'SUMMARY:'+txt(e.titre+' - Big Deal Gym'),'LOCATION:'+txt(e.lieu||'Big Deal Gym, Rue Saint-Georges 6, 2800 Delémont'),...(e.texte?['DESCRIPTION:'+txt(e.texte)]:[]),'END:VEVENT','END:VCALENDAR'];
  fs.writeFileSync(path.join(ici,e.id+'.ics'),L.map(plie).join('\r\n')+'\r\n');console.log('agenda/'+e.id+'.ics')}
