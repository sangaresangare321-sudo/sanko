const CACHE = "sanness-v4";
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(["./index.html", "./style.css", "./app.js"])));
  self.skipWaiting();
});
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("sanko-v") && key !== CACHE).map(key => caches.delete(key)))).then(() => clients.claim())));
self.addEventListener("fetch", e => {
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
