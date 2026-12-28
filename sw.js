// Garde l'app disponible hors ligne. En ligne, on prend toujours la dernière version publiée.
const CACHE='big-deal-machines-39';
const FICHIERS=["./", "style.css", "app.js", "exercices.js", "actus.js", "galerie.js", "story.js", "manifest.webmanifest", "lib/qrcode.js", "lib/jsQR.js", "images/logo.webp", "images/mot-sticker.webp", "images/logo-sticker.webp", "images/gorille-sticker.webp", "images/trait-sticker.webp", "images/mural.webp", "polices/anton-latin-400-normal.woff2", "polices/barlow-condensed-latin-600-normal.woff2", "polices/barlow-condensed-latin-700-normal.woff2", "polices/inter-latin-400-normal.woff2", "polices/inter-latin-500-normal.woff2", "polices/inter-latin-600-normal.woff2", "icones/icone-192.png", "images/machines/hip-thrust-guide-p.webp", "images/machines/hip-extension-p.webp", "images/machines/hip-thrust-debout-p.webp", "images/machines/kickback-pendulum-p.webp", "images/machines/rdl-fentes-bulgares-p.webp"];
// les images ont leur propre réserve, gardée d'une version à l'autre
const IMAGES='bdg-images';
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FICHIERS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('big-deal-machines-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  // les vidéos ne sont pas gardées : trop lourdes
  if(e.request.method!=='GET'||u.origin!==location.origin||e.request.headers.has('range')||/\.(mp4|webm)$/.test(u.pathname))return;
  e.respondWith((async()=>{
    // images et polices : la copie gardée tout de suite, la mise à jour derrière
    if(/\/(images|polices|icones)\//.test(u.pathname)){
      const c=await caches.open(IMAGES),g=await c.match(e.request)||await caches.match(e.request,{ignoreSearch:true});
      const n=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)return c.put(e.request,r.clone()).then(()=>r);return r});
      if(!g)return n;e.waitUntil(n.catch(()=>{}));return g;
    }
    const c=await caches.open(CACHE);
    const reseau=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    reseau.catch(()=>{});
    const garde=await c.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'?await c.match('./'):undefined);
    if(!garde)return reseau;
    // réseau d'abord ; au-delà de 2,5 s, la copie gardée
    return Promise.race([reseau.catch(()=>garde),new Promise(ok=>setTimeout(()=>ok(garde),2500))]);
  })());
});
