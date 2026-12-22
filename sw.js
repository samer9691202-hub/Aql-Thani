const CACHE="aql-thani-shell-v39-p2-1",FONTS="aql-thani-fonts-v1";
const ASSETS=["./","./index.html","./styles.css","./design.css","./document-extract.js","./knowledge-engine.js","./semantic-index.js","./graph-engine.js","./ai-client.js","./app.js","./ask.js","./smart.js","./capture.js","./manifest.webmanifest","./icon.svg","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>Promise.all(ASSETS.map(u=>c.add(new Request(u,{cache:"reload"})))))));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE&&n!==FONTS).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("message",e=>{if(e.data==="SKIP_WAITING")self.skipWaiting()});
const swr=(req,name)=>caches.open(name).then(c=>c.match(req).then(hit=>{const net=fetch(req).then(r=>{if(r&&(r.ok||r.type==="opaque"))c.put(req,r.clone());return r}).catch(()=>hit);return hit||net}));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);if(r.method!=="GET")return;
if(u.hostname==="fonts.googleapis.com"||u.hostname==="fonts.gstatic.com"){e.respondWith(swr(r,FONTS));return}
if(u.origin!==location.origin||u.pathname.startsWith("/api/"))return;
e.respondWith(swr(r,CACHE).then(res=>res||caches.match("./index.html")))});
