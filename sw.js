var CACHE='planner-v6';
var FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES.map(function(f){return new Request(f,{cache:'reload'});}));}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n!==CACHE;}).map(function(n){return caches.delete(n);}));}).then(function(){return self.clients.claim();}));});
// Network first (so updates appear straight away when online); falls back to the saved copy offline or on a slow connection.
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  e.respondWith(new Promise(function(resolve){
    var done=false;
    function fromCache(){return caches.match(e.request,{ignoreSearch:true});}
    var timer=setTimeout(function(){fromCache().then(function(h){if(h&&!done){done=true;resolve(h);}});},3000);
    fetch(e.request,{cache:'no-cache'}).then(function(r){
      clearTimeout(timer);
      if(r&&r.ok&&new URL(e.request.url).origin===location.origin){var c=r.clone();caches.open(CACHE).then(function(ca){ca.put(e.request,c);});}
      if(!done){done=true;resolve(r);}
    }).catch(function(){
      clearTimeout(timer);
      fromCache().then(function(h){if(!done){done=true;resolve(h||Response.error());}});
    });
  }));
});
