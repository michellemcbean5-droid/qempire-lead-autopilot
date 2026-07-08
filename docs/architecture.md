# Q-Empire Lead Autopilot - Architecture

## System Overview

Q-Empire Lead Autopilot is a fullstack AI-powered lead generation and outreach automation platform consisting of:
- **Web Dashboard** (React + Vite + Tailwind)
- **Mobile App** (React Native + Expo SDK 52)
- **API Server** (Express + tRPC v11 + Drizzle ORM)
- **AI Engine** (LLM integration with retry logic)

---

## Mobile App Architecture

### Tech Stack
| Layer | Technology | Purpose |
|-------|-----------|---------|
| Framework | React Native 0.86 + Expo SDK 52 | Cross-platform mobile |
| Navigation | React Navigation 7 (Bottom Tabs + Stack) | Screen routing |
| State | Zustand + AsyncStorage | Global state + persistence |
| UI | React Native + LinearGradient | Native UI components |
| AI | HuggingFace Inference API (free tier) | Sentiment analysis, enrichment |
| IAP | react-native-iap | In-app purchases |
| Ads | react-native-google-mobile-ads | AdMob integration |
| Notifications | expo-notifications | Push notifications |
| Offline | @react-native-community/netinfo | Network detection |

### State Management
```
App Store (useAppStore)
├── User (profile, auth, preferences)
├── Subscription (tier, expiry, promo codes)
└── UI (active tab, errors, loading)

Data Store (useDataStore)
├── Leads (cached leads, CRUD operations)
├── Campaigns (cached campaigns)
├── Audits (website audit results)
├── Stats (dashboard KPIs)
└── Sync state (last sync, offline queue)

AI Store (useAIStore)
├── Insights (AI-generated recommendations)
├── Processed Leads (AI enrichment data)
├── Competitor Intel (competitor tracking)
└── Analysis state (isAnalyzing, lastAnalysis)
```

### Screen Architecture (8+ Screens)
1. **SplashScreen** - Branded loading with animated progress
2. **OnboardingScreen** - 4-step tutorial with user profile setup
3. **SubscriptionScreen** - 4-tier pricing with promo code support
4. **DashboardScreen** - KPI cards, lead distribution, campaign stats
5. **LeadsScreen** - Search, filter, add, AI score, bulk actions
6. **CampaignsScreen** - Create, launch, track multi-step campaigns
7. **AnalyticsScreen** - Conversion funnel, lead quality, campaign performance
8. **AIScreen** - AI insights, competitor tracking, sentiment analysis
9. **AuditScreen** - Website audit creation and results
10. **SettingsScreen** - Profile, subscription, preferences, logout
11. **WebAppScreen** - WebView fallback for full web dashboard

### Navigation Structure
```
App (SafeAreaView)
├── SplashScreen (initial)
├── OnboardingScreen (first launch)
├── SubscriptionScreen (no subscription)
└── MainTabs (NavigationContainer)
    ├── DashboardTab
    ├── LeadsTab
    ├── CampaignsTab
    ├── AnalyticsTab
    ├── AITab
    ├── AuditTab
    ├── SettingsTab
    └── WebAppTab (hidden)
```

### Data Flow
```
User Action
    ↓
Zustand Store (optimistic update)
    ↓
API Call (if online)
    ↓
tRPC Server
    ↓
MySQL Database (Drizzle ORM)
    ↓
AI Processing (LLM/Forge API)
    ↓
Response → Store Update → UI Refresh
```

### Offline Strategy
1. **Read operations** - Serve from AsyncStorage cache immediately
2. **Write operations** - Queue in memory, sync when online
3. **Conflict resolution** - Server wins, client notified
4. **Sync indicator** - Show last sync time and pending count

---

## Backend Architecture

### API Layer (tRPC v11)
```
appRouter
├── auth (me, logout)
├── dashboard (stats)
├── leads (list, getById, scrape, score, scoreAll, update, delete)
├── campaigns (list, create, update, addLeads, getSteps, addStep, generateEmails, launchAutopilot)
├── emails (byCampaign, byLead, stats, markOpened, markReplied)
└── audit (list, create, getById)
```

### Database Schema (MySQL + Drizzle ORM)
- `users` - OAuth users with roles
- `leads` - Scraped/imported leads with AI scores
- `campaigns` - Email outreach campaigns
- `campaign_steps` - Multi-step follow-up sequences
- `email_logs` - Per-lead, per-step email tracking
- `campaign_leads` - Junction table with progress tracking
- `website_audits` - Async audit results

### AI Integration
- **LLM Provider**: Forge-compatible API (configurable)
- **Retry Logic**: Exponential backoff with 3 retries
- **Functions**: scrapeLeads, scoreLead, generateEmail, auditWebsite
- **Brand Voice**: Empowering, intelligent, nurturing, visionary, confident

---

## Security Architecture

### Authentication
- OAuth 2.0 (Manus provider)
- JWT session cookies (httpOnly, secure, sameSite)
- CSRF protection with __Host- prefix

### Authorization
- Role-based (user/admin)
- Owner auto-promoted to admin
- All mutations require authentication

### Data Protection
- Presigned S3 URLs for file uploads
- No raw file storage accepted
- Input validation via Zod schemas

---

## Monetization Architecture

### 4-Tier System
| Tier | Price | Limits | Key Features |
|------|-------|--------|-------------|
| Free | $0 | 100 leads, 3 campaigns | Basic, ad-supported |
| Basic | $29.99/mo | 500 leads, 10 campaigns | AI scoring, audits, team(5) |
| Pro | $79.99/mo | 5K leads, 50 campaigns | API, integrations, team(20) |
| Elite | $199.99/mo | Unlimited | White-label, custom AI, dedicated manager |

### Implementation
- Feature gating via `canAccessFeature()` in store
- IAP via react-native-iap (Google Play + App Store)
- RevenueCat config for unified subscription management
- AdMob for free tier monetization
- Promo code system with time-limited upgrades
- Master access code for owner (env variable)

---

## Deployment Architecture

### Build Pipeline
```
GitHub Push
    ↓
GitHub Actions (CI)
    ├── Type Check (tsc --noEmit)
    ├── Build (Vite + esbuild)
    ├── Test (Vitest)
    └── EAS Build (expo build)
        ├── Development (APK, simulator)
        ├── Preview (APK, adhoc)
        └── Production (AAB, App Store)
```

### Environments
- **Development**: Local dev server + Expo Go
- **Preview**: Internal distribution via EAS
- **Production**: App Store + Play Store

### Infrastructure
- **Frontend**: Vercel (static hosting)
- **Backend**: VPS/Railway/Render (Node.js)
- **Database**: MySQL 8.0+ (local or cloud)
- **Storage**: AWS S3 (presigned URLs)
- **Notifications**: Expo Push + Owner webhooks
