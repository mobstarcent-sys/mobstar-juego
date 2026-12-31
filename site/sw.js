/* Service worker del panel: guarda SOLO la interfaz estática para abrir rápido / instalar como app.
   Nunca guarda datos: no intercepta otros orígenes (Supabase), ni POST/PATCH/DELETE, ni config.js. */
'use strict';
const CACHE = 'mobstar-shell-f1306734da';
const SHELL = ["./", "index.html", "app.js?v=f1306734da", "style.css?v=f1306734da", "vendor/supabase.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;            /* Supabase y cualquier API: directo a la red, sin caché */
  const ruta = url.pathname.replace(/^.*\//, '') || 'index.html';
  const esShell = req.mode === 'navigate' || SHELL.some(s => { const u = new URL(s, self.location); return u.pathname === url.pathname && (u.search === url.search || !u.search); });
  if (!esShell || ruta === 'config.js' || ruta === 'sw.js') return;
  /* red primero (siempre la versión más nueva); sin red, la copia guardada de la interfaz */
  e.respondWith(fetch(req).then(r => { if (r.ok && r.type === 'basic') { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req.mode === 'navigate' ? 'index.html' : req, cp)); } return r; })
    .catch(() => caches.match(req.mode === 'navigate' ? 'index.html' : req).then(r => r || caches.match('index.html'))));
});
