/* Global Manager V71 offline shell. Scope is /HOP-TAC/v51.html only. */
const CACHE='global-manager-shell-v73-attendance-r4',ROOT=new URL('./',self.location.href),APP=new URL('v51.html',ROOT),BUILD=new URL('v51.html?build=global-notice-70&verify=attendance-r4',ROOT);
const ASSETS=['global-blue-manifest.webmanifest','global-blue-icon-32.png','global-blue-icon-180.png','global-blue-icon-192.png','global-blue-icon-512.png','global-blue-icon-maskable.png'].map(p=>new URL(p,ROOT).href);
async function storeApp(cache,res){if(!res.ok||!res.headers.get('content-type')?.includes('text/html'))throw Error('Invalid app shell');let body=await res.clone().text();if(!body.includes('<title>Global Manager · V73 · Đồng bộ dữ liệu</title>')||!body.includes('gm77Period=30000'))throw Error('App shell not ready');await cache.put(APP.href,res.clone());return res}
self.addEventListener('install',e=>e.waitUntil((async()=>{let c=await caches.open(CACHE);await storeApp(c,await fetch(BUILD.href,{cache:'reload'}));await Promise.allSettled(ASSETS.map(url=>c.add(new Request(url,{cache:'reload'}))));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim()})()));
self.addEventListener('fetch',event=>{
 let request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==ROOT.origin)return;
 if(request.mode==='navigate'&&url.pathname===APP.pathname){
  event.respondWith((async()=>{let cache=await caches.open(CACHE),old=await cache.match(APP.href),ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),15000);try{return await storeApp(cache,await fetch(request,{signal:ctrl.signal,cache:'no-store'}))}catch(e){if(old)return old;return new Response('Chưa lưu ứng dụng offline. Hãy kết nối Wi-Fi và mở Global Manager một lần.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}finally{clearTimeout(timer)}})());return
 }
 if(ASSETS.includes(url.href))event.respondWith((async()=>{let cache=await caches.open(CACHE),saved=await cache.match(request);if(saved&&!url.pathname.endsWith('.webmanifest'))return saved;let res=await fetch(request);if(res.ok)await cache.put(request,res.clone());return res})());
});