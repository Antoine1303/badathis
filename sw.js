// Bad'Athis – service worker : fonctionne hors ligne, se met à jour tout seul quand il y a du réseau.
const V='badathis-v1';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-512-maskable.png','jspdf.umd.min.js'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  // Réseau d'abord (version la plus récente), cache en secours (hors ligne)
  e.respondWith(
    fetch(r).then(res=>{
      if(res&&res.ok){const copy=res.clone();caches.open(V).then(c=>c.put(r,copy));}
      return res;
    }).catch(()=>caches.match(r).then(m=>m||caches.match('index.html')))
  );
});
