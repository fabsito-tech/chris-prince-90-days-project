'use strict';
const CACHE='cp90-static-v3';
const ASSETS=['./','./index.html','./styles.css','./app.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{const req=event.request;if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;event.respondWith(caches.match(req).then(cached=>cached||fetch(req).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(req,copy))}return response}).catch(()=>{if(req.mode==='navigate')return caches.match('./index.html');return new Response('',{status:504,statusText:'Offline'})}))) });
// Optional Web Push receiver. A separate, configured server must send the push.
self.addEventListener('push',event=>{let data={};try{data=event.data?event.data.json():{}}catch(e){data={}}const title=typeof data.title==='string'?data.title.slice(0,80):'CHRIS PRINCE – 90 DAYS';const body=typeof data.body==='string'?data.body.slice(0,240):'Tenés un recordatorio de tu proyecto.';event.waitUntil(self.registration.showNotification(title,{body,icon:'./icon-192.png',badge:'./icon-192.png',tag:'cp90-push'}))});
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{for(const client of list){if('focus'in client)return client.focus()}if(self.clients.openWindow)return self.clients.openWindow('./')}))});
