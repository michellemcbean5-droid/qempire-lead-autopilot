# Q-Empire Lead Autopilot

> AI-powered lead generation and outreach automation for the Q-Empire Automation Division.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## Overview

Q-Empire Lead Autopilot is a fullstack SaaS platform that automates the entire lead generation pipeline — from AI-powered lead scraping to personalized email outreach and campaign analytics. Built with TypeScript, React, and Drizzle ORM.

### Features

- **AI Lead Scraping** — Generate structured business leads from niche + industry input
- **AI Lead Scoring** — Hot / Warm / Cold classification with pipeline value estimation
- **Email Campaign Manager** — Multi-step follow-up sequences with custom templates
- **One-Click Autopilot** — Launch complete campaigns (scrape → score → email) in seconds
- **Campaign Analytics** — Track sent, opened, replied, and converted rates
- **Website Audit Tool** — Competitor analysis and strategic AI recommendations
- **Dark Cyberpunk UI** — Q-Empire branded dashboard with real-time metrics
- **Owner Notifications** — Instant alerts when leads reply or convert

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, Tailwind CSS, Wouter, tRPC Client |
| Backend | Express, tRPC v11, MySQL2 |
| Database | Drizzle ORM with MySQL |
| AI/LLM | Custom Forge API with retry logic |
| Auth | OAuth 2.0 (Manus) with session cookies |
| Storage | AWS S3 (presigned URLs) |
| Build | Vite (frontend) + esbuild (backend) |
| Testing | Vitest |

## Prerequisites

- [Node.js](https://nodejs.org/) 18+ (LTS recommended)
- [pnpm](https://pnpm.io/) 10+ (package manager)
- MySQL database (local or cloud)
- LLM API credentials (Forge-compatible endpoint)

## Installation

```bash
# Clone the repository
git clone https://github.com/qempire/qempire-lead-autopilot.git
cd qempire-lead-autopilot

# Install dependencies
pnpm install

# Configure environment variables
cp .env.example .env
# Edit .env with your database URL, JWT secret, and API keys
```

## Configuration

Create a `.env` file from `.env.example` and fill in the following:

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | MySQL connection string (e.g., `mysql://user:pass@localhost:3306/db`) | Yes |
| `JWT_SECRET` | Secret for signing session cookies | Yes |
| `OWNER_OPEN_ID` | OpenID of the admin user | Yes |
| `VITE_APP_ID` | Application identifier | Yes |
| `BUILT_IN_FORGE_API_URL` | LLM API base URL | Yes |
| `BUILT_IN_FORGE_API_KEY` | LLM API key | Yes |
| `OAUTH_SERVER_URL` | OAuth provider base URL | Yes |
| `PORT` | Server port (default: 3000) | No |

See `.env.example` for all available variables.

## Running the App

### Development

```bash
pnpm dev
```

This starts the Express server with `tsx watch` and Vite dev server with HMR. The app will be available at `http://localhost:3000` (or the next available port if 3000 is busy).

### Production

```bash
pnpm build
pnpm start
```

The build process:
1. Bundles the frontend with Vite into `dist/public/`
2. Bundles the backend with esbuild into `dist/`

### Database Migrations

```bash
pnpm db:push
```

This generates and applies Drizzle migrations using `drizzle-kit`.

## Testing

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm vitest
```

Tests are located in `server/**/*.test.ts` and use the tRPC `createCaller` pattern with mock authentication contexts.

### Test Coverage

- Auth flow (login, logout, session)
- Protected route authorization
- Dashboard and leads API endpoints

Add new tests following the existing patterns in `server/routers.test.ts`.

## Project Structure

```
qempire-lead-autopilot/
├── client/                 # React frontend
│   ├── src/
│   │   ├── pages/          # Route pages (Dashboard, Leads, Campaigns, etc.)
│   │   ├── components/     # Reusable UI components
│   │   ├── contexts/       # React contexts (Theme, etc.)
│   │   └── App.tsx         # Root router component
│   ├── index.html
│   └── public/             # Static assets
├── server/                 # Express + tRPC backend
│   ├── _core/              # Core modules (auth, db, llm, oauth, etc.)
│   ├── routers.ts          # tRPC app router (all API endpoints)
│   ├── db.ts               # Database helper functions
│   ├── ai.ts               # AI/LLM integration functions
│   ├── storage.ts          # File storage helpers
│   └── *.test.ts           # Unit tests
├── shared/                 # Shared types and constants
│   ├── types.ts
│   └── const.ts
├── drizzle/                # Database schema and migrations
│   ├── schema.ts           # Table definitions
│   └── migrations/         # SQL migration files
├── mobile/                 # React Native + Expo mobile app
│   ├── src/
│   │   ├── screens/        # 11 screens (Dashboard, Leads, Campaigns, etc.)
│   │   ├── store/          # Zustand stores (App, Data, AI)
│   │   ├── hooks/          # Custom hooks (IAP, AI, notifications, offline)
│   │   ├── components/     # Reusable components (AdBanner, etc.)
│   │   └── __tests__/      # Mobile unit tests
│   ├── App.tsx             # Root app with navigation
│   ├── config.ts           # Mobile app configuration
│   ├── app.json            # Expo configuration
│   ├── eas.json            # EAS build profiles
│   └── package.json        # Mobile dependencies
├── docs/                   # Documentation (architecture, deployment, API, monetization, competitor analysis, user simulation)
├── tests/                  # Additional test suites
├── references/             # Integration reference docs
├── .github/workflows/      # CI/CD pipelines (web + mobile)
└── package.json
```

## API Overview

The API is built with tRPC v11 and organized by domain:

| Router | Endpoints | Description |
|--------|-----------|-------------|
| `auth` | `me`, `logout` | Authentication state |
| `dashboard` | `stats` | High-level KPIs |
| `leads` | `list`, `getById`, `scrape`, `score`, `scoreAll`, `update`, `delete` | Lead management |
| `campaigns` | `list`, `create`, `update`, `addLeads`, `getSteps`, `addStep`, `generateEmails`, `launchAutopilot` | Campaign management |
| `emails` | `byCampaign`, `byLead`, `stats`, `markOpened`, `markReplied` | Email tracking |
| `audit` | `list`, `create`, `getById` | Website audits |

## Mobile App

The mobile app provides a complete native iOS/Android experience with offline support, push notifications, and AI-powered insights.

### Features
- **11 Screens**: Splash, Onboarding, Subscription, Dashboard, Leads, Campaigns, Analytics, AI Insights, Website Audit, Settings, WebView
- **Offline-First**: AsyncStorage caching, optimistic updates, sync queue
- **Push Notifications**: Real-time alerts via expo-notifications
- **AI Integration**: HuggingFace free API + local fallback algorithms
- **4-Tier Monetization**: Free (ad-supported), Basic ($29.99), Pro ($79.99), Elite ($199.99)
- **Promo Codes**: QEMPIRE50, GROWTH2024, ELITEVIP, STARTUP

### Running the Mobile App
```bash
cd mobile
npm install
npm start        # Expo dev server
npm run ios      # iOS simulator
npm run android  # Android emulator
```

### Building for Production
```bash
cd mobile
npm run build:dev      # Development build
npm run build:preview  # Preview build (internal distribution)
npm run build:prod     # Production build (App Store + Play Store)
```

See [mobile/README.md](mobile/README.md) for detailed mobile documentation.

## Deployment

### Requirements

- Node.js 18+ runtime
- MySQL 8.0+ database
- Environment variables configured

### Deploy Steps

1. Set all environment variables on your hosting platform
2. Run `pnpm install` and `pnpm build`
3. Run `pnpm db:push` to apply migrations
4. Start the server with `pnpm start`

See [docs/deployment.md](docs/deployment.md) for detailed deployment guides for common platforms (Railway, Render, VPS).

## CI/CD

GitHub Actions runs on every push and pull request to `main`:

- **Type Check**: `tsc --noEmit`
- **Build**: Vite + esbuild production build
- **Test**: Vitest test suite

See `.github/workflows/ci.yml` for details.

## Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on code style, testing, and pull requests.

## License

[MIT](LICENSE) — Q-Empire Automation Division

## Support

For questions or issues, contact the Q-Empire Automation team or open an issue in this repository.
