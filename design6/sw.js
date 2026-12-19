/* Al-Alami Design — gallery+new designs build. Offline shell scoped to /design6/ only.
   Network-first: an updated file on the server shows up on the next open,
   and the cached copy is used when there is no connection. */
const PREFIX='alalami-design6-';
const C=PREFIX+'v3';
const SHELL=['./','./index.html','./manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(
  caches.keys().then(ks=>Promise.all(ks.filter(k=>k.indexOf(PREFIX)===0&&k!==C).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const u=new URL(req.url);
  if(u.origin!==location.origin)return;
  if(u.pathname.indexOf('/design6/')!==0)return;   /* never touches the rest of the site */
  e.respondWith(
    fetch(req).then(res=>{
      if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(req,cp));}
      return res;
    }).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('./index.html')))
  );
});
