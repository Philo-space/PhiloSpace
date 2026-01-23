// Navigation Manager for Capacitor + Wouter integration
// Handles Android back button navigation properly

import { useEffect, useCallback, useRef } from 'react';
import { useLocation } from 'wouter';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';

// Main pages where back should exit the app (home only)
const EXIT_PAGES = ['/', '/home'];

// Tab pages - pressing back here should go to home (not exit immediately)
const TAB_PAGES = ['/journal', '/library', '/profile'];

// Navigation stack stored globally to persist across component remounts
let navigationStack: string[] = [];

// Check if running on native platform
function isNativePlatform(): boolean {
    try {
        return Capacitor.isNativePlatform();
    } catch {
        return false;
    }
}

export function useBackButtonHandler() {
    const [location, setLocation] = useLocation();
    const isHandlingBack = useRef(false);
    const previousLocation = useRef<string | null>(null);

    // Track navigation changes and update the stack
    useEffect(() => {
        // Skip if this is the same location or triggered by our own back navigation
        if (previousLocation.current === location || isHandlingBack.current) {
            isHandlingBack.current = false;
            return;
        }

        previousLocation.current = location;

        // Add to navigation stack (avoid duplicates)
        if (navigationStack.length === 0 || navigationStack[navigationStack.length - 1] !== location) {
            navigationStack.push(location);

            // Keep stack size manageable
            if (navigationStack.length > 20) {
                navigationStack = navigationStack.slice(-20);
            }

            console.log('[Navigation] Stack updated:', navigationStack);
        }
    }, [location]);

    // Handle back button press
    const handleBackButton = useCallback(() => {
        console.log('[Navigation] Back button pressed. Stack:', navigationStack, 'Current:', location);

        // If we're at a root/exit page (home), exit the app
        if (EXIT_PAGES.includes(location)) {
            console.log('[Navigation] At home page, exiting app');
            if (isNativePlatform()) {
                App.exitApp();
            }
            return;
        }

        // If we're at a tab page (journal, library, profile), go to home
        if (TAB_PAGES.includes(location)) {
            console.log('[Navigation] At tab page, going to home');
            isHandlingBack.current = true;
            navigationStack = ['/'];
            setLocation('/');
            return;
        }

        // If there's navigation history, go back
        if (navigationStack.length > 1) {
            isHandlingBack.current = true;

            // Remove current page from stack
            navigationStack.pop();

            // Get previous page
            const previousPage = navigationStack[navigationStack.length - 1];

            if (previousPage) {
                console.log('[Navigation] Going back to:', previousPage);
                setLocation(previousPage);
                return;
            }
        }

        // Fallback: go to home
        console.log('[Navigation] No history, going to home');
        isHandlingBack.current = true;
        navigationStack = ['/'];
        setLocation('/');
    }, [location, setLocation]);

    // Set up Capacitor back button listener
    useEffect(() => {
        if (!isNativePlatform()) {
            console.log('[Navigation] Not on native platform, skipping back button setup');
            return;
        }

        console.log('[Navigation] Setting up Capacitor back button handler');

        // Remove any existing listeners first
        App.removeAllListeners().then(() => {
            // Add our custom back button handler
            App.addListener('backButton', () => {
                handleBackButton();
            });
        });

        return () => {
            // Cleanup on unmount
            App.removeAllListeners();
        };
    }, [handleBackButton]);

    // Return a manual goBack function for use in components
    const goBack = useCallback(() => {
        handleBackButton();
    }, [handleBackButton]);

    // Check if we can go back (not at exit page and has history)
    const canGoBack = !EXIT_PAGES.includes(location) && !TAB_PAGES.includes(location) && navigationStack.length > 1;

    return {
        goBack,
        canGoBack,
        navigationStack: [...navigationStack], // Return copy to prevent external mutation
        currentLocation: location
    };
}

// Reset navigation stack (useful when user explicitly navigates to home)
export function resetNavigationStack() {
    navigationStack = ['/'];
    console.log('[Navigation] Stack reset');
}

// Get current navigation stack (for debugging)
export function getNavigationStack(): string[] {
    return [...navigationStack];
}

export default useBackButtonHandler;
