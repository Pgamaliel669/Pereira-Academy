
/* =========================================
   PEREIRA ACADEMY
   SERVICE WORKER
   Version 3.0
========================================= */

const CACHE_NAME = "pereira-academy-v6";

const APP_FILES = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.json",
  "./data/courses.js",
  "./modules/progress.js",
  "./modules/course-engine.js"
];

self.addEventListener("install", event => {

  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );

});

self.addEventListener("activate", event => {

  event.waitUntil(
    caches.keys()
      .then(names => Promise.all(
        names.map(name => {
          if (name.startsWith("pereira-academy-") &&
              name !== CACHE_NAME) {
            return caches.delete(name);
          }
        })
      ))
      .then(() => self.clients.claim())
  );

});

self.addEventListener("fetch", event => {

  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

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
          return await caches.match(request)
            || await caches.match("./index.html");
        })
    );

    return;
  }

  event.respondWith(
    caches.match(request)
      .then(cached => {
        if (cached) return cached;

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
