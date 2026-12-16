// geen cache: altijd de nieuwste versie van het net (nodig om de app te kunnen installeren)
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',()=>{});
