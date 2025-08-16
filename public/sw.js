const CACHE_NAME = 'philo-space-v2';
const STATIC_CACHE = 'philo-static-v2';
const DYNAMIC_CACHE = 'philo-dynamic-v2';

// Critical assets for offline functionality
const urlsToCache = [
  '/',
  '/manifest.json',
  '/icon-192x192.png',
  '/icon-512x512.png',
  // Add critical JS and CSS files
  '/assets/index.css',
  '/assets/index.js',
  // Offline fallback page
  '/offline.html'
];

// Network-first strategies for these resources
const networkFirstRoutes = [
  '/api/',
  '/dialogue/'
];

// Cache-first strategies for these resources
const cacheFirstRoutes = [
  '/assets/',
  '/images/',
  '/icons/'
];

// Install event - optimized for mobile devices
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(STATIC_CACHE);
      // Cache critical resources in chunks for low-end devices
      for (const url of urlsToCache) {
        try {
          await cache.add(url);
        } catch (error) {
          console.warn('Failed to cache:', url, error);
        }
      }
      // Skip waiting to activate immediately
      self.skipWaiting();
    })()
  );
});

// Fetch event - optimized caching strategy
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Handle different caching strategies
  if (request.method !== 'GET') {
    return;
  }
  
  // Network-first for API calls
  if (networkFirstRoutes.some(route => url.pathname.startsWith(route))) {
    event.respondWith(networkFirstStrategy(request));
    return;
  }
  
  // Cache-first for static assets
  if (cacheFirstRoutes.some(route => url.pathname.startsWith(route))) {
    event.respondWith(cacheFirstStrategy(request));
    return;
  }
  
  // Stale-while-revalidate for pages
  event.respondWith(staleWhileRevalidate(request));
});

// Network-first strategy
async function networkFirstStrategy(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(DYNAMIC_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await caches.match(request);
    return cached || new Response('Offline', { status: 503 });
  }
}

// Cache-first strategy
async function cacheFirstStrategy(request) {
  const cached = await caches.match(request);
  if (cached) {
    return cached;
  }
  
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(STATIC_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    return new Response('Resource not available offline', { status: 503 });
  }
}

// Stale-while-revalidate strategy
async function staleWhileRevalidate(request) {
  const cached = await caches.match(request);
  
  const networkPromise = fetch(request).then(response => {
    if (response.ok) {
      const cache = caches.open(DYNAMIC_CACHE);
      cache.then(c => c.put(request, response.clone()));
    }
    return response;
  }).catch(() => cached);
  
  return cached || networkPromise;
}

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // Take control of all clients immediately
      await clients.claim();
      
      // Clean up old caches
      const cacheNames = await caches.keys();
      const validCaches = [STATIC_CACHE, DYNAMIC_CACHE];
      
      await Promise.all(
        cacheNames.map(cacheName => {
          if (!validCaches.includes(cacheName)) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
      
      // Limit dynamic cache size for memory management
      await limitCacheSize(DYNAMIC_CACHE, 50);
    })()
  );
});

// Limit cache size for memory management on mobile devices
async function limitCacheSize(cacheName, maxItems) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  
  if (keys.length > maxItems) {
    // Remove oldest items
    const itemsToDelete = keys.slice(0, keys.length - maxItems);
    await Promise.all(itemsToDelete.map(key => cache.delete(key)));
  }
}

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  if (event.tag === 'background-sync') {
    event.waitUntil(doBackgroundSync());
  }
});

async function doBackgroundSync() {
  // Handle offline actions when coming back online
  console.log('Background sync triggered');
}

// Memory management for low-end devices
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CLEAR_CACHE') {
    event.waitUntil(clearNonEssentialCache());
  }
});

async function clearNonEssentialCache() {
  const cache = await caches.open(DYNAMIC_CACHE);
  const keys = await cache.keys();
  
  // Keep only essential resources
  const essentialPatterns = ['/', '/manifest.json', '/icon'];
  
  await Promise.all(
    keys.map(key => {
      const url = key.url;
      const isEssential = essentialPatterns.some(pattern => url.includes(pattern));
      if (!isEssential) {
        return cache.delete(key);
      }
    })
  );
}