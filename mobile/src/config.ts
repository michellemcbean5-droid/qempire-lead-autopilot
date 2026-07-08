// App configuration
export const APP_CONFIG = {
  // Web app URL - change these for your environment
  webAppUrl: __DEV__
    ? 'http://10.0.2.2:5173' // Android emulator maps to host localhost
    : 'https://qempire-lead-autopilot.vercel.app', // Production URL

  // iOS simulator uses localhost directly
  webAppUrlIos: __DEV__ ? 'http://localhost:5173' : 'https://qempire-lead-autopilot.vercel.app',

  // Deep link scheme (must match app.json scheme)
  scheme: 'qempire-leads',

  // IAP product IDs - 4 tiers
  iap: {
    basic: 'com.qempire.leadautopilot.basic',
    pro: 'com.qempire.leadautopilot.pro',
    elite: 'com.qempire.leadautopilot.elite',
  },

  // AdMob test unit IDs (replace with production IDs before release)
  adMob: {
    androidBanner: 'ca-app-pub-3940256099942544/6300978111', // Test ID
    iosBanner: 'ca-app-pub-3940256099942544/2934735716', // Test ID
  },

  // Notification config
  notifications: {
    channelId: 'qempire-leads-default',
    channelName: 'Q-Empire Leads',
    channelDescription: 'Notifications for lead updates and alerts',
  },

  // RevenueCat config
  revenueCat: {
    apiKeyAndroid: 'YOUR_REVENUECAT_ANDROID_KEY',
    apiKeyIOS: 'YOUR_REVENUECAT_IOS_KEY',
  },
};

// Subscription tiers - 4 tiers matching monetization strategy
export type SubscriptionTier = 'free' | 'basic' | 'pro' | 'elite';

export interface SubscriptionInfo {
  tier: SubscriptionTier;
  productId?: string;
  expiryDate?: string;
  promoCode?: string;
  referralCode?: string;
  isMasterAccess?: boolean;
}
