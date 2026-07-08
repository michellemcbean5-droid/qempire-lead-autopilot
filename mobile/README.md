# Q-Empire Lead Autopilot - Mobile App

> Native iOS & Android app for AI-powered lead generation and outreach automation.

## Overview

The Q-Empire Lead Autopilot mobile app provides a complete mobile-native experience for managing leads, campaigns, analytics, and AI-powered insights on the go. Built with React Native and Expo SDK 52.

## Features

- **Dashboard** - Real-time KPIs, lead distribution, campaign stats
- **Leads** - Search, filter, add, AI score, and manage leads
- **Campaigns** - Create, launch, and track multi-step email campaigns
- **Analytics** - Conversion funnel, lead quality, campaign performance
- **AI Insights** - AI-generated recommendations and competitor tracking
- **Website Audit** - AI-powered competitor analysis
- **Settings** - Profile, subscription, preferences, promo codes
- **Offline Mode** - Full functionality without internet connection
- **Push Notifications** - Real-time alerts for lead replies and conversions
- **4-Tier Monetization** - Free, Basic, Pro, Elite with feature gating

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React Native 0.86 + Expo SDK 52 |
| Navigation | React Navigation 7 (Bottom Tabs + Stack) |
| State | Zustand + AsyncStorage persistence |
| UI | React Native + Expo LinearGradient |
| AI | HuggingFace Inference API (free tier) |
| IAP | react-native-iap (Google Play + App Store) |
| Ads | react-native-google-mobile-ads (AdMob) |
| Notifications | expo-notifications |
| Offline | @react-native-community/netinfo |

## Screens (11 total)

1. **SplashScreen** - Branded loading with animated progress
2. **OnboardingScreen** - 4-step tutorial with user profile setup
3. **SubscriptionScreen** - 4-tier pricing with promo code support
4. **DashboardScreen** - KPI cards, lead distribution, campaign stats
5. **LeadsScreen** - Search, filter, add, AI score, bulk actions
6. **CampaignsScreen** - Create, launch, track multi-step campaigns
7. **AnalyticsScreen** - Conversion funnel, lead quality, performance
8. **AIScreen** - AI insights, competitor tracking, sentiment analysis
9. **AuditScreen** - Website audit creation and AI analysis results
10. **SettingsScreen** - Profile, subscription, preferences, logout
11. **WebAppScreen** - WebView fallback for full web dashboard

## Installation

```bash
cd mobile
npm install
```

## Running the App

```bash
# Start Expo development server
npm start

# iOS simulator
npm run ios

# Android emulator
npm run android

# Web
npm run web
```

## Building

```bash
# Development build (APK + simulator)
npm run build:dev

# Preview build (internal distribution)
npm run build:preview

# Production build (App Store + Play Store)
npm run build:prod

# Submit to stores
npm run submit:ios
npm run submit:android
```

## Testing

```bash
# Run all tests
npm test

# Run specific test file
npx vitest run src/__tests__/store.test.ts
```

## Project Structure

```
mobile/
├── src/
│   ├── screens/          # All screen components
│   ├── store/            # Zustand state stores
│   ├── hooks/            # Custom React hooks
│   ├── components/       # Reusable components
│   ├── types/            # TypeScript types
│   └── __tests__/        # Unit tests
├── assets/               # Images, icons, splash
├── App.tsx               # Root app component with navigation
├── config.ts             # App configuration
├── index.ts              # Entry point
├── package.json          # Dependencies
├── app.json              # Expo configuration
├── eas.json              # EAS build profiles
└── tsconfig.json         # TypeScript config
```

## Environment Variables

Create a `.env` file in the mobile directory:

```
# Master access code (for owner Elite tier unlock)
MASTER_ACCESS_CODE=your-secret-master-code

# RevenueCat API keys
REVENUECAT_ANDROID_KEY=your-android-key
REVENUECAT_IOS_KEY=your-ios-key

# AdMob production IDs (replace test IDs before release)
ADMOB_ANDROID_BANNER=ca-app-pub-xxx/xxx
ADMOB_IOS_BANNER=ca-app-pub-xxx/xxx
```

## Monetization Tiers

| Tier | Price | Leads | Campaigns | Key Features |
|------|-------|-------|-----------|-------------|
| Free | $0 | 100 | 3 | Basic, ad-supported |
| Basic | $29.99/mo | 500 | 10 | AI scoring, audits, team(5) |
| Pro | $79.99/mo | 5,000 | 50 | API, integrations, team(20) |
| Elite | $199.99/mo | Unlimited | Unlimited | White-label, custom AI, dedicated manager |

## Promo Codes

- `QEMPIRE50` - 50% off Pro for 30 days
- `GROWTH2024` - Free Basic for 14 days
- `ELITEVIP` - Free Elite for 7 days
- `STARTUP` - Free Pro for 30 days

## License

MIT - Q-Empire Automation Division
