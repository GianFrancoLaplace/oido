// Oído: funciona sin internet una vez abierta. La página se pide primero a la red (para recibir
// actualizaciones); los sonidos de instrumentos se guardan la primera vez y después salen del celular.
const V='oido-v1', SAMPLES='oido-samples-v1';
const CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys()
  .then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==SAMPLES).map(k=>caches.delete(k))))
  .then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request,u=new URL(req.url);
  if(req.method!=='GET'||u.origin!==location.origin)return;
  if(u.pathname.includes('/samples/')){
    e.respondWith(caches.open(SAMPLES).then(async c=>{
      const hit=await c.match(req);if(hit)return hit;
      const r=await fetch(req);if(r.ok)c.put(req,r.clone());return r;}));
    return;
  }
  e.respondWith(fetch(req).then(r=>{
    if(r.ok){const cl=r.clone();caches.open(V).then(c=>c.put(req,cl));}
    return r;
  }).catch(()=>caches.match(req).then(h=>h||caches.match('index.html'))));
});
