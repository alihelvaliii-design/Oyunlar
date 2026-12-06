// Beton Santrali Patronu: keeps the game available without internet once it has been opened
const V='bsp-14f88d8ff9',SHELL=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','three.min.js','loder-model.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.indexOf('bsp-')===0&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url),own=u.origin===location.origin,font=u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com';if(!own&&!font)return;
 if(own&&(r.mode==='navigate'||/(\/|index\.html)$/.test(u.pathname))){
  // newest game when the network answers quickly, the stored copy otherwise
  const net=fetch(r).then(x=>{if(x.ok){const c=x.clone();caches.open(V).then(k=>k.put('index.html',c))}return x});
  e.respondWith(Promise.race([net,new Promise((f,j)=>setTimeout(j,3500))]).catch(()=>caches.match('index.html').then(x=>x||net)));return}
 e.respondWith(caches.match(r).then(h=>h||fetch(r).then(x=>{if(x.ok||x.type==='opaque'){const c=x.clone();caches.open(V).then(k=>k.put(r,c))}return x})))});
