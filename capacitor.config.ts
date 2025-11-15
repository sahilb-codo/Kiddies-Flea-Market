import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'ch.kiddiesfleamarket.app',
  appName: 'Kiddies Flea Market',
  webDir: 'dist/public',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    PushNotifications: {
      presentationOptions: ["badge", "sound", "alert"]
    },
    LocalNotifications: {
      smallIcon: "ic_stat_icon_config_sample",
      iconColor: "#7BA5A3",
      sound: "beep.wav"
    },
    Badge: {},
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: "#ffffff",
      showSpinner: false,
      androidSpinnerStyle: "large",
      iosSpinnerStyle: "small",
      spinnerColor: "#999999"
    },
    CapacitorHttp: {
      enabled: true,
    },
    SafeArea: {
      enabled: true,
      customColorsForSystemBars: true,
      statusBarColor: "#F8F7F4",
      navigationBarColor: "#FFFFFF"
    },
    Camera: {
      permissions: ['camera', 'photos']
    },
  }
};

export default config;