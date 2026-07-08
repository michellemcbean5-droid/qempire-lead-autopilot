# Getting Started

Welcome to **Q-Empire Lead Autopilot**! This guide will help you set up the project locally and run your first lead generation campaign.

## Prerequisites

Before you begin, ensure you have:

- [Node.js](https://nodejs.org/) 18 or later (LTS recommended)
- [pnpm](https://pnpm.io/) 10 or later
- A MySQL database (local or hosted)
- API credentials for the LLM provider (Forge-compatible)

## Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/qempire/qempire-lead-autopilot.git
cd qempire-lead-autopilot
```

### 2. Install Dependencies

```bash
pnpm install
```

This installs all frontend and backend dependencies, including patched packages.

### 3. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and fill in the required values. At minimum, you need:

```env
DATABASE_URL=mysql://username:password@localhost:3306/qempire_leads
JWT_SECRET=your-super-secret-jwt-key
OWNER_OPEN_ID=your-admin-openid
VITE_APP_ID=qempire-lead-autopilot
BUILT_IN_FORGE_API_URL=https://forge.manus.im
BUILT_IN_FORGE_API_KEY=your-api-key
OAUTH_SERVER_URL=https://your-oauth-provider.com
```

### 4. Set Up the Database

```bash
pnpm db:push
```

This generates and applies all Drizzle ORM migrations.

### 5. Start the Development Server

```bash
pnpm dev
```

The app will be available at `http://localhost:3000`.

## Your First Lead Campaign

1. **Log in** via the OAuth provider (Manus)
2. **Navigate to Autopilot** from the sidebar
3. **Enter a niche and industry** (e.g., "SaaS" + "Technology")
4. **Name your campaign** (e.g., "Q1 SaaS Outreach")
5. **Click "Launch Autopilot"**

The system will:
- Scrape 10 AI-generated leads
- Score each lead (Hot/Warm/Cold)
- Create a campaign with 3 follow-up steps
- Send the first personalized email to all leads

## Development Tips

### Frontend

- Frontend code lives in `client/src/`
- Pages are in `client/src/pages/`
- Components are in `client/src/components/`
- The router uses [Wouter](https://github.com/molefrog/wouter) (lightweight React router)
- Tailwind CSS classes are used for styling

### Backend

- Backend code lives in `server/`
- API endpoints are defined in `server/routers.ts` using tRPC
- Database helpers are in `server/db.ts`
- AI functions are in `server/ai.ts`
- Core utilities are in `server/_core/`

### Testing

```bash
# Run all tests
pnpm test

# Watch mode
pnpm vitest

# Add new tests in server/**/*.test.ts or tests/**/*.test.ts
```

### Common Commands

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development server |
| `pnpm build` | Build for production |
| `pnpm start` | Start production server |
| `pnpm check` | TypeScript type check |
| `pnpm test` | Run all tests |
| `pnpm db:push` | Generate and run DB migrations |
| `pnpm format` | Format code with Prettier |

## Troubleshooting

### Port Already in Use

The server automatically finds the next available port starting from `3000`. Check the console output for the actual port.

### Database Connection Errors

Ensure `DATABASE_URL` is correct and the MySQL server is running. The app handles missing database connections gracefully but features requiring DB will be unavailable.

### LLM API Errors

Verify `BUILT_IN_FORGE_API_URL` and `BUILT_IN_FORGE_API_KEY` are set correctly. The LLM module has built-in retry logic with exponential backoff.

### OAuth Login Issues

Ensure `OAUTH_SERVER_URL` and `OWNER_OPEN_ID` are configured. The OAuth flow requires a valid callback URL registered with your provider.

## Next Steps

- Read [architecture.md](architecture.md) to understand the system design
- Read [deployment.md](deployment.md) to deploy to production
- Explore `server/routers.ts` to see all available API endpoints
- Check `references/` for integration-specific documentation
