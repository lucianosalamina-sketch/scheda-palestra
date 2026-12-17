const CACHE_NAME = 'scheda-palestra-v3';
const ASSETS = [
  'index.html',
  'casa.html',
  'manifest.json',
  'icon.png',
  'scheda_allenamento.pdf',
  'giorno1.pdf',
  'giorno2.pdf',
  'giorno3.pdf',
  'giorno4.pdf',
  'images/g1_parte1.jpg',
  'images/g1_parte2.jpg',
  'images/g2_parte1.jpg',
  'images/g2_parte2.jpg',
  'images/g3_parte1.jpg',
  'images/g3_parte2.jpg',
  'images/g4_parte1.jpg'
];

// Installazione Service Worker e cache dei file
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// Attivazione e pulizia della vecchia cache
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Strategia di recupero: Cache prima, poi Rete (con salvataggio automatico di stili/font)
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).then((networkResponse) => {
        if (networkResponse && (networkResponse.ok || networkResponse.type === 'opaque')) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      }).catch(() => {
        // Se si è offline e il file non è in cache, evita la schermata di errore bloccante
        return new Response('Offline: Risorsa non disponibile', {
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      });
    })
  );
});
