const CACHE_NAME = "anrsh-presse-v25";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./assets/anrsh-logo.svg",
  "./assets/anrsh-background.svg",
  "./assets/issue-01-cover.svg",
  "./assets/president-portrait.svg",
  "./assets/anrsh-modern.css?v=20261205",
  "./assets/anrsh-premium.css?v=20261205",
  "./assets/anrsh-2027.css?v=20261206-4",
  "./assets/anrsh-discovery-2027.css?v=20261205-3",
  "./assets/anrsh-reader-2027.css?v=20261205-1",
  "./assets/anrsh-showcase-2027.css?v=20261205",
  "./assets/anrsh-saved-shelf-2027.css?v=20261205",
  "./assets/anrsh-archive-2027.css?v=20261205-3",
  "./assets/anrsh-occasions.css?v=20261206-2",
  "./assets/anrsh-luxury-editorial.css?v=20261206-5",
  "./assets/anrsh-listen-article.js?v=20261206-2",
  "./assets/anrsh-smart-discovery-2027.js?v=20261206-1",
  "./assets/anrsh-archive-finder-2027.js?v=20261206-1",
  "./assets/anrsh-companion-2027.js?v=20261206-1",
  "./assets/anrsh-occasions.js?v=20261206-2"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith("anrsh-presse-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", copy)));
          }
          return response;
        })
        .catch(async () => (await caches.match("./index.html")) || Response.error())
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const refresh = fetch(request).then((response) => {
        if (response && response.ok && response.type === "basic") {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      });
      return cached || refresh.catch(() => Response.error());
    })
  );
});
