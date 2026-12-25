// Çelik Kanatlar: keeps the game available without internet once it has been opened
const V='ck-81c7f58f',SHELL=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'],FILES=['three.min.js?v=7a7802bf','js/core.js?v=e3d02ce3','js/map.js?v=72d1b4d9','js/world.js?v=0dac5273','js/fx.js?v=6320d79c','js/hedef.js?v=43f997c5','js/jets.js?v=01ed2f1c','js/jets2.js?v=c4962e0a','js/fdm.js?v=524ffeb8','js/pilot.js?v=b5ee09ad','js/silah.js?v=fe839efc','js/ariza.js?v=171310cc','js/gemi.js?v=a4306992','js/us.js?v=55410fa3','js/hud.js?v=47afcef8','js/cockpit.js?v=60999aa0','js/ops.js?v=d5786025','js/snd.js?v=085c1f75','js/us3d.js?v=80076374','js/replay.js?v=6d4a753d','js/bakim.js?v=40ea169e','js/ui.js?v=b7de1ccf','js/main.js?v=f8ac6926'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(async u=>{const h=await caches.match(u)||await fetch(u);if(!h.ok)throw new Error(u);await c.put(u,h)})).then(()=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'}))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.indexOf('ck-')===0&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url),own=u.origin===location.origin,font=u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com';if(!own&&!font)return;
 if(own&&(r.mode==='navigate'||/(\/|index\.html)$/.test(u.pathname))){
  // newest game when the network answers quickly, the stored copy otherwise
  const net=fetch(r).then(x=>{return x});
  e.respondWith(Promise.race([net,new Promise((f,j)=>setTimeout(j,3500))]).catch(()=>caches.match('index.html').then(x=>x||net)));return}
 e.respondWith(caches.match(r).then(h=>h||fetch(r).then(x=>{if(x.ok||x.type==='opaque'){const c=x.clone();caches.open(V).then(k=>k.put(r,c))}return x})))});
