/* Role-specific registration and cache. The page shell is served from the device at once and
   refreshed in the background, so the first screen paints without waiting for the network.
   The shared Orvix device cache is injected into the page. */
const ROLE='storekeeper',V='v133',CACHE='mk-role-'+ROLE+'-'+V;
const HOME=new URL('./',self.location.href).href;
const OFFJS='/orvix-cache.js';
const TAG='<script src="/orvix-cache.js" defer></script>';
function inject(res){
  try{
    const ct=res.headers.get('content-type')||'';
    if(ct.indexOf('text/html')<0)return Promise.resolve(res);
    return res.text().then(function(t){
      if(t.indexOf('orvix-cache.js')<0){var m=/<head[^>]*>/i.exec(t);if(m){var k=m.index+m[0].length;t=t.slice(0,k)+TAG+t.slice(k);}else{t=TAG+t;}}
      return new Response(t,{status:res.status,statusText:res.statusText,headers:{'Content-Type':'text/html; charset=utf-8'}});
    });
  }catch(e){return Promise.resolve(res)}
}
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll([HOME,HOME+'manifest.json',OFFJS])).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('mk-role-'+ROLE+'-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin!==self.location.origin)return;
  if(u.pathname===OFFJS){
    e.respondWith(caches.match(OFFJS).then(r=>r||fetch(e.request).then(n=>{if(n.ok)caches.open(CACHE).then(c=>c.put(OFFJS,n.clone())).catch(()=>{});return n})).catch(()=>new Response('',{status:404})));
    return;
  }
  if(e.request.mode==='navigate'&&u.href.startsWith(HOME)){
    e.respondWith(caches.match(HOME).then(function(m){
      const net=fetch(new Request(e.request,{cache:'no-cache'})).then(r=>{
        if(!r.ok)return r;
        return inject(r).then(fin=>{caches.open(CACHE).then(c=>c.put(HOME,fin.clone())).catch(()=>{});return fin});
      }).catch(()=>null);
      if(m)return m;
      return net.then(r=>r||new Response('Offline',{status:503}));
    }));
  }
});
