const CACHE="aql-thani-shell-v30.4-1";
const ASSETS=["./","./index.html","./styles.css","./design.css","./document-extract.js","./knowledge-engine.js","./semantic-index.js","./graph-engine.js","./ai-client.js","./app.js","./ask.js","./smart.js","./capture.js","./manifest.webmanifest","./icon.svg","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS))));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).catch(()=>caches.match("./index.html"))))});
