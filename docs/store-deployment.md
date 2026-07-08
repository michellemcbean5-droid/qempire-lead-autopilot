# Store Deployment Guide

## Q-Empire Lead Autopilot - Mobile App

---

## Prerequisites

### Accounts Required
1. **Apple Developer Account** ($99/year) - https://developer.apple.com
2. **Google Play Developer Account** ($25 one-time) - https://play.google.com/console
3. **Expo Account** (free) - https://expo.dev
4. **EAS Build** subscription (recommended for CI/CD)
5. **RevenueCat Account** (free tier available) - https://revenuecat.com
6. **AdMob Account** (free) - https://admob.google.com

### Certificates & Keys
- Apple Distribution Certificate
- Apple Provisioning Profile
- Google Play Service Account JSON
- Apple App Store Connect API Key (.p8 file)

---

## EAS Build Configuration

The `eas.json` file is already configured with three profiles:

### Development Build
```bash
cd mobile && npx eas build --profile development --platform ios
```
- Creates a development client with hot reload
- For testing on physical devices during development

### Preview Build
```bash
cd mobile && npx eas build --profile preview --platform android
```
- Internal distribution via QR code
- For QA team testing before production

### Production Build
```bash
cd mobile && npx eas build --profile production --platform all
```
- App Store and Play Store ready builds
- Optimized, signed, and ready for submission

---

## iOS App Store Submission

### Step 1: Build
```bash
cd mobile && npx eas build --profile production --platform ios
```

### Step 2: Configure in App Store Connect
1. Go to https://appstoreconnect.apple.com
2. Create new app with bundle ID: `com.qempire.leadautopilot`
3. Fill in app information (name, subtitle, privacy policy URL)
4. Upload screenshots (see Screenshot Config below)
5. Fill in app review information

### Step 3: Submit for Review
```bash
cd mobile && npx eas submit --platform ios
```

### Required iOS Screenshots
- iPhone 6.7" (1290x2796) - 3-5 screenshots
- iPhone 6.5" (1284x2778) - 3-5 screenshots
- iPad Pro 12.9" (2048x2732) - 3-5 screenshots

---

## Google Play Submission

### Step 1: Build
```bash
cd mobile && npx eas build --profile production --platform android
```

### Step 2: Configure in Play Console
1. Go to https://play.google.com/console
2. Create new app with package: `com.qempire.leadautopilot`
3. Fill in store listing (title, description, screenshots)
4. Set up content rating questionnaire
5. Configure pricing and distribution

### Step 3: Upload AAB
```bash
cd mobile && npx eas submit --platform android
```

### Required Android Screenshots
- Phone (1080x1920) - 2-8 screenshots
- 7" tablet (1080x1920) - 2-8 screenshots
- 10" tablet (1920x1080) - 2-8 screenshots

---

## Fastlane Configuration (Optional)

### Fastfile
```ruby
default_platform(:ios)

platform :ios do
  desc "Build and deploy to TestFlight"
  lane :beta do
    increment_build_number(xcodeproj: "ios/QEmpireLeadAutopilot.xcodeproj")
    build_app(scheme: "QEmpireLeadAutopilot")
    upload_to_testflight
  end

  desc "Deploy to App Store"
  lane :release do
    increment_build_number(xcodeproj: "ios/QEmpireLeadAutopilot.xcodeproj")
    build_app(scheme: "QEmpireLeadAutopilot")
    upload_to_app_store
  end
end

platform :android do
  desc "Build and deploy to Play Store"
  lane :release do
    gradle(task: "bundleRelease")
    upload_to_play_store
  end
end
```

### Appfile
```ruby
app_identifier("com.qempire.leadautopilot")
apple_id("YOUR_APPLE_ID")
itc_team_id("YOUR_TEAM_ID")
```

---

## Store Metadata

### App Title (30 chars)
```
Q-Empire Lead Autopilot
```

### Subtitle (30 chars)
```
AI Lead Gen & Outreach
```

### Description (4000 chars)
```
Q-Empire Lead Autopilot is the AI-powered mobile lead generation and outreach automation platform built for modern sales teams.

🎯 AI-POWERED LEAD GENERATION
Let AI find and score your ideal prospects. Simply enter your niche and industry, and our AI engine generates high-quality business leads with contact information, company details, and decision-maker roles.

📧 SMART EMAIL CAMPAIGNS
Launch multi-step email sequences with AI-generated personalized content. Track opens, replies, and conversions in real-time.

🤖 ONE-CLICK AUTOPILOT
Scrape leads → Score with AI → Create campaign → Send first email. All in one tap.

🔍 COMPETITOR INTELLIGENCE
Analyze competitor websites and get AI-powered strategic recommendations to dominate your market.

📊 REAL-TIME ANALYTICS
Track your pipeline value, conversion rates, open rates, and campaign performance from your pocket.

✅ KEY FEATURES:
• AI lead scraping and scoring (Hot/Warm/Cold)
• Multi-step email campaign sequences
• Website audit and competitor analysis
• Real-time campaign analytics
• Offline mode - work anywhere
• Push notifications for lead replies
• Team collaboration (up to 20 members)
• Data export (CSV/JSON)
• API access (Pro+)

💰 PRICING:
• FREE: 100 leads, 3 campaigns, basic analytics
• Basic ($29.99/mo): 500 leads, 10 campaigns, AI scoring
• Pro ($79.99/mo): 5,000 leads, 50 campaigns, API access
• Elite ($199.99/mo): Unlimited everything, custom AI, white-label

Download Q-Empire Lead Autopilot today and transform your lead generation with AI.
```

### Keywords (100 chars)
```
lead generation, email outreach, sales automation, AI prospecting, CRM, sales tools, B2B leads
```

### Privacy Policy URL
```
https://qempire.com/privacy
```

### Support URL
```
https://qempire.com/support
```

---

## GitHub Actions CI/CD

### `.github/workflows/mobile-build.yml`
```yaml
name: Mobile Build

on:
  push:
    branches: [main]
    paths:
      - 'mobile/**'
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          
      - name: Setup EAS
        uses: expo/expo-github-action@v8
        with:
          eas-version: latest
          token: ${{ secrets.EXPO_TOKEN }}
          
      - name: Install dependencies
        run: cd mobile && npm ci
        
      - name: Build iOS
        run: cd mobile && eas build --platform ios --profile production --non-interactive
        
      - name: Build Android
        run: cd mobile && eas build --platform android --profile production --non-interactive
```

---

## Post-Launch Checklist

### Week 1
- [ ] Monitor crash reports (Firebase Crashlytics)
- [ ] Track app store reviews and respond
- [ ] Monitor IAP conversion rates
- [ ] Check AdMob revenue and fill rates
- [ ] Verify push notification delivery

### Month 1
- [ ] Analyze user retention (Day 1, 7, 30)
- [ ] A/B test onboarding flow
- [ ] Optimize store listing based on conversion data
- [ ] Plan first feature update
- [ ] Collect user feedback and prioritize

### Ongoing
- [ ] Weekly app store review monitoring
- [ ] Monthly revenue analysis
- [ ] Quarterly competitor analysis update
- [ ] Bi-annual major feature release

---

## Troubleshooting

### Build Failures
- Check `expo doctor` output
- Verify all native modules are compatible
- Check EAS build logs for specific errors

### Submission Rejections
- Common iOS rejections: missing privacy policy, incorrect age rating
- Common Android rejections: missing app content rating
- Always read rejection reason carefully and address specifically

### IAP Issues
- Verify products are approved in App Store Connect / Play Console
- Check RevenueCat dashboard for configuration
- Test with sandbox accounts before release
