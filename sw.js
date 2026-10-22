
const CACHE_NAME = "ecoradar-v3-logo";

const SHELL = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./manifest.json",
  "./icons/ecoradar-192.png",
  "./icons/ecoradar-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon.png"
];

// Instalar y guardar los archivos necesarios.
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

// Eliminar las versiones anteriores de la caché.
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key => key.startsWith("ecoradar-") && key !== CACHE_NAME)
            .map(key => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Usar la versión actualizada cuando haya conexión.
self.addEventListener("fetch", event => {
  const req = event.request;

  if (
    req.method !== "GET" ||
    new URL(req.url).origin !== self.location.origin
  ) {
    return;
  }

  event.respondWith(
    fetch(req)
      .then(response => {
        if (response.ok) {
          const copy = response.clone();

          event.waitUntil(
            caches.open(CACHE_NAME)
              .then(cache => cache.put(req, copy))
          );
        }

        return response;
      })
      .catch(async () => {
        const cached = await caches.match(req);
        if (cached) return cached;

        if (req.mode === "navigate") {
          const fallback = await caches.match("./index.html");
          if (fallback) return fallback;
        }

        return Response.error();
      })
  );
});
