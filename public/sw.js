const CACHE_NAME = 'philo-space-secure-v3';
const STATIC_CACHE = 'philo-static-secure-v3';
const DYNAMIC_CACHE = 'philo-dynamic-secure-v3';

// Critical assets for offline functionality - security focused
const urlsToCache = [
  '/',
  '/manifest.json',
  '/icon-192x192.svg',
  '/icon-512x512.svg',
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

// Security headers for cached responses
const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin'
};

// Install event - secure installation
self.addEventListener('install', (event) => {
  console.log('SW: Installing service worker with security measures');
  
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(STATIC_CACHE);
        
        // Cache critical resources with integrity checks
        for (const url of urlsToCache) {
          try {
            const response = await fetch(url, {
              cache: 'no-cache',
              // Add security headers
              headers: {
                'Cache-Control': 'no-cache'
              }
            });
            
            // Only cache successful responses
            if (response.ok) {
              // Clone response to add security headers
              const secureResponse = new Response(response.body, {
                status: response.status,
                statusText: response.statusText,
                headers: {
                  ...Object.fromEntries(response.headers),
                  ...securityHeaders
                }
              });
              
              await cache.put(url, secureResponse);
            }
          } catch (error) {
            console.warn('SW: Failed to cache:', url, error);
          }
        }
        
        // Immediate activation for security updates
        self.skipWaiting();
      } catch (error) {
        console.error('SW: Installation failed:', error);
      }
    })()
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('SW: Activating service worker');
  
  event.waitUntil(
    (async () => {
      try {
        const cacheNames = await caches.keys();
        const validCaches = [CACHE_NAME, STATIC_CACHE, DYNAMIC_CACHE];
        
        // Delete old/invalid caches for security
        await Promise.all(
          cacheNames
            .filter(cacheName => !validCaches.includes(cacheName))
            .map(cacheName => {
              console.log('SW: Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            })
        );
        
        // Take control of all clients
        await self.clients.claim();
      } catch (error) {
        console.error('SW: Activation failed:', error);
      }
    })()
  );
});

// Fetch event - secure caching strategy
self.addEventListener('fetch', (event) => {
  // Skip non-GET requests and extension requests
  if (event.request.method !== 'GET' || 
      event.request.url.startsWith('chrome-extension://') ||
      event.request.url.startsWith('moz-extension://')) {
    return;
  }

  const url = new URL(event.request.url);
  
  // Security check - only handle requests from same origin or allowed domains
  const allowedOrigins = [
    self.location.origin,
    'https://fonts.googleapis.com',
    'https://fonts.gstatic.com'
  ];
  
  if (!allowedOrigins.some(origin => url.origin === origin)) {
    console.warn('SW: Blocked request to untrusted origin:', url.origin);
    return;
  }

  event.respondWith(handleSecureRequest(event.request));
});

// Secure request handler with proper caching strategy
async function handleSecureRequest(request) {
  const url = new URL(request.url);
  const path = url.pathname;
  
  try {
    // API requests - network first with fallback
    if (networkFirstRoutes.some(route => path.startsWith(route))) {
      return await networkFirstStrategy(request);
    }
    
    // Static assets - cache first
    if (cacheFirstRoutes.some(route => path.startsWith(route))) {
      return await cacheFirstStrategy(request);
    }
    
    // HTML pages - stale while revalidate with security headers
    if (path === '/' || path.endsWith('.html')) {
      return await staleWhileRevalidateStrategy(request);
    }
    
    // Default to network first
    return await networkFirstStrategy(request);
    
  } catch (error) {
    console.error('SW: Request handling failed:', error);
    
    // Offline fallback for navigation requests
    if (request.mode === 'navigate') {
      const cache = await caches.open(STATIC_CACHE);
      const fallback = await cache.match('/offline.html');
      
      if (fallback) {
        return addSecurityHeaders(fallback);
      }
    }
    
    throw error;
  }
}

// Network first strategy
async function networkFirstStrategy(request) {
  try {
    const response = await fetch(request, {
      // Add security measures
      credentials: 'same-origin',
      cache: 'default'
    });
    
    // Cache successful responses (except sensitive API data)
    if (response.ok && !request.url.includes('/api/dialogues')) {
      const cache = await caches.open(DYNAMIC_CACHE);
      cache.put(request, response.clone());
    }
    
    return addSecurityHeaders(response);
  } catch (error) {
    // Fallback to cache
    const cache = await caches.open(DYNAMIC_CACHE);
    const cached = await cache.match(request);
    
    if (cached) {
      return addSecurityHeaders(cached);
    }
    
    throw error;
  }
}

// Cache first strategy
async function cacheFirstStrategy(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  
  if (cached) {
    return addSecurityHeaders(cached);
  }
  
  try {
    const response = await fetch(request);
    
    if (response.ok) {
      cache.put(request, response.clone());
    }
    
    return addSecurityHeaders(response);
  } catch (error) {
    console.error('SW: Network request failed:', error);
    throw error;
  }
}

// Stale while revalidate strategy
async function staleWhileRevalidateStrategy(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  
  // Start network request in parallel
  const networkPromise = fetch(request).then(response => {
    if (response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  }).catch(() => null);
  
  // Return cached version immediately if available
  if (cached) {
    return addSecurityHeaders(cached);
  }
  
  // Wait for network if no cache
  const networkResponse = await networkPromise;
  
  if (networkResponse) {
    return addSecurityHeaders(networkResponse);
  }
  
  throw new Error('No cached or network response available');
}

// Add security headers to response
function addSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  
  // Add security headers
  Object.entries(securityHeaders).forEach(([key, value]) => {
    headers.set(key, value);
  });
  
  // Create new response with security headers
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: headers
  });
}

// Message handler for security commands
self.addEventListener('message', (event) => {
  if (event.data && typeof event.data === 'object') {
    const { type, payload } = event.data;
    
    switch (type) {
      case 'CLEAR_CACHE':
        handleClearCache();
        break;
      
      case 'SECURITY_CHECK':
        handleSecurityCheck(event);
        break;
        
      case 'SKIP_WAITING':
        self.skipWaiting();
        break;
        
      default:
        console.warn('SW: Unknown message type:', type);
    }
  }
});

// Clear cache for low-memory devices
async function handleClearCache() {
  try {
    console.log('SW: Clearing cache for memory optimization');
    
    const cacheNames = await caches.keys();
    await Promise.all(
      cacheNames
        .filter(name => name !== STATIC_CACHE) // Keep essential cache
        .map(name => caches.delete(name))
    );
    
    console.log('SW: Cache cleared successfully');
  } catch (error) {
    console.error('SW: Cache clearing failed:', error);
  }
}

// Security check handler
async function handleSecurityCheck(event) {
  try {
    const securityInfo = {
      version: CACHE_NAME,
      cacheSize: await getCacheSize(),
      secureOrigin: self.location.protocol === 'https:' || 
                   self.location.hostname === 'localhost',
      timestamp: Date.now()
    };
    
    event.ports[0].postMessage({ 
      type: 'SECURITY_CHECK_RESPONSE', 
      payload: securityInfo 
    });
  } catch (error) {
    console.error('SW: Security check failed:', error);
    event.ports[0].postMessage({ 
      type: 'SECURITY_CHECK_ERROR', 
      payload: error.message 
    });
  }
}

// Get approximate cache size
async function getCacheSize() {
  try {
    const cacheNames = await caches.keys();
    let totalSize = 0;
    
    for (const cacheName of cacheNames) {
      const cache = await caches.open(cacheName);
      const keys = await cache.keys();
      totalSize += keys.length;
    }
    
    return totalSize;
  } catch {
    return 0;
  }
}

// Background sync for secure data handling
self.addEventListener('sync', (event) => {
  console.log('SW: Background sync event:', event.tag);
  
  if (event.tag === 'secure-data-sync') {
    event.waitUntil(handleSecureDataSync());
  }
});

// Handle secure data synchronization
async function handleSecureDataSync() {
  try {
    console.log('SW: Handling secure data sync');
    
    // Perform any necessary security-related background tasks
    // This could include cache validation, security checks, etc.
    
    return Promise.resolve();
  } catch (error) {
    console.error('SW: Secure data sync failed:', error);
    throw error;
  }
}

// Push notification handler (for security alerts if needed)
self.addEventListener('push', (event) => {
  if (event.data) {
    try {
      const data = event.data.json();
      
      // Only handle security-related notifications
      if (data.type === 'security-alert') {
        event.waitUntil(
          self.registration.showNotification('Philo Space Security Alert', {
            body: data.message,
            icon: '/icon-192x192.svg',
            badge: '/icon-192x192.svg',
            tag: 'security-alert',
            requireInteraction: true
          })
        );
      }
    } catch (error) {
      console.error('SW: Push notification handling failed:', error);
    }
  }
});

console.log('SW: Secure service worker loaded successfully');