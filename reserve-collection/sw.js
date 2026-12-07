const ROOT='/reserve-collection/';
const PREFIX='s26-reserve-';
const META='s26-reserve-meta';
const KEY=ROOT+'offline-current';
let pending;
async function current(){const m=await caches.open(META);const x=await m.match(KEY);return x?await x.text():null;}
async function prepare(){
 const old=await current();
 const name=PREFIX+Date.now();
 try {
 const page=await fetch(ROOT,{cache:'reload'});if(!page.ok)throw Error('page');
 const inspiration=await fetch('/inspiration/',{cache:'reload'});if(!inspiration.ok)throw Error('inspiration');
 const html=await page.clone().text()+' '+await inspiration.clone().text();
 const urls=new Set([ROOT+'offline.js','/inspiration-offline.js',ROOT+'manifest.webmanifest',ROOT+'icon-192.png',ROOT+'icon-512.png','/fonts/jost-latin-300-normal.woff2','/fonts/jost-latin-400-normal.woff2']);
 for(const m of html.matchAll(/(?:src|href)="(\/[^"#]+)"/g)) if(/\.(?:webp|png|jpe?g|svg|css|woff2)(?:\?[^" ]*)?$/i.test(m[1])) urls.add(m[1]);
 const c=await caches.open(name);await c.put(ROOT,page);await c.put("/inspiration/",inspiration);await c.addAll([...urls].map(u=>new Request(u,{cache:'reload'})));
 const meta=await caches.open(META);await meta.put(KEY,new Response(name));
 if(old&&old!==name)await caches.delete(old);return true;
 }catch(e){await caches.delete(name);return false;}
}
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{if(e.data?.type!=='prepare')return;pending ||= prepare().finally(()=>pending=null);e.waitUntil(pending.then(ok=>e.ports[0].postMessage({ok})));});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith((async()=>{const name=await current();const c=name?await caches.open(name):null;const u=new URL(e.request.url);const key=e.request.mode==='navigate'&&[ROOT,ROOT+'index.html'].includes(u.pathname)?ROOT:e.request;try{return await fetch(e.request);}catch(err){const hit=c&&await c.match(key);if(hit)return hit;return new Response('This page requires an internet connection.',{status:503,headers:{'Content-Type':'text/plain'}});}})());
});
