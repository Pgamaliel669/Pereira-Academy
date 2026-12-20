
/* =========================================
   PEREIRA ACADEMY
   SERVICE WORKER
   Version 1.0.0
========================================= */

const CACHE_NAME = "pereira-academy-v2";

const APP_FILES = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.json"
];

/* INSTALACIÓN */

self.addEventListener("install", event => {

  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return cache.addAll(APP_FILES);
      })
      .then(() => self.skipWaiting())
  );

});

/* ACTIVACIÓN */

self.addEventListener("activate", event => {

  event.waitUntil(
    caches.keys()
      .then(cacheNames => {

        return Promise.all(
          cacheNames.map(cacheName => {

            if (cacheName !== CACHE_NAME) {
              return caches.delete(cacheName);
            }

          })
        );

      })
      .then(() => self.clients.claim())
  );

});

/* SOLICITUDES */

self.addEventListener("fetch", event => {

  const request = event.request;

  // Solo solicitudes GET
  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);

  // No interceptar recursos externos
  if (url.origin !== self.location.origin) {
    return;
  }

  // Navegación: primero Internet, después caché
  if (request.mode === "navigate") {

    event.respondWith(

      fetch(request)
        .then(response => {

          if (response.ok) {
            const copy = response.clone();

            caches.open(CACHE_NAME)
              .then(cache => cache.put("./index.html", copy));
          }

          return response;

        })
        .catch(async () => {

          return await caches.match("./index.html")
            || await caches.match("./");

        })

    );

    return;
  }

  // Archivos estáticos: primero caché
  event.respondWith(

    caches.match(request)
      .then(cachedResponse => {

        if (cachedResponse) {
          return cachedResponse;
        }

        return fetch(request).then(response => {

          if (response.ok) {

            const copy = response.clone();

            caches.open(CACHE_NAME)
              .then(cache => cache.put(request, copy));

          }

          return response;

        });

      })

  );

});

