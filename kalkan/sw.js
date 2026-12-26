// Kalkan Hattı: keeps the game available without internet once it has been opened
const V='kh-5a18b361',SHELL=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'],FILES=['three.min.js?v=7a7802bf','js/core.js?v=bb66daf5','js/yer.js?v=2bd5d44c','js/map.js?v=f680cd3b','js/world.js?v=67d0695b','js/post.js?v=c34ca07e','js/fx.js?v=26bb840a','js/hedef.js?v=f1c91993','js/jets.js?v=34a37d35','js/jets2.js?v=537126fb','js/arac1.js?v=06b8ec0d','js/arac2.js?v=b312f223','js/mevzi.js?v=a7ff4375','js/radar.js?v=c642c71d','js/savun.js?v=498816e7','js/taarruz.js?v=447a3872','js/dusman.js?v=8634f255','js/ops.js?v=5fb6ec93','js/snd.js?v=796f3f24','js/ekran.js?v=2953df0d','js/replay.js?v=58e3e9a8','js/ui.js?v=ca81c449','js/main.js?v=f164a65d'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(async u=>{const h=await caches.match(u)||await fetch(u);if(!h.ok)throw new Error(u);await c.put(u,h)})).then(()=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'}))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.indexOf('kh-')===0&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url),own=u.origin===location.origin,font=u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com';if(!own&&!font)return;
 if(own&&(r.mode==='navigate'||/(\/|index\.html)$/.test(u.pathname))){
  // newest game when the network answers quickly, the stored copy otherwise
  const net=fetch(r).then(x=>{return x});
  e.respondWith(Promise.race([net,new Promise((f,j)=>setTimeout(j,3500))]).catch(()=>caches.match('index.html').then(x=>x||net)));return}
 e.respondWith(caches.match(r).then(h=>h||fetch(r).then(x=>{if(x.ok||x.type==='opaque'){const c=x.clone();caches.open(V).then(k=>k.put(r,c))}return x})))});
