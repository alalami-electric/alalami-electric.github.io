const C = "station-v23";
self.addEventListener("install", e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(["./station.html", "./manifest-station.json", "./icon-station-192.png", "./icon-station-512.png"])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => { e.waitUntil(clients.claim()); });
self.addEventListener("fetch", e => {
  e.respondWith(
    fetch(e.request).then(r => {
      const cp = r.clone();
      caches.open(C).then(c => c.put(e.request, cp));
      return r;
    }).catch(() => caches.match(e.request))
  );
});
