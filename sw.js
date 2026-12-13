// Nido: permite abrir la app sin internet. Guarda una copia de los archivos de la app.
const VERSION = 'nido-v11';
const ARCHIVOS = ['./', './index.html', './manifest.webmanifest', './icono-192.png', './icono-512.png', './icono-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // el clima viene de otro sitio: no se guarda
  // Busca la versión nueva, pero si internet tarda más de 3 segundos o no hay conexión, abre la copia guardada.
  const red = fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copia)); }
    return r;
  });
  const guardada = () => caches.match(e.request).then(r => r || caches.match('./index.html'));
  const espera = new Promise(ok => setTimeout(ok, 3000)).then(guardada);
  e.respondWith(
    Promise.race([red.catch(guardada), espera]).then(r => r || red)
  );
  e.waitUntil(red.catch(() => {}));
});
