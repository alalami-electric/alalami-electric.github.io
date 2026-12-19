/* العالمي ليد — offline shell, scoped to /design7/ only. Network-first. */
const PREFIX='alalami-led7-';
const C=PREFIX+'v1';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(
  caches.keys().then(ks=>Promise.all(ks.filter(k=>k.indexOf(PREFIX)===0&&k!==C).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const u=new URL(req.url);
  if(u.origin!==location.origin)return;
  if(u.pathname.indexOf('/design7/')!==0)return;
  e.respondWith(
    fetch(req).then(res=>{
      if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(req,cp));}
      return res;
    }).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('./index.html')))
  );
});
