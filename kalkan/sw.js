// Kalkan Hattı: keeps the game available without internet once it has been opened
const V='kh-41721438',SHELL=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'],FILES=['three.min.js?v=7a7802bf','js/core.js?v=bb66daf5','js/yer.js?v=2bd5d44c','js/map.js?v=43abc006','js/world.js?v=6aa2a416','js/post.js?v=fc48ef20','js/fx.js?v=b51860f0','js/hedef.js?v=9cdb821e','js/jets.js?v=6e4eca0b','js/jets2.js?v=7aee2a56','js/arac1.js?v=d26b3a7f','js/arac2.js?v=c65e8159','js/radar.js?v=730b280f','js/savun.js?v=934818b2','js/taarruz.js?v=79fbd774','js/dusman.js?v=12f331e9','js/ops.js?v=408443c5','js/snd.js?v=68942d99','js/ekran.js?v=9f838493','js/replay.js?v=43d9217f','js/ui.js?v=3787d76b','js/main.js?v=ce1ae226'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(async u=>{const h=await caches.match(u)||await fetch(u);if(!h.ok)throw new Error(u);await c.put(u,h)})).then(()=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'}))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.indexOf('kh-')===0&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url),own=u.origin===location.origin,font=u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com';if(!own&&!font)return;
 if(own&&(r.mode==='navigate'||/(\/|index\.html)$/.test(u.pathname))){
  // newest game when the network answers quickly, the stored copy otherwise
  const net=fetch(r).then(x=>{return x});
  e.respondWith(Promise.race([net,new Promise((f,j)=>setTimeout(j,3500))]).catch(()=>caches.match('index.html').then(x=>x||net)));return}
 e.respondWith(caches.match(r).then(h=>h||fetch(r).then(x=>{if(x.ok||x.type==='opaque'){const c=x.clone();caches.open(V).then(k=>k.put(r,c))}return x})))});
