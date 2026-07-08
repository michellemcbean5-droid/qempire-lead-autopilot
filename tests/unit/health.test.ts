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

describe("API Health Checks", () => {
  it("appRouter is defined and has expected routers", () => {
    expect(appRouter).toBeDefined();
    expect(appRouter._def.procedures).toHaveProperty("system");
    expect(appRouter._def.procedures).toHaveProperty("auth");
    expect(appRouter._def.procedures).toHaveProperty("dashboard");
    expect(appRouter._def.procedures).toHaveProperty("leads");
    expect(appRouter._def.procedures).toHaveProperty("campaigns");
    expect(appRouter._def.procedures).toHaveProperty("emails");
    expect(appRouter._def.procedures).toHaveProperty("audit");
  });

  it("auth.me returns null for unauthenticated users", async () => {
    const ctx = createUnauthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.me();
    expect(result).toBeNull();
  });

  it("auth.logout returns success even when unauthenticated", async () => {
    const ctx = createUnauthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result).toEqual({ success: true });
  });
});
