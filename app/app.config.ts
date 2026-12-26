import type { ExpoConfig } from 'expo/config';

import packageJson from './package.json';
import splash from './assets/brand/splash.json';

const projectId = '3e4a9a0c-d076-4c69-8ae9-328888a850ef';

const ADMOB_ANDROID_APP_ID = 'ca-app-pub-2651299405438352~9374647235';
/** Google sample App ID. There is no iOS app in AdMob yet. */
const ADMOB_IOS_APP_ID = 'ca-app-pub-3940256099942544~1458002511';
/** Android units. Development builds ignore them and use Google's test units. */
const ADMOB_BANNER_UNIT_ID = 'ca-app-pub-2651299405438352/2206428641';
const ADMOB_INTERSTITIAL_UNIT_ID = 'ca-app-pub-2651299405438352/6998820784';
const ADS_USE_TEST_UNITS = false;
const IAP_PRODUCT_ID = 'lista_sem_anuncio';

const config: ExpoConfig = {
  name: 'Lista do Churras',
  slug: 'lista-do-churras',
  version: packageJson.version,
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  backgroundColor: splash.background.light,
  owner: 'dandf',
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.listadochurras.app',
  },
  android: {
    package: 'com.listadochurras.app',
    backgroundColor: splash.background.light,
    adaptiveIcon: {
      backgroundColor: splash.background.dark,
      backgroundImage: './assets/android-icon-background.png',
      foregroundImage: './assets/android-icon-foreground.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  web: {
    favicon: './assets/favicon.png',
    bundler: 'metro',
    output: 'single',
  },
  plugins: [
    [
      'expo-splash-screen',
      {
        image: './assets/splash-icon.png',
        // Android 12+ shows only a 192 dp circle of the splash icon, and the flame tip touches the mark's inscribed circle.
        imageWidth: splash.markDp,
        resizeMode: 'contain',
        backgroundColor: splash.background.light,
        dark: {
          image: './assets/splash-icon-dark.png',
          backgroundColor: splash.background.dark,
        },
      },
    ],
    'expo-font',
    'expo-secure-store',
    [
      'expo-build-properties',
      {
        android: {
          kotlinVersion: '2.3.20',
          enableMinifyInReleaseBuilds: true,
          enableShrinkResourcesInReleaseBuilds: true,
          packagingOptions: {
            // 1.2 MB of post-quantum tables. expo-updates uses BouncyCastle only to parse certificates.
            exclude: ['org/bouncycastle/pqc/**'],
          },
          extraProguardRules:
            '-keep class com.google.android.gms.internal.consent_sdk.** { *; }',
        },
      },
    ],
    [
      './plugins/withKotlinGradlePlugin',
      {
        kotlinVersion: '2.3.20',
      },
    ],
    './plugins/withLeanRelease',
    'expo-iap',
    'expo-updates',
    [
      'react-native-google-mobile-ads',
      {
        androidAppId: ADMOB_ANDROID_APP_ID,
        iosAppId: ADMOB_IOS_APP_ID,
      },
    ],
  ],
  extra: {
    eas: {
      projectId,
    },
    iapProductId: IAP_PRODUCT_ID,
    admobBannerUnitId: ADMOB_BANNER_UNIT_ID,
    admobInterstitialUnitId: ADMOB_INTERSTITIAL_UNIT_ID,
    adsUseTestUnits: ADS_USE_TEST_UNITS,
  },
  // Concrete string so `eas update` can resolve it without a checked-in android/ tree.
  // Same rule as runtimeVersion.policy = appVersion: bump `version` in package.json when native changes.
  runtimeVersion: packageJson.version,
  updates: {
    url: `https://u.expo.dev/${projectId}`,
  },
};

export default config;
