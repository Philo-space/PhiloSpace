import { useEffect } from 'react';
import { App } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Keyboard, KeyboardResize, KeyboardStyle } from '@capacitor/keyboard';
import { devLog } from '@/lib/logger';

export function useCapacitorIntegration() {
  useEffect(() => {
    const initializeCapacitor = async () => {
      try {
        // Set status bar style for dark theme
        await StatusBar.setStyle({ style: Style.Dark });
        await StatusBar.setBackgroundColor({ color: '#0B0F1C' });

        // Configure keyboard
        // Using 'body' resize mode - Capacitor automatically resizes the body when keyboard appears
        // This is more reliable on native devices than manual control
        await Keyboard.setAccessoryBarVisible({ isVisible: false });
        await Keyboard.setStyle({ style: KeyboardStyle.Dark });
        await Keyboard.setResizeMode({ mode: KeyboardResize.Body });

        // Handle app state changes
        App.addListener('appStateChange', ({ isActive }) => {
          devLog('[Capacitor] App state changed. Is active?', isActive);
        });

        // Note: Back button handling is now done by useBackButtonHandler hook
        // which properly integrates with wouter navigation

      } catch (error) {
        devLog('[Capacitor] Not available or error:', error);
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