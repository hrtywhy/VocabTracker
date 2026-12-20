/* VocabTracker service worker: offline shell, static assets and visited pages. */
const CACHE = "vt-cache-v3";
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

/* Study reminders. The page mirrors its settings into Cache Storage at /__vt_state. */
async function readState() {
  try {
    const res = await (await caches.open("vt-state")).match("/__vt_state");
    return res ? await res.json() : null;
  } catch {
    return null;
  }
}

function localKey(d) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

async function maybeRemind() {
  const s = await readState();
  if (!s || !s.enabled) return;
  const now = new Date();
  const today = localKey(now);
  if (s.studiedOn === today) return;
  if (Array.isArray(s.days) && !s.days.includes(now.getDay())) return;
  const [h, m] = String(s.time || "14:00").split(":").map(Number);
  if (now.getHours() * 60 + now.getMinutes() < h * 60 + m) return;
  const shown = await self.registration.getNotifications({ tag: "vt-reminder" });
  if (shown.length) return;
  await self.registration.showNotification("Time for today's 35 minutes", {
    body: "Keep your streak: review your words and take today's step.",
    icon: "/pwa/icon-192.png",
    badge: "/pwa/icon-192.png",
    tag: "vt-reminder",
    data: { url: "/dashboard" },
  });
}

self.addEventListener("periodicsync", (event) => {
  if (event.tag === "vt-reminder") event.waitUntil(maybeRemind());
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/dashboard";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      const open = list.find((c) => new URL(c.url).origin === self.location.origin);
      if (open) {
        open.navigate(url);
        return open.focus();
      }
      return self.clients.openWindow(url);
    })
  );
});
