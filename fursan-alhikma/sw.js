'use strict';
const PREFIX='fursan-alhikma-offline-';
const VERSION=PREFIX+'v4';
const scope=new URL('./',self.location.href);
const page=new URL('index.html',scope).href;
const offlineAssets=['manifest.webmanifest','manifest-v2.webmanifest','icon-192.png','icon-512.png'].map(p=>new URL(p,scope).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(VERSION);
 const response=await fetch(page,{cache:'reload'});
 if(!response.ok||!(await response.clone().text()).includes('name="fursan-release" content="4"'))throw new Error('App not ready');
 await cache.addAll(offlineAssets.map(x=>new Request(x,{cache:'reload'})));
 await cache.put(page,response);
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==VERSION).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{
 if(event.data!=='fursan-check-offline'||!event.ports[0])return;
 event.waitUntil((async()=>{const c=await caches.open(VERSION);event.ports[0].postMessage({ready:!!(await c.match(page))});})());
});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==scope.origin)return;
 if(offlineAssets.includes(url.href)){
  event.respondWith((async()=>{const c=await caches.open(VERSION);return await c.match(request)||fetch(request);})());
  return;
 }
 if(request.mode!=='navigate'||!(url.pathname===scope.pathname||url.pathname===new URL(page).pathname))return;
 event.respondWith((async()=>{
  const c=await caches.open(VERSION);
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),2200);
  try{
   const res=await fetch(request,{signal:controller.signal});
   if(res.ok&&new URL(res.url).origin===scope.origin&&(res.headers.get('content-type')||'').includes('text/html')&&(await res.clone().text()).includes('name="fursan-release" content="4"')){
    try{await c.put(page,res.clone());}catch(e){}
    return res;
   }
  }catch(e){}finally{clearTimeout(timeout);}
  return await c.match(page)||new Response('افتح فرسان الحكمة مرة بالإنترنت أولًا.',{status:503,headers:{'content-type':'text/plain; charset=utf-8'}});
 })());
});
