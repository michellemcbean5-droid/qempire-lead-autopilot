# Architecture

This document describes the architecture of Q-Empire Lead Autopilot, including system design, data flow, and key technical decisions.

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Client (Browser)                      │
│  React 19 + Vite + Tailwind CSS + Wouter + tRPC Client     │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                        Express Server                        │
│  • tRPC API (/api/trpc)                                    │
│  • OAuth Routes (/auth/*)                                  │
│  • Scheduled Cron (/api/scheduled/followUp)                │
│  • Static File Serving (production)                        │
└─────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┼───────────────┐
              ▼               ▼               ▼
        ┌─────────┐   ┌──────────┐   ┌────────────┐
        │  MySQL   │   │   LLM    │   │    S3      │
        │ (Drizzle)│   │ (Forge)  │   │ (Presigned) │
        └─────────┘   └──────────┘   └────────────┘
```

## Frontend Architecture

### Routing

The app uses [Wouter](https://github.com/molefrog/wouter) for client-side routing with a hash-based or path-based approach. Routes are defined in `client/src/App.tsx`:

| Route | Page | Description |
|-------|------|-------------|
| `/` | Home | Landing page |
| `/dashboard` | Dashboard | KPI overview |
| `/leads` | Leads | Lead management table |
| `/campaigns` | Campaigns | Campaign list |
| `/campaigns/:id` | CampaignDetail | Single campaign view |
| `/autopilot` | Autopilot | One-click launch |
| `/audit` | Audit | Website audit tool |
| `/analytics` | Analytics | Campaign analytics |

### State Management

- **Server State**: TanStack Query (React Query) via tRPC integration
- **Client State**: React hooks and context (ThemeContext)
- **URL State**: Wouter route parameters

### UI Components

Built on top of Radix UI primitives with Tailwind CSS styling:
- Tables with filters, sorting, and pagination
- Forms with React Hook Form + Zod validation
- Charts with Recharts for analytics
- Toast notifications with Sonner

### Styling

- Dark theme default via `next-themes`
- Q-Empire brand palette: Deep Obsidian, Royal Blue, Electric Purple, Neon Aqua, Warm Gold
- Google Fonts: Inter + Space Grotesk
- Tailwind CSS v4 with custom theme extensions

## Backend Architecture

### API Layer (tRPC v11)

The entire API is defined in `server/routers.ts` using tRPC v11 with a unified router pattern:

```typescript
export const appRouter = router({
  system: systemRouter,
  auth: router({ me: ..., logout: ... }),
  dashboard: router({ stats: ... }),
  leads: router({ list: ..., scrape: ..., score: ... }),
  campaigns: router({ list: ..., create: ..., launchAutopilot: ... }),
  emails: router({ byCampaign: ..., markOpened: ... }),
  audit: router({ list: ..., create: ... }),
});
```

#### Procedure Types

- `publicProcedure` — No auth required
- `protectedProcedure` — Requires `ctx.user` (enforced via middleware)

### Context Creation

The tRPC context (`server/_core/context.ts`) is built from the Express request/response and includes:
- Authenticated user (from JWT cookie)
- Express request and response objects
- Cookie helpers for session management

### Authentication Flow

1. User initiates OAuth login via OAuth provider
2. Provider redirects to `/auth/callback` with authorization code
3. Server exchanges code for access token + user info
4. User is upserted into `users` table
5. JWT session cookie is set with `httpOnly`, `secure`, `sameSite: "none"`
6. `__Host-oauth_state` cookie validates CSRF

### Database Layer

**Drizzle ORM** with MySQL2 driver provides type-safe database access.

Key design patterns:
- **Lazy connection**: `getDb()` connects on first use, returns null if URL is missing
- **Helper functions**: `server/db.ts` exports typed CRUD functions for each table
- **Schema-driven**: `drizzle/schema.ts` defines tables with type inference
- **Migrations**: `drizzle-kit` generates SQL migrations in `drizzle/`

#### Database Schema

```
users
├── id, openId, name, email, role, createdAt, updatedAt, lastSignedIn

leads
├── id, userId, name, email, company, website, role, industry, niche
├── score (hot/warm/cold), scoreSummary, pipelineValue, status, source, notes

campaigns
├── id, userId, name, status (draft/active/paused/completed)
├── niche, industry, totalLeads, emailsSent, emailsOpened, emailsReplied, conversions

campaign_steps
├── id, campaignId, stepNumber, subject, bodyTemplate, delayHours

email_logs
├── id, campaignId, leadId, stepNumber, subject, body, status
├── sentAt, openedAt, repliedAt

campaign_leads
├── id, campaignId, leadId, currentStep, lastEmailSentAt, status

website_audits
├── id, userId, targetUrl, competitors, auditResult, strategicPlan, status
```

### AI/LLM Integration

All LLM calls go through `server/_core/llm.ts`:

- **Exponential backoff**: Up to 4 retries with jitter
- **Response normalization**: Handles string/array content parts
- **JSON Schema enforcement**: Structured output via `response_format`

Domain AI functions in `server/ai.ts`:
- `scrapeLeadsWithAI(niche, industry)` → generates 10 structured leads
- `scoreLeadWithAI(lead)` → returns { score, summary, pipelineValue }
- `generateEmailWithAI(lead, stepNumber, totalSteps)` → { subject, body }
- `auditWebsiteWithAI(url, competitors)` → { auditResult, strategicPlan }

### File Storage

AWS S3 via presigned URLs (`server/storage.ts`):
- Client requests upload URL from server
- Server generates presigned S3 PUT URL
- Client uploads directly to S3
- Server validates and records the file reference

### Scheduled Jobs

The `/api/scheduled/followUp` endpoint (`server/scheduledFollowUp.ts`) is designed for external cron triggers:

1. Fetches queued emails from `email_logs`
2. Processes follow-up logic based on campaign steps and delays
3. Advances lead progress in `campaign_leads`
4. Marks emails as sent and updates campaign stats

**Note**: This endpoint should be called by an external scheduler (e.g., Manus cron, GitHub Actions cron, or a dedicated cron service).

## Data Flow

### Lead Generation Pipeline

```
User Input (niche, industry)
    ↓
scrapeLeadsWithAI() → LLM generates leads
    ↓
createLeadsBulk() → Store in leads table
    ↓
scoreLeadWithAI() → LLM scores each lead
    ↓
updateLead() → Store score, summary, pipelineValue
    ↓
User adds leads to campaign → campaign_leads table
    ↓
generateEmailWithAI() → Create personalized emails
    ↓
createEmailLog() → Queue emails in email_logs
    ↓
Scheduled follow-up → Send emails, track opens/replies
```

### Autopilot Pipeline

```
User clicks "Launch Autopilot"
    ↓
1. Scrape leads (same as above)
2. Score all new leads (same as above)
3. Create campaign in campaigns table
4. Create campaign steps (default 3 steps)
5. Add leads to campaign_leads
6. Generate and send first emails
7. Update campaign stats
8. Notify owner via notification system
```

## Security Considerations

1. **CSRF Protection**: OAuth state uses `__Host-` prefixed cookies
2. **Session Security**: JWT cookies are `httpOnly`, `secure`, `sameSite: "none"`
3. **Input Validation**: All tRPC inputs validated with Zod schemas
4. **File Uploads**: Direct-to-S3 via presigned URLs (no server file storage)
5. **Auth Middleware**: `protectedProcedure` rejects all unauthenticated requests

## Performance Considerations

1. **Lazy DB Connection**: Server starts without requiring DB to be available
2. **Connection Pooling**: MySQL2 handles connection pooling automatically
3. **AI Retry Logic**: Exponential backoff prevents API rate limit exhaustion
4. **Build Optimization**: Vite splits chunks, esbuild bundles backend for fast cold starts
5. **Port Flexibility**: Auto-detects available ports starting from 3000

## Technology Decisions

| Decision | Rationale |
|----------|-----------|
| tRPC over REST | End-to-end type safety, no code generation needed |
| Drizzle over Prisma | Lightweight, SQL-like syntax, no binary deps |
| Wouter over React Router | Smaller bundle, simpler API for this use case |
| MySQL over PostgreSQL | Team familiarity, cloud hosting availability |
| Vite + esbuild over Next.js | Full control over SPA + API separation |
| OAuth over JWT local | Delegated auth to trusted identity provider |
