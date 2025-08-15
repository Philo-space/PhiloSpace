import { useEffect } from 'react';
import { App } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Keyboard, KeyboardResize, KeyboardStyle } from '@capacitor/keyboard';

export function useCapacitorIntegration() {
  useEffect(() => {
    const initializeCapacitor = async () => {
      try {
        // Set status bar style for dark theme
        await StatusBar.setStyle({ style: Style.Dark });
        await StatusBar.setBackgroundColor({ color: '#0B0F1C' });

        // Configure keyboard
        await Keyboard.setAccessoryBarVisible({ isVisible: false });
        await Keyboard.setStyle({ style: KeyboardStyle.Dark });
        await Keyboard.setResizeMode({ mode: KeyboardResize.Body });

        // Handle app state changes
        App.addListener('appStateChange', ({ isActive }) => {
          console.log('App state changed. Is active?', isActive);
        });

        // Handle back button on Android
        App.addListener('backButton', ({ canGoBack }) => {
          if (!canGoBack) {
            App.exitApp();
          } else {
            window.history.back();
          }
        });

      } catch (error) {
        console.log('Capacitor not available or error:', error);
        // Gracefully handle when running in browser
      }
    };

    initializeCapacitor();

    // Cleanup listeners on unmount
    return () => {
      App.removeAllListeners();
    };
  }, []);
}

// Export for use in main App component
export default useCapacitorIntegration;