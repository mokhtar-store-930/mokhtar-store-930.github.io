/* Al-Mokhtar PWA service worker. One file, registered once per app: sw.js?app=customer|admin|rep */
var APP=(new URL(self.location.href).searchParams.get('app')||'customer');
var V='v496';var CACHE='mk-'+APP+'-'+V+'-r492';
var PAGE={customer:'./index.html',admin:'./admin.html',rep:'./rep.html'}[APP]||'./index.html';
var SHELL=[PAGE,'./manifest-'+APP+'.json','./icons/'+({customer:'cust',admin:'admin',rep:'rep'}[APP])+'-192.png'];
if(APP==='admin')SHELL=SHELL.concat(['./zxing.min.js','./qrcode.min.js']);
SHELL.push('./orvix-cache.js');

/* shared Orvix device cache: inject into the page this worker serves */
var OVTAG='<script src="/orvix-cache.js" defer></script>';
function OVINJ(res){
  try{
    var ct=res.headers.get('content-type')||'';
    if(ct.indexOf('text/html')<0)return Promise.resolve(res);
    return res.text().then(function(t){
      if(t.indexOf('orvix-cache.js')<0){var m=/<head[^>]*>/i.exec(t);if(m){var k=m.index+m[0].length;t=t.slice(0,k)+OVTAG+t.slice(k);}else{t=OVTAG+t;}}
      return new Response(t,{status:res.status,statusText:res.statusText,headers:{'Content-Type':'text/html; charset=utf-8'}});
    });
  }catch(e){return Promise.resolve(res)}
}

self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(caches.open(CACHE).then(function(c){return Promise.all(SHELL.map(function(u){return c.add(new Request(u,{cache:'reload'})).catch(function(){})}))}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf('mk-'+APP+'-')===0&&k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('message',function(e){if(e.data==='skip')self.skipWaiting()});
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('fetch',function(e){var r=e.request;
 if(r.method!=='GET')return;
 var u=new URL(r.url);
 if(u.origin!==self.location.origin)return;            /* never touch Supabase or any other origin */
 if(/\/(rest|auth|storage|functions|realtime)\//.test(u.pathname))return;
 if(r.mode==='navigate'){
  var home=new URL('./',self.location.href),pg=new URL(PAGE,home).pathname;if(APP==='customer'&&u.pathname!==pg&&u.pathname!==home.pathname)return;if(APP!=='customer'&&u.pathname!==pg)return;  /* customer scope is the folder: ignore admin.html and rep.html */
                                /* pages: network first so updates arrive, cache only as offline fallback */
  e.respondWith(caches.match(PAGE).then(function(m){var net=fetch(new Request(r.url,{cache:'reload'})).then(function(res){if(res&&res.ok&&res.type==='basic'){return OVINJ(res).then(function(fin){caches.open(CACHE).then(function(c){c.put(PAGE,fin.clone())});return fin})}return res}).catch(function(){return null});if(m)return m;return net.then(function(x){return x||new Response('<meta charset=utf-8><body dir=rtl style="font-family:sans-serif;text-align:center;padding:40px"><h2>مفيش اتصال بالإنترنت</h2><p>افتح التطبيق تاني لما النت يرجع.</p>',{headers:{'Content-Type':'text/html; charset=utf-8'},status:503})})}));return}
 if(/\/icons\/|manifest-|brand\.js|logo(_sm)?\.png|zxing\.min\.js|qrcode\.min\.js|leaflet\.(js|css)/.test(u.pathname)){            /* static assets: cache first, refresh in background */
  e.respondWith(caches.match(r).then(function(m){var f=fetch(r).then(function(res){if(res&&res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp)})}return res}).catch(function(){return m});return m||f}))}
});
/* v461: إشعارات Web Push — أيقونة 192 نظيفة برابط مطلق */
var OVBASE='https://mokhtar-store-930.github.io/';
self.addEventListener('push',function(e){
  var d={};
  try{d=(e.data&&e.data.json)?e.data.json():{}}catch(x){try{d={body:e.data?e.data.text():''}}catch(y){d={}}}
  var title=d.title||'اورفكس';
  var opts={body:d.body||'',
    icon:OVBASE+'icons/push-192.png',
    badge:OVBASE+'icons/badge-96.png',
    dir:'rtl',lang:'ar',silent:false,vibrate:[150,70,150],
    data:{url:d.url||(OVBASE+'index.html')}};
  if(d.tag)opts.tag=d.tag;
  if(d.image)opts.image=d.image;
  e.waitUntil(self.registration.showNotification(title,opts));
});
self.addEventListener('notificationclick',function(e){
  try{e.notification.close()}catch(x){}
  var u=(e.notification&&e.notification.data&&e.notification.data.url)||(OVBASE+'index.html');
  var abs;try{abs=new URL(u,self.location.href).href}catch(x){abs=u}
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(function(list){
    for(var i=0;i<list.length;i++){
      var c=list[i];
      try{
        if(new URL(c.url).origin===self.location.origin){
          return c.focus().then(function(){try{c.postMessage({ovnav:abs})}catch(x){};return null});
        }
      }catch(x){}
    }
    return clients.openWindow(abs);
  }));
});

