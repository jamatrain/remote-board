/**
 * Remote Board - Offline-First App Shell Service Worker
 * -----------------------------------------------------
 * Diseñado específicamente para kioskos y salones SIN Wi-Fi fijo que solo
 * reciben internet brevemente vía Hotspot (Compartir Internet) del celular.
 *
 * Estrategia:
 * - Rutas /api/* -> Nunca se cachean en SW (las maneja localStore / TVBoard con localStorage).
 * - Navegación (/tv, /s/:slug/tv, /) y assets estáticos (/assets/*, fuentes):
 *   NETWORK-FIRST con timeout corto (3.5s).
 *   • Si el Hotspot está encendido: baja siempre la última versión y actualiza caché.
 *   • Si NO hay Wi-Fi al encender la Android TV Box por la mañana: responde al instante
 *     desde CacheStorage para que el TV arranque en pantalla completa sin error de red.
 */

const CACHE_NAME = 'remote-board-shell-v4';

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(['/', '/index.html', '/tv']).catch(() => {});
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((k) => {
          if (k !== CACHE_NAME) return caches.delete(k);
          return Promise.resolve();
        })
      )
    ).then(() => self.clients.claim())
  );
});

function fetchWithTimeout(request, timeoutMs = 3500) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('network-timeout')), timeoutMs);
    fetch(request)
      .then((res) => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Nunca interceptar API, stream SSE ni descargas directas de APKs
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname === '/apk' ||
    url.pathname === '/tv-apk' ||
    url.pathname === '/descargar-tv' ||
    url.pathname === '/app' ||
    url.pathname === '/android' ||
    url.pathname === '/descargar-app' ||
    url.pathname.endsWith('.apk')
  ) {
    return;
  }

  // Navegación SPA (/tv, /s/:slug/tv, /, /superadmin)
  if (request.mode === 'navigate') {
    event.respondWith(
      fetchWithTimeout(request, 3500)
        .then((networkRes) => {
          if (networkRes && networkRes.ok) {
            const copy = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put('/index.html', copy);
              cache.put(request, networkRes.clone());
            });
          }
          return networkRes;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          const exact = await cache.match(request);
          if (exact) return exact;
          const shell = await cache.match('/index.html') || await cache.match('/');
          return shell || Response.error();
        })
    );
    return;
  }

  // Assets estáticos (JS, CSS, SVG, Google Fonts)
  const isSameOriginAsset = url.origin === self.location.origin;
  const isFontAsset = url.hostname.includes('googleapis.com') || url.hostname.includes('gstatic.com');

  if (isSameOriginAsset || isFontAsset) {
    event.respondWith(
      fetchWithTimeout(request, 4000)
        .then((networkRes) => {
          if (networkRes && (networkRes.ok || networkRes.type === 'opaque')) {
            const copy = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return networkRes;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          return cached || Response.error();
        })
    );
  }
});
