# AGENTS.md — Q-Empire Lead Autopilot

## Project Identity

**Q-Empire Lead Autopilot** is a fullstack AI-powered lead generation and outreach automation platform built for the Q-Empire Automation Division. It enables users to scrape leads, score them with AI, generate personalized outreach emails, and launch multi-step email campaigns — all from a single dashboard.

## Architecture Overview

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 19 + Vite + Tailwind CSS + Wouter | Client-side SPA with dark cyberpunk UI |
| Backend | Express + tRPC (v11) | Type-safe API with context-based auth |
| Database | MySQL2 + Drizzle ORM | Relational data with typed migrations |
| AI/LLM | Custom Forge API + HuggingFace (free tier) | Lead scraping, scoring, email generation, audits, sentiment analysis |
| Auth | OAuth 2.0 (Manus) | Session-based authentication via cookies |
| Storage | AWS S3 (presigned URLs) | File uploads and asset storage |
| Mobile | React Native 0.86 + Expo SDK 52 | Native iOS/Android app with offline support, push notifications, IAP |
| Mobile State | Zustand + AsyncStorage | Offline-first state management with persistence |
| Mobile AI | HuggingFace Inference API (free) | Sentiment analysis, lead enrichment, predictive insights |
| Monetization | react-native-iap + AdMob + RevenueCat | 4-tier subscription + ads + promo codes |

## Key Directories

- `client/` — React frontend (pages, components, hooks, contexts)
- `server/` — Express + tRPC backend (`routers.ts`, `db.ts`, `ai.ts`, `_core/`)
- `mobile/` — React Native + Expo SDK 52 mobile app (11 screens, Zustand stores, AI integration, monetization)
- `shared/` — TypeScript types and constants shared between client and server
- `drizzle/` — Database schema and migrations
- `patches/` — pnpm patch overrides (e.g., wouter)
- `references/` — Integration docs (data API, file storage, LLM, OAuth, etc.)
- `docs/` — Project documentation (architecture, deployment, API reference, monetization, competitor analysis, user simulation)

## Core Workflows

### Lead Generation Pipeline
1. **Scrape**: User inputs niche + industry → LLM generates structured business leads
2. **Score**: AI evaluates each lead (Hot/Warm/Cold) with pipeline value estimation
3. **Campaign**: Leads are added to multi-step email campaigns
4. **Autopilot**: One-click launch combines scrape → score → campaign → first email

### Email Campaign Flow
1. Create campaign with steps (subject, body template, delay)
2. Add leads to campaign
3. AI generates personalized emails per step
4. Cron-based follow-ups (`/api/scheduled/followUp`)
5. Track opens, replies, conversions

### Website Audit Flow
1. User submits target URL + competitor list
2. AI performs async audit (auditResult + strategicPlan)
3. Results stored in `websiteAudits` table

## Brand Voice

The Q-Empire brand voice is: **empowering, intelligent, nurturing, visionary, and confident**. All AI-generated content (emails, audits, lead scoring summaries) must reflect this voice. The official prompt anchor is in `server/ai.ts` as `QEMPIRE_BRAND_VOICE`.

## UI/UX Guidelines

- Dark theme default (Deep Obsidian, Royal Blue, Electric Purple, Neon Aqua, Warm Gold)
- Google Fonts: Inter + Space Grotesk
- Sidebar navigation within `DashboardLayout`
- Michelle mermaid + Q-Bot mascot accents
- All data tables support filters, search, bulk actions, inline editing

## Environment Variables

See `.env.example` for required configuration. Key variables:

- `DATABASE_URL` — MySQL connection string
- `JWT_SECRET` — Cookie signing secret
- `OWNER_OPEN_ID` — Admin user identifier
- `VITE_APP_ID` — Application ID
- `BUILT_IN_FORGE_API_URL` / `BUILT_IN_FORGE_API_KEY` — LLM provider
- `OAUTH_SERVER_URL` — OAuth provider endpoint

## Testing Strategy

- Unit tests: Vitest + Node environment
- Test files: `server/**/*.test.ts` (existing: `auth.logout.test.ts`, `routers.test.ts`)
- Auth testing uses tRPC `createCaller` pattern with mock context
- Mobile tests: `mobile/src/__tests__/*.test.ts` (store, AI utilities, config)
- Mobile test coverage: state management, feature gating, AI enrichment, monetization tiers

## Mobile App Notes

### Navigation
- React Navigation 7 with Bottom Tabs + Stack Navigator
- 8 main tabs: Dashboard, Leads, Campaigns, Analytics, AI, Audit, Settings, WebApp
- Deep linking support via `qempire-leads://` scheme

### State Management
- 3 Zustand stores with AsyncStorage persistence:
  - `useAppStore` — Auth, subscription, UI state, feature gating
  - `useDataStore` — Leads, campaigns, audits, stats, offline cache
  - `useAIStore` — AI insights, processed leads, competitor intelligence

### Monetization (4 Tiers)
- Free: Ad-supported, 100 leads, 3 campaigns, basic analytics
- Basic ($29.99/mo): 500 leads, 10 campaigns, AI scoring, audits, team(5)
- Pro ($79.99/mo): 5K leads, 50 campaigns, API, integrations, team(20)
- Elite ($199.99/mo): Unlimited, white-label, custom AI, dedicated manager
- Promo codes: QEMPIRE50, GROWTH2024, ELITEVIP, STARTUP
- Master access code via env var `MASTER_ACCESS_CODE`

### AI Integration (Free APIs)
- HuggingFace Inference API (10K requests/month free tier)
- distilbert-base-uncased-finetuned-sst-2-english for sentiment analysis
- Local AI fallback: heuristic algorithms for enrichment, scoring, optimization
- AI insights: campaign optimization, lead prediction, market trends

### Offline Support
- NetInfo for network detection
- AsyncStorage for data caching
- Optimistic UI updates with server sync
- Queue actions for when connection restored

### Push Notifications
- expo-notifications for cross-platform push
- Android notification channel configuration
- Token registration for backend integration

## Database Schema

Core tables (see `drizzle/schema.ts`):
- `users` — OAuth users with roles (user/admin)
- `leads` — Scraped/imported leads with scores and status
- `campaigns` — Email outreach campaigns
- `campaign_steps` — Multi-step follow-up sequences
- `email_logs` — Per-lead, per-step email tracking
- `campaign_leads` — Junction table with progress tracking
- `website_audits` — Async audit results

## Critical Notes for Agents

1. **Database connection is lazy**: `getDb()` returns null if `DATABASE_URL` is unset; code handles this gracefully.
2. **AI functions are gated**: All LLM calls go through `invokeLLM()` in `server/_core/llm.ts` with exponential backoff and retry logic.
3. **Auth context is tRPC-native**: `protectedProcedure` requires `ctx.user`; `publicProcedure` allows anonymous.
4. **Autopilot is idempotent**: The `launchAutopilot` mutation creates a full pipeline from scrape to first email — safe to retry because leads are tied to `userId` and `source`.
5. **Owner notifications**: `notifyOwner()` sends alerts on critical events (lead replies, campaign launches) via the notification system.
6. **Scheduled follow-ups**: The `/api/scheduled/followUp` endpoint is designed to be called by an external cron scheduler (e.g., Manus cron). It processes queued emails and advances campaign steps.
7. **Type safety**: Uses `zod` for tRPC input validation and Drizzle for database type safety. Never bypass validation layers.

## Common Patterns

- **tRPC router nesting**: All features are nested under domain routers (`leads`, `campaigns`, `emails`, `audit`, `dashboard`)
- **Database helpers**: `server/db.ts` exports typed helper functions for all CRUD operations
- **AI module**: `server/ai.ts` exports domain-specific AI functions (scrape, score, generate email, audit)
- **Error handling**: `shared/_core/errors.ts` defines unified error types

## Security & Compliance

- Session cookies use `__Host-` prefix for OAuth state (CSRF protection)
- JWT cookie is `httpOnly`, `secure`, `sameSite: "none"` (cross-domain auth)
- File uploads go through presigned S3 URLs — never accept raw file storage directly
- All API mutations require authentication (except OAuth callback flow)

## Build & Deploy

### Web
```bash
pnpm install
pnpm run build   # Vite frontend + esbuild backend
pnpm start       # Production server
```

### Mobile
```bash
cd mobile
npm install
npm start        # Expo dev server
npm run ios      # iOS simulator
npm run android  # Android emulator
npm run build:prod  # Production build (EAS)
```

Development:
```bash
pnpm dev         # tsx watch server + Vite HMR
```

See `docs/deployment.md` for full deployment instructions.
See `mobile/README.md` for mobile-specific documentation.
See `docs/architecture.md` for detailed system design.
See `docs/monetization.md` for pricing and tier documentation.
See `docs/api-reference.md` for API documentation.
