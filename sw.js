// Guarda el juego para jugar sin internet. Solo borra lo suyo: hay otros juegos en la misma web.
const C = 'caron-8a4db3d5b8', LISTA = ["./", "contenido.bin?v=8a4db3d5b8", "manifest.json", "icono-192.png", "icono-512.png", "portada.jpg", "fuentes/f0.woff2", "fuentes/f1.woff2", "fuentes/f2.woff2", "fuentes/f3.woff2", "fuentes/f4.woff2", "fuentes/f5.woff2", "fuentes/f6.woff2", "fuentes/fuentes.css"];
const repon = async () => { const c = await caches.open(C); await Promise.allSettled(LISTA.map(async u => { if (!await c.match(u)) { const r = await fetch(u, { cache: 'no-store' }); if (r.ok) await c.put(u, r); } })); };
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(LISTA.map(u => new Request(u, { cache: 'no-store' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('caron-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('message', e => { if (e.data === 'repon') e.waitUntil(repon()); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.mode === 'navigate') { // la página, de la red; si tarda o no hay, la guardada
    e.respondWith((async () => {
      const g = await (await caches.open(C)).match('./'), red = fetch(e.request, { cache: 'no-store' });
      if (!g) return red;
      return Promise.race([red.then(r => r.ok ? r : g).catch(() => g), new Promise(r => setTimeout(() => r(g), 3000))]);
    })()); return;
  }
  e.respondWith((async () => { const c = await caches.open(C), g = await c.match(e.request); if (g) return g; const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; })());
});
