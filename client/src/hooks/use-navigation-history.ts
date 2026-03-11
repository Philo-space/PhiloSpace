import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';

const NAVIGATION_HISTORY_KEY = 'philo_navigation_history';
const MAX_HISTORY_LENGTH = 10;

interface NavigationEntry {
  path: string;
  timestamp: number;
  title?: string;
}

export function useNavigationHistory() {
  const [location, setLocation] = useLocation();
  const [history, setHistory] = useState<NavigationEntry[]>([]);

  // Load history from sessionStorage on mount
  useEffect(() => {
    const savedHistory = sessionStorage.getItem(NAVIGATION_HISTORY_KEY);
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (error) {
        console.warn('Failed to parse navigation history:', error);
        setHistory([]);
      }
    }
  }, []);

  // Track current location changes
  useEffect(() => {
    const currentEntry: NavigationEntry = {
      path: location,
      timestamp: Date.now(),
    };

    setHistory(prev => {
      // Don't add duplicate consecutive entries
      if (prev.length > 0 && prev[prev.length - 1].path === location) {
        return prev;
      }

      const newHistory = [...prev, currentEntry].slice(-MAX_HISTORY_LENGTH);
      
      // Save to sessionStorage
      try {
        sessionStorage.setItem(NAVIGATION_HISTORY_KEY, JSON.stringify(newHistory));
      } catch (error) {
        console.warn('Failed to save navigation history:', error);
      }

      return newHistory;
    });
  }, [location]);

  const goBack = () => {
    if (history.length > 1) {
      // Get previous page (excluding current page)
      const previousPage = history[history.length - 2];
      if (previousPage) {
        // Remove current and previous entries to avoid loops
        const newHistory = history.slice(0, -1);
        setHistory(newHistory);
        
        // Update sessionStorage
        try {
          sessionStorage.setItem(NAVIGATION_HISTORY_KEY, JSON.stringify(newHistory));
        } catch (error) {
          console.warn('Failed to update navigation history:', error);
        }

        setLocation(previousPage.path);
        return true;
      }
    }
    
    // Fallback to home if no history
    setLocation('/');
    return false;
  };

  const getPreviousPath = (): string | null => {
    if (history.length > 1) {
      return history[history.length - 2].path;
    }
    return null;
  };

  const clearHistory = () => {
    setHistory([]);
    try {
      sessionStorage.removeItem(NAVIGATION_HISTORY_KEY);
    } catch (error) {
      console.warn('Failed to clear navigation history:', error);
    }
  };

  return {
    history,
    goBack,
    getPreviousPath,
    clearHistory,
    canGoBack: history.length > 1
  };
}