/* ضبط الطبق — service worker (بيخدم /sat.html بس) */
var CACHE = "sat-v6";
var ASSETS = ["./sat.html", "./sat.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png"];
var MINE = ["/sat.html", "/sat.webmanifest", "/icon-192.png", "/icon-512.png", "/icon-maskable-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  /* نمسح كاشات تطبيق الطبق القديمة بس (اللي اسمها بيبدأ بـsat-)،
     ومش بنلمس أي كاش تاني على نفس الدومين (تطبيق التصميم وغيره) */
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) {
      return k.indexOf("sat-") === 0 && k !== CACHE;
    }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var u = new URL(req.url);
  if (u.origin !== self.location.origin) return;
  if (MINE.indexOf(u.pathname) === -1) return;
  if (u.pathname === "/sat.html") {
    /* الصفحة نفسها: الشبكة الأول عشان أي تعديل يوصل فورًا، والكاش لو مفيش نت */
    e.respondWith(fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () { return caches.match(req, { ignoreSearch: true }).then(function (hit) { return hit || caches.match("./sat.html"); }); }));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) {
    if (hit) return hit;
    return fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () { return caches.match("./sat.html"); });
  }));
});
