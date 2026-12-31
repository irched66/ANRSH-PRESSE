/* ANRSH PRESSE — resilient offline shell and public-content cache.
   Never caches editor/admin endpoints, private messages, or POST requests. */
const CACHE_NAME = "anrsh-presse-v65";
const SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon.svg",
  "./567ba75c-b21f-4100-923f-54468957dd8c.webp",
  "./assets/anrsh-logo.svg",
  "./assets/anrsh-magazine-2027.css?v=20261231-4",
  "./assets/anrsh-intro.js?v=20261231-6",
  "./assets/anrsh-live-clock-2027.js?v=20261231-3"
];
const API_ORIGIN = "https://anrsh-presse-api.irched2521.workers.dev";
const PUBLIC_API = new Set(["/api/articles", "/api/breaking-news", "/api/videos", "/api/ads", "/api/stats"]);

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.allSettled(SHELL.map(async path => {
      const response = await fetch(path, {cache:"reload"});
      if (response && response.ok) await cache.put(path, response);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  // Keep older ANRSH caches as a safety net; do not purge a reader's offline copy.
  event.waitUntil(self.clients.claim());
});

async function networkFirst(request, cacheKey=request) {
  const cache=await caches.open(CACHE_NAME);
  try {
    const response=await fetch(request);
    if(response && response.ok && response.type!=="opaque") {
      cache.put(cacheKey,response.clone()).catch(()=>{});
      return response;
    }
    // If the API/CDN responds with a server error, retain the last good public copy.
    if(response && response.status>=500) {
      const cached=await findCachedAcrossReleases(cache,cacheKey);
      if(cached)return cached;
    }
    return response;
  } catch (_) {
    const cached=await findCachedAcrossReleases(cache,cacheKey);
    if(cached)return cached;
    throw _;
  }
}

async function findCachedAcrossReleases(cache, cacheKey) {
  const current = await cache.match(cacheKey);
  if (current) return current;
  // Earlier releases deliberately remain available as a recovery copy.
  const names = (await caches.keys())
    .filter(name => name.startsWith("anrsh-presse-") && name !== CACHE_NAME)
    .reverse();
  for (const name of names) {
    const previous = await caches.open(name);
    const hit = await previous.match(cacheKey);
    if (hit) {
      cache.put(cacheKey, hit.clone()).catch(() => {});
      return hit;
    }
  }
  return null;
}

async function cacheFirst(request) {
  // Prefer the current network version; fall back to any retained release cache.
  return networkFirst(request);
}

self.addEventListener("fetch", event => {
  const request=event.request;
  if(request.method!=="GET")return;
  const url=new URL(request.url);
  const isMagazine=url.origin===self.location.origin;
  const isPublicApi=url.origin===API_ORIGIN && PUBLIC_API.has(url.pathname);
  if(!isMagazine && !isPublicApi)return;

  if(url.origin===API_ORIGIN && url.pathname.startsWith("/api/")) {
    if(!isPublicApi)return;
    event.respondWith(networkFirst(request));
    return;
  }
  if(isMagazine && url.pathname.startsWith("/api/")) {
    if(!PUBLIC_API.has(url.pathname))return;
    event.respondWith(networkFirst(request));
    return;
  }

  if(request.mode==="navigate") {
    event.respondWith((async()=>{
      try { return await networkFirst(request, "./index.html"); }
      catch (_) { const cache=await caches.open(CACHE_NAME); return (await cache.match("./index.html")) || Response.error(); }
    })());
    return;
  }

  if(url.pathname.includes("/assets/") || url.pathname.endsWith(".css") || url.pathname.endsWith(".js") || url.pathname.endsWith(".svg") || url.pathname.endsWith(".webmanifest")) {
    event.respondWith(cacheFirst(request));
  }
});
