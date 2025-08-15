import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.philospace.app',
  appName: 'Philo Space',
  webDir: 'dist/public',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    App: {
      backgroundColor: '#0B0F1C'
    },
    StatusBar: {
      style: 'dark',
      backgroundColor: '#0B0F1C'
    },
    Keyboard: {
      resize: 'body',
      style: 'dark'
    }
  }
};

export default config;
