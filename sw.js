// Service worker: la app funciona sin internet y se actualiza sola.
// Estrategia "red primero": con conexión siempre carga la versión más reciente publicada;
// sin conexión usa la última copia guardada. Sube VERSION al publicar cambios grandes.
const VERSION='serena-v9';
const CORE=['./','index.html','salud.js','video.js','vision.js','comida.js','vacunas.js','nube.js','firebase-config.js','instalar.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 // Archivos propios: siempre se revisa con el servidor (GitHub Pages pide guardarlos 10 min)
 const own=new URL(r.url).origin===location.origin;
 const req=!own?r:r.mode==='navigate'?new Request(r.url,{cache:'no-cache',credentials:'same-origin'}):new Request(r,{cache:'no-cache'});
 e.respondWith(fetch(req).then(res=>{if(res.ok&&(res.type==='basic'||res.type==='cors')){const cp=res.clone();caches.open(VERSION).then(c=>c.put(r,cp))}return res})
  .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):Response.error()))));
});
