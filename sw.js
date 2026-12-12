/* Zenit service worker: newest version when online, saved copy when offline.
   Only this folder's own files are cached. Calendar, chat and sign-in requests go straight to the network. */
const CACHE='pol-v1';
const FILES=['./','manifest.webmanifest','favicon.ico','favicon.svg','apple-touch-icon.png','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('pol-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith('/pol/'))return;
  const key=r.mode==='navigate'?'./':r;
  e.respondWith(fetch(r).then(res=>{
    if(res.ok&&!u.search){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(key,copy)))}
    return res;
  }).catch(()=>caches.open(CACHE).then(c=>c.match(key,{ignoreSearch:true})).then(m=>m||Response.error())));
});
