import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function NetworkStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showOfflineBar, setShowOfflineBar] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowOfflineBar(false);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowOfflineBar(true);
    };

    // Detect connection changes
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Show offline bar if already offline
    if (!navigator.onLine) {
      setShowOfflineBar(true);
    }

    // Clear cache for low-memory devices when coming online
    if (isOnline && 'serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then((registration) => {
        if (registration.active) {
          // Check available memory (if supported)
          const memory = (navigator as any).deviceMemory;
          if (memory && memory <= 4) { // 4GB or less
            registration.active.postMessage({ type: 'CLEAR_CACHE' });
          }
        }
      });
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [isOnline]);

  return (
    <AnimatePresence>
      {showOfflineBar && (
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -50, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="fixed top-0 left-0 right-0 bg-red-500/90 backdrop-blur-sm text-white text-center py-2 px-4 text-sm font-medium z-50 border-b border-red-400"
          data-testid="offline-indicator"
        >
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-white rounded-full animate-ping" />
            <span>You're offline - Some features may be limited</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}