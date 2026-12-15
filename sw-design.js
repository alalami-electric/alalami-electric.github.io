/* retired: this worker belonged to the first install attempt.
   It now unregisters itself and clears only its own cache. */
const OLD='alalami-room-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>{e.waitUntil(
  caches.delete(OLD)
    .then(()=>self.registration.unregister())
    .then(()=>self.clients.claim()))});
