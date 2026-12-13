/* VocabTracker service worker: offline shell, static assets and visited pages. */
const CACHE = "vt-cache-v2";
const PRECACHE = [
  "/offline",
  "/pwa/icon-192.png",
  "/pwa/icon-512.png",
  "/logo-transparent.png",
  "/dashboard",
  "/dashboard/practice",
  "/dashboard/practice/reading",
  "/dashboard/practice/listening",
  "/dashboard/practice/grammar",
  "/dashboard/practice/writing",
  "/dashboard/practice/speaking",
  "/dashboard/review",
  "/dashboard/learn",
  "/dashboard/mock-test",
  "/dashboard/mistakes",
  "/dashboard/settings/study-plan",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        Promise.all(
          PRECACHE.map((url) =>
            cache.add(url).catch(() => {
              // A missing page should not block installing the worker.
            })
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  const isStatic =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/pwa/") ||
    url.pathname.startsWith("/images/") ||
    url.pathname === "/logo-transparent.png" ||
    url.pathname === "/icon.png";

  if (isStatic) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        });
      })
    );
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => (await caches.match(request)) || caches.match("/offline"))
    );
  }
});
