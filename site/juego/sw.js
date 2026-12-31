const CACHE = 'juego-mobstar-v15';
const FILES = ['./','./index.html','./styles.css','./estilos.css','./data.js','./engine.js','./ui-game.js','./ui-biz.js','./v3.js','./ui-v3.js','./v3-eventos.js','./objetivos.js','./misiones-v5.js','./misiones-v5.css','./app.js','./v4-sync.js','./estilos.js','./arena-batallas.js', './arena-academia.js','./arena-batallas.css','./img/logo-mobstar.svg','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./fonts/orbitron.ttf','./fonts/spacegrotesk.ttf'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res; }).catch(() => caches.match('./index.html'))));
});
