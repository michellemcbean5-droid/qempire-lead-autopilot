# Store Submission Guide

This document covers end-to-end deployment of the Q-Empire Lead Autopilot mobile app to the Apple App Store and Google Play Store.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Pre-Deployment Checklist](#pre-deployment-checklist)
3. [Apple App Store](#apple-app-store)
4. [Google Play Store](#google-play-store)
5. [EAS Build & Submit](#eas-build--submit)
6. [Post-Launch](#post-launch)

---

## Prerequisites

### Accounts & Access

- [ ] Apple Developer Program ($99/year)
- [ ] Google Play Developer Account ($25 one-time)
- [ ] Expo account (free tier is sufficient for EAS Build)
- [ ] AdMob account (for monetization)
- [ ] App Store Connect access
- [ ] Google Play Console access

### Tools Installed

- [ ] EAS CLI: `npm install -g eas-cli`
- [ ] Expo CLI: `npx expo --version`
- [ ] Logged in to EAS: `eas login`

---

## Pre-Deployment Checklist

### 1. Update App Configuration

Verify `mobile/app.json`:

```json
{
  "expo": {
    "name": "Q-Empire Lead Autopilot",
    "slug": "qempire-lead-autopilot",
    "version": "1.0.0",
    "ios": {
      "bundleIdentifier": "com.qempire.leadautopilot",
      "buildNumber": "1.0.0"
    },
    "android": {
      "package": "com.qempire.leadautopilot",
      "versionCode": 1
    }
  }
}
```

### 2. Update Production URLs

In `mobile/src/config.ts`:

```typescript
webAppUrl: 'https://your-production-domain.com',
webAppUrlIos: 'https://your-production-domain.com',
```

### 3. Replace Test AdMob IDs

In `mobile/src/config.ts` and `mobile/app.json`, replace Google test IDs with your production AdMob App IDs and Ad Unit IDs.

### 4. App Icon & Splash Screen

Ensure `mobile/assets/` contains:

- `icon.png` — 1024×1024 (app icon)
- `splash-icon.png` — 1242×2436 (splash screen)
- `android-icon-foreground.png` — 432×432
- `android-icon-background.png` — 432×432
- `android-icon-monochrome.png` — 432×432 (optional)
- `favicon.png` — 196×196

Use the [Expo Asset Generator](https://docs.expo.dev/develop/user-interface/splash-screen-and-app-icon/) if needed.

### 5. Increment Version Numbers

Before each release, increment:

- `version` in `app.json`
- `ios.buildNumber` in `app.json`
- `android.versionCode` in `app.json`

---

## Apple App Store

### 1. App Store Connect Setup

1. Go to [App Store Connect](https://appstoreconnect.apple.com)
2. Click **Apps** → **+** → **New App**
3. Fill in:
   - **Platform**: iOS
   - **Name**: Q-Empire Lead Autopilot
   - **Primary Language**: English
   - **Bundle ID**: `com.qempire.leadautopilot` (must match `app.json`)
   - **SKU**: `qempire-lead-autopilot-001`
   - **User Access**: Full Access

### 2. Configure In-App Purchases

1. In App Store Connect, select your app → **In-App Purchases**
2. Click **+** → **Create Subscription Group**
3. Add subscription products:

| Reference Name | Product ID | Subscription Group | Duration | Price |
|----------------|------------|---------------------|----------|-------|
| Growth | `com.qempire.leadautopilot.growth` | Default | 1 Month | $49.99 |
| Scale | `com.qempire.leadautopilot.scale` | Default | 1 Month | $149.99 |

4. Fill in:
   - Subscription Group Display Name
   - App Store Localization (title, description)
   - Review screenshot (upload a screenshot showing the subscription screen)

### 3. App Privacy & Compliance

1. **App Privacy** tab → declare data collection:
   - Contact Info (email for account)
   - User Content (lead data)
   - Identifiers (device ID for AdMob)
   - Usage Data (analytics)

2. **Compliance** questions:
   - Export Compliance: No encryption beyond standard HTTPS
   - Sign-in: Yes, user accounts required
   - Ads: Yes, third-party ads (AdMob)
   - IAP: Yes, auto-renewing subscriptions

### 4. Upload App Store Screenshots

Required for iPhone and iPad (if supporting iPad):

| Device | Size | Screenshot Count |
|--------|------|------------------|
| iPhone 6.7" | 1290×2796 | 3-5 |
| iPhone 6.5" | 1284×2778 | 3-5 |
| iPhone 5.5" | 1242×2208 | 3-5 |
| iPad 12.9" | 2048×2732 | 3-5 (if iPad) |

### 5. App Store Metadata

Prepare the following:

- **Promotional Text**: (up to 170 chars) Short news/updates
- **Description**: Full app description (up to 4000 chars)
- **Keywords**: lead generation, CRM, sales automation, lead tracking
- **Support URL**: https://your-support-url.com
- **Marketing URL**: https://your-website.com
- **Copyright**: © 2025 Q-Empire
- **Contact Info**: Name, phone, email for Apple to reach you

### 6. Build & Submit (iOS)

```bash
cd mobile

# Build production iOS
npx eas build --platform ios --profile production

# Or submit directly
npx eas build --platform ios --profile production --auto-submit
```

**Note**: iOS builds require:
- Valid Apple Developer certificate
- Provisioning profile (EAS handles this automatically)
- App-specific password for EAS submit (if using auto-submit)

---

## Google Play Store

### 1. Google Play Console Setup

1. Go to [Google Play Console](https://play.google.com/console)
2. Click **Create app**
3. Fill in:
   - **App name**: Q-Empire Lead Autopilot
   - **Default language**: English
   - **App type**: App
   - **Free or paid**: Free (monetization via IAP)

### 2. Configure In-App Products

1. Go to **Monetization setup** → **In-app products** → **Subscriptions**
2. Click **Create subscription**
3. Add products:

| Product ID | Name | Billing Period | Price |
|------------|------|----------------|-------|
| `com.qempire.leadautopilot.growth` | Growth | Monthly | $49.99 |
| `com.qempire.leadautopilot.scale` | Scale | Monthly | $149.99 |

4. Configure:
   - Base plan (monthly)
   - Offer tags (intro offers, if applicable)
   - Tax and compliance settings

### 3. App Content & Privacy

1. **Data safety** section:
   - Declare collected data types (email, device ID, usage data)
   - Declare encryption in transit (HTTPS)
   - Account deletion policy

2. **Content rating**:
   - Fill out the questionnaire (typically "Everyone" or "Teen")

3. **Target audience**:
   - 18+ (business/enterprise tool)

4. **Ads**:
   - Declare presence of ads (AdMob banner)

### 4. Upload App Screenshots

Required for Google Play:

| Type | Size | Count |
|------|------|-------|
| Phone screenshots | 16:9 or 9:16 | 2-8 |
| 7" tablet | 16:9 or 9:16 | 0-8 (optional) |
| 10" tablet | 16:9 or 9:16 | 0-8 (optional) |

### 5. Store Listing

Prepare:

- **Short description**: 80 chars
- **Full description**: 4000 chars
- **App icon**: 512×512 PNG
- **Feature graphic**: 1024×500 PNG
- **Video**: YouTube promo video (optional)

### 6. Build & Submit (Android)

```bash
cd mobile

# Build production Android AAB
npx eas build --platform android --profile production

# Or submit directly
npx eas build --platform android --profile production --auto-submit
```

**Note**: For Google Play submission, you need:
- Service account JSON key (place at `mobile/secrets/google-service-account.json`)
- Track: `production` (or `internal`, `beta`, `alpha` for testing)

---

## EAS Build & Submit

### EAS Configuration

`eas.json` has three profiles:

| Profile | Purpose | Build Type |
|---------|---------|------------|
| `development` | Local dev with native modules | Debug APK / Simulator |
| `preview` | Internal testing | Release APK / AdHoc |
| `production` | Store release | Release AAB / App Store |

### Build Commands

```bash
# Development (for testing IAP and AdMob locally)
npx eas build --profile development --platform [ios|android|all]

# Preview (for internal QA)
npx eas build --profile preview --platform [ios|android|all]

# Production (for store release)
npx eas build --profile production --platform [ios|android|all]
```

### Submit Commands

```bash
# Submit iOS (requires App Store Connect API key)
npx eas submit --platform ios --profile production

# Submit Android (requires service account JSON)
npx eas submit --platform android --profile production
```

### Auto-Submit on Build

```bash
npx eas build --profile production --platform all --auto-submit
```

---

## Post-Launch

### Monitoring

- **Expo Dashboard**: Monitor build status, OTA updates, and crash reports
- **App Store Connect**: Analytics, sales, crash reports
- **Google Play Console**: Android vitals, ratings, revenue
- **AdMob**: Ad revenue and impressions
- **RevenueCat** (optional): IAP analytics and revenue tracking

### Updates

For non-native code changes, use EAS Update:

```bash
npx eas update --branch production --message "Bug fix update"
```

For native code changes (upgrading Expo SDK, adding native modules), submit a new build to stores.

### Important Reminders

1. **Test purchases** before going live on both platforms
2. **Sandbox testing** on iOS with TestFlight
3. **Internal testing track** on Google Play before production
4. **Review guidelines**: Apple and Google may reject apps with minimal functionality — ensure the web app provides substantial value
5. **Update the web app** independently — the mobile wrapper just loads the latest deployed version

---

## Quick Reference

| Task | Command |
|------|---------|
| Login to EAS | `npx eas login` |
| Configure project | `npx eas build:configure` |
| Development build | `npx eas build --profile development` |
| Production build | `npx eas build --profile production` |
| Submit to stores | `npx eas submit --platform [ios\|android]` |
| OTA update | `npx eas update --branch production` |

---

## Support

- [Expo Documentation](https://docs.expo.dev)
- [EAS Build Documentation](https://docs.expo.dev/build/introduction/)
- [App Store Connect Help](https://help.apple.com/app-store-connect/)
- [Google Play Console Help](https://support.google.com/googleplay/android-developer)
- [react-native-iap Documentation](https://react-native-iap.dooboolab.com)
- [react-native-google-mobile-ads](https://docs.page/invertase/react-native-google-mobile-ads)
