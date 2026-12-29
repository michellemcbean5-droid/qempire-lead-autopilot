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

  // ⚠️ AdMob: these are Google's TEST unit IDs (publisher 3940256099942544).
  // Ads render but earn NOTHING. Replace with Michelle's real AdMob unit
  // IDs before any revenue release — see docs/ADMOB_TODO.md.
  adMob: {
    androidBanner: 'ca-app-pub-3940256099942544/6300978111', // Test ID
    iosBanner: 'ca-app-pub-3940256099942544/2934735716', // Test ID
  },

  // Multi-provider AI (src/ai/providers.ts). Keys are read from
  // app.json `extra.aiKeys` (shipped empty) or set at runtime from a
  // Settings screen. With no key set, AI features use on-device
  // heuristics — nothing is hardcoded.
  ai: {
    keySlots: ['openai', 'anthropic', 'gemini', 'mistral', 'groq', 'deepseek', 'cohere', 'huggingface', 'stability', 'replicate'],
    requestTimeoutMs: 20000,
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

/** True when an AdMob unit/app ID is one of Google's public test IDs. */
export function isTestAdId(id?: string | null): boolean {
  return !!id && id.includes('3940256099942544');
}

/** True while the app is still configured with test ad units. */
export function adMobUsesTestIds(): boolean {
  return isTestAdId(APP_CONFIG.adMob.androidBanner) || isTestAdId(APP_CONFIG.adMob.iosBanner);
}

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
