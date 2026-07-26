// BATO SAM DIGITAL HUB - Service Worker
// STRICT LIVE SERVER CONNECTIVITY MODE (No Stale Offline Data Caching)

const SW_VERSION = "bato-live-v2";

self.addEventListener("install", (event) => {
  // Activate SW immediately without waiting
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  // Purge all legacy caches to guarantee zero stale cache state
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          console.log("[Service Worker] Clearing deprecated cache:", cacheName);
          return caches.delete(cacheName);
        })
      );
    })
  );
  self.clients.claim();
});

// Network-Only Fetch Strategy
self.addEventListener("fetch", (event) => {
  // Only process standard GET requests
  if (event.request.method !== "GET" || !event.request.url.startsWith(self.location.origin)) {
    return;
  }

  event.respondWith(
    fetch(event.request).catch((err) => {
      console.warn("[Service Worker] Live Network Request Failed:", event.request.url, err);
      // Return a 503 Service Unavailable response with custom header so the client app knows network is offline
      return new Response(
        JSON.stringify({
          error: "NO_NETWORK_CONNECTION",
          message: "Live server connection required. Please check your internet connectivity.",
        }),
        {
          status: 503,
          statusText: "Service Unavailable",
          headers: {
            "Content-Type": "application/json",
            "X-Bato-Network-Status": "offline",
          },
        }
      );
    })
  );
});
