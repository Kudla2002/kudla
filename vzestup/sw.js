/* Vzestup · offline režim: nejdřív síť, při výpadku cache */
const C='vzestup-2026-12-29c',A=['./','index.html','css/app.css','js/core.js','js/rig.js','js/food.js','js/ui.js','js/views.js','js/main.js','data/letak.json','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png','icons/icon.svg','fonts/display-latin.woff2','fonts/display-latin-ext.woff2','fonts/text-latin.woff2','fonts/text-latin-ext.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('vzestup-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;const own=u.origin===location.origin&&u.pathname.includes('/vzestup/');if(!own)return;
 const put=x=>{if(x&&x.ok){const c=x.clone();caches.open(C).then(z=>z.put(r,c))}return x};
 e.respondWith(Promise.race([fetch(r).then(put),new Promise((_,no)=>setTimeout(no,4000))]).catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||(r.mode==='navigate'?caches.match('index.html'):fetch(r)))))});
