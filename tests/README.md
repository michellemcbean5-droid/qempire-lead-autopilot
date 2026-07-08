# Test Suites

This directory contains additional test suites beyond the core `server/**/*.test.ts` tests.

## Structure

```
tests/
├── README.md
├── unit/                    # Unit tests (no external dependencies)
│   └── example.test.ts
└── integration/             # Integration tests (with database or API)
    └── health.test.ts
```

## Running Tests

All tests are run with Vitest:

```bash
# Run all tests (including server/ and tests/)
pnpm test

# Watch mode
pnpm vitest

# Run with coverage
pnpm vitest --coverage
```

## Test Configuration

See `vitest.config.ts` for the test configuration. The current setup:

- Environment: Node.js
- Test files: `server/**/*.test.ts`, `server/**/*.spec.ts`
- Aliases: `@/` → `client/src`, `@shared` → `shared`, `@assets` → `attached_assets`

## Writing Tests

Follow the existing patterns in `server/routers.test.ts`:

1. Use `vitest` imports (`describe`, `it`, `expect`, `vi`)
2. Create mock tRPC contexts for auth tests
3. Use `appRouter.createCaller(ctx)` to test endpoints directly
4. Group related tests with `describe` blocks

### Example: Testing a Protected Route

```typescript
import { describe, expect, it } from "vitest";
import { appRouter } from "../server/routers";
import type { TrpcContext } from "../server/_core/context";

function createUnauthContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as TrpcContext["res"],
  };
}

describe("auth guards", () => {
  it("rejects unauthenticated requests", async () => {
    const ctx = createUnauthContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.dashboard.stats()).rejects.toThrow();
  });
});
```
