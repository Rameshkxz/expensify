// Offline fallback only: pages always come from the network; when it's
// unreachable, show /offline.html instead of the browser's error page.
// ponytail: no page/data caching or offline writes; see docs/SystemDesign.md
// "Installable PWA with offline entry" for that.
const CACHE = "offline-v1"
const OFFLINE_URL = "/offline.html"

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE).then((cache) => cache.add(OFFLINE_URL))
    )
    self.skipWaiting()
})

self.addEventListener("activate", (event) => {
    // drop caches from older versions of this file
    event.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(
                    keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))
                )
            )
            .then(() => self.clients.claim())
    )
})

self.addEventListener("fetch", (event) => {
    if (event.request.mode !== "navigate") return
    event.respondWith(
        fetch(event.request).catch(() => caches.match(OFFLINE_URL))
    )
})
