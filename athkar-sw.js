/* أذكار وقرآن — service worker (بيخدم /athkar.html وبس) */
var CACHE = "athkar-v4";
var ASSETS = ["./athkar.html", "./athkar.webmanifest"];
var MINE = ["/athkar.html", "/athkar.webmanifest"];
/* أصوات الأذان: تتخزن أول مرة تتشغّل، وبعد كده تشتغل من غير نت */
var AUDIO = ["/athkar-adhan-madinah.mp3", "/athkar-adhan-makkah.mp3", "/athkar-adhan-aaqib.mp3"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  /* نمسح كاشات تطبيق الأذكار القديمة بس، ومش بنلمس أي كاش تاني على نفس الدومين */
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) {
      return k.indexOf("athkar-") === 0 && k !== CACHE;
    }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var u = new URL(req.url);
  if (u.origin !== self.location.origin) return;

  /* الأذان: الكاش الأول — الصوت مش بيتغير */
  if (AUDIO.indexOf(u.pathname) > -1) {
    e.respondWith(caches.open(CACHE).then(function (c) {
      return c.match(req).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res && (res.status === 200 || res.status === 206)) c.put(req, res.clone());
          return res;
        });
      });
    }));
    return;
  }

  if (MINE.indexOf(u.pathname) === -1) return;
  if (u.pathname === "/athkar.html") {
    /* الصفحة: الشبكة الأول عشان أي تعديل يوصل فورًا، والكاش لو مفيش نت */
    e.respondWith(fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () { return caches.match(req, { ignoreSearch: true }).then(function (hit) { return hit || caches.match("./athkar.html"); }); }));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) {
    if (hit) return hit;
    return fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () { return caches.match("./athkar.html"); });
  }));
});
