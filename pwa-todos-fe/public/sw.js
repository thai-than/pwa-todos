const CACHE_NAME = "todo-pwa-v1";
const RUNTIME_CACHE = "todo-pwa-runtime-v1";

// Workbox manifest - this will be injected during build
const PRECACHE_MANIFEST = self.__WB_MANIFEST || [];

// Files cần cache ngay khi install
const PRECACHE_ASSETS = [
  "/",
  "/index.html",
  "/manifest.json",
  "/icon-192.png",
  // Vite build sẽ add hash vào JS/CSS nên cache runtime
];

// Install event - cache core assets
self.addEventListener("install", (event) => {
  console.log("[SW] Installing...");

  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => {
        console.log("[SW] Precaching assets");
        return cache.addAll(PRECACHE_ASSETS);
      })
      .then(() => self.skipWaiting()) // Activate immediately
  );
});

// Activate event - cleanup old caches
self.addEventListener("activate", (event) => {
  console.log("[SW] Activating...");

  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME && cacheName !== RUNTIME_CACHE) {
              console.log("[SW] Deleting old cache:", cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => self.clients.claim()) // Take control immediately
  );
});

// Fetch event - network first, fallback to cache
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== "GET") {
    return;
  }

  // Skip chrome-extension and other protocols
  if (!url.protocol.startsWith("http")) {
    return;
  }

  // API requests: Network First with timeout
  if (url.pathname.startsWith("/api") || url.port === "3001") {
    event.respondWith(networkFirstWithTimeout(request, 3000));
    return;
  }

  // Navigation requests (HTML): Network First, fallback to cache
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Cache successful response
          const responseClone = response.clone();
          caches.open(RUNTIME_CACHE).then((cache) => {
            cache.put(request, responseClone);
          });
          return response;
        })
        .catch(() => {
          // Offline: return cached version or offline page
          return caches
            .match(request)
            .then((cached) => cached || caches.match("/index.html"))
            .then((response) => {
              if (response) {
                console.log("[SW] Serving from cache:", request.url);
                return response;
              }
              // Last resort: return offline page
              return new Response(
                "<html><body><h1>Offline</h1><p>Please check your connection</p></body></html>",
                { headers: { "Content-Type": "text/html" } }
              );
            });
        })
    );
    return;
  }

  // Static assets: Cache First
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        console.log("[SW] Cache hit:", request.url);
        return cached;
      }

      return fetch(request)
        .then((response) => {
          // Cache for next time
          if (response.status === 200) {
            const responseClone = response.clone();
            caches.open(RUNTIME_CACHE).then((cache) => {
              cache.put(request, responseClone);
            });
          }
          return response;
        })
        .catch((error) => {
          console.error("[SW] Fetch failed:", request.url, error);
          // Return fallback for images
          if (request.destination === "image") {
            return new Response(
              '<svg width="100" height="100"><text x="10" y="50">📝</text></svg>',
              { headers: { "Content-Type": "image/svg+xml" } }
            );
          }
        });
    })
  );
});

// Helper: Network first with timeout
async function networkFirstWithTimeout(request, timeout) {
  try {
    const networkPromise = fetch(request);
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Network timeout")), timeout)
    );

    const response = await Promise.race([networkPromise, timeoutPromise]);

    // Cache successful response
    const responseClone = response.clone();
    caches.open(RUNTIME_CACHE).then((cache) => {
      cache.put(request, responseClone);
    });

    return response;
  } catch (error) {
    console.log("[SW] Network failed, trying cache:", request.url);
    const cached = await caches.match(request);
    if (cached) return cached;

    throw error;
  }
}

// Handle messages from client
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});
