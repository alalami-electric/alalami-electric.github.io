/* سراج — service worker للإشعارات فقط (مش بيتدخل في تحميل الصفحة) */
self.addEventListener('install', function(e){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener('notificationclick', function(e){
  e.notification.close();
  var scope = self.registration.scope;
  e.waitUntil(self.clients.matchAll({type:'window', includeUncontrolled:true}).then(function(list){
    for(var i=0;i<list.length;i++){
      if(list[i].url.indexOf(scope)===0){ return list[i].focus(); }
    }
    return self.clients.openWindow(scope);
  }));
});
