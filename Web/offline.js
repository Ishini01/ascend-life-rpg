self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(let k of await caches.keys())if(/^aster[0-9]+$/.test(k))await caches.delete(k);await self.clients.claim()})()))
self.addEventListener('push',e=>e.waitUntil(self.registration.showNotification('ASCEND',{body:'Your progress was saved on another device.',icon:'/192.png',tag:'progress'})))
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow('/'))})
