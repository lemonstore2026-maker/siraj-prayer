const CACHE='siraj-prayer-v8';
const RUNTIME='siraj-prayer-runtime';
const ASSETS=['.','index.html','style.css','app.js','prayer.js','adhkar.js','hijri.js','mushaf.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys()
  .then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==RUNTIME).map(k=>caches.delete(k))))
  .then(()=>self.clients.claim()))});
const isMushaf = u =>
  u.hostname==='android.quran.com' ||
  (u.hostname==='cdn.jsdelivr.net' && u.pathname.includes('mushaf-madani')) ||
  u.hostname==='api.alquran.cloud';
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(isMushaf(u)){ // cache-first: mushaf pages + meta, offline after first load
    e.respondWith(caches.open(RUNTIME).then(async cache=>{
      const hit=await cache.match(e.request);
      if(hit) return hit;
      const r=await fetch(e.request);
      if(r.ok||r.type==='opaque') cache.put(e.request,r.clone());
      return r;
    }));
    return;
  }
  if(u.origin!==location.origin) return; // geocoding etc: network only
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(cache=>cache.put(e.request,c));return r})
    .catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));
});
