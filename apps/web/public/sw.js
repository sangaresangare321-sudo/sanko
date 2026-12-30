const CACHE_POLICY = "network-only";

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // SANNESS deliberately does not cache authenticated pages or user data.
  // Network-only requests avoid stale sessions and stale application versions.
  event.respondWith(fetch(event.request));
});

void CACHE_POLICY;
