# AGENTS.md — Q-Empire Lead Autopilot

## Project Identity

**Q-Empire Lead Autopilot** is a fullstack AI-powered lead generation and outreach automation platform built for the Q-Empire Automation Division. It enables users to scrape leads, score them with AI, generate personalized outreach emails, and launch multi-step email campaigns — all from a single dashboard.

## Architecture Overview

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 19 + Vite + Tailwind CSS + Wouter | Client-side SPA with dark cyberpunk UI |
| Backend | Express + tRPC (v11) | Type-safe API with context-based auth |
| Database | MySQL2 + Drizzle ORM | Relational data with typed migrations |
| AI/LLM | Custom Forge API integration | Lead scraping, scoring, email generation, audits |
| Auth | OAuth 2.0 (Manus) | Session-based authentication via cookies |
| Storage | AWS S3 (presigned URLs) | File uploads and asset storage |

## Key Directories

- `client/` — React frontend (pages, components, hooks, contexts)
- `server/` — Express + tRPC backend (`routers.ts`, `db.ts`, `ai.ts`, `_core/`)
- `shared/` — TypeScript types and constants shared between client and server
- `drizzle/` — Database schema and migrations
- `patches/` — pnpm patch overrides (e.g., wouter)
- `references/` — Integration docs (data API, file storage, LLM, OAuth, etc.)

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

```bash
pnpm install
pnpm run build   # Vite frontend + esbuild backend
pnpm start       # Production server
```

Development:
```bash
pnpm dev         # tsx watch server + Vite HMR
```

See `docs/deployment.md` for full deployment instructions.
