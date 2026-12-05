import { test, expect } from "@playwright/test";
import { HAS_DB, NEEDS_DB_REASON } from "./db-availability";

/**
 * API smoke tests — verify critical endpoints return expected status codes
 * without needing a real user session.
 */
test.describe("API health checks", () => {
  test("health endpoint returns 200", async ({ request }) => {
    test.skip(!HAS_DB, NEEDS_DB_REASON);
    const res = await request.get("/api/health");
    expect(res.status()).toBe(200);
    expect(await res.json()).toMatchObject({ status: "ok", db: "ok" });
  });

  test("health endpoint reports degraded (503) when the DB is unavailable", async ({ request }) => {
    test.skip(HAS_DB, "only meaningful when running without a database");
    const res = await request.get("/api/health");
    expect(res.status()).toBe(503);
    expect(await res.json()).toMatchObject({ status: "degraded", db: "error" });
  });

  test("public stats endpoint returns 200", async ({ request }) => {
    const res = await request.get("/api/stats/public");
    expect(res.status()).toBe(200);
  });

  test("leaderboard API returns 200", async ({ request }) => {
    // Needs the DB for both the leaderboard query and the (fail-closed) rate limiter.
    test.skip(!HAS_DB, NEEDS_DB_REASON);
    const res = await request.get("/api/leaderboard");
    expect(res.status()).toBe(200);
  });

  test("home popular content returns 200", async ({ request }) => {
    const res = await request.get("/api/home-popular");
    expect(res.status()).toBe(200);
    const body = await res.json();
    // Falls back to the static language list when there is no popularity data / DB.
    expect(Array.isArray(body.popularLanguages)).toBe(true);
    expect(body.popularLanguages.length).toBeGreaterThan(0);
    expect(Array.isArray(body.popularTutorials)).toBe(true);
  });

  test("site settings returns 200", async ({ request }) => {
    const res = await request.get("/api/site-settings");
    expect(res.status()).toBe(200);
  });

  test("auth /me returns no user when not logged in", async ({ request }) => {
    // /api/auth/me is polled by AuthProvider, so it answers 200 { user: null }
    // for anonymous visitors rather than 401.
    const res = await request.get("/api/auth/me");
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual({ user: null });
  });

  test("protected progress API rejects requests without a CSRF token (403)", async ({ request }) => {
    const res = await request.post("/api/progress", {
      data: { slug: "test", completed: true, lang: "go" },
    });
    expect(res.status()).toBe(403);
  });

  test("protected progress API returns 401", async ({ request }) => {
    // Pass the double-submit CSRF check so the request reaches the auth check.
    const csrf = "e2e-csrf-token";
    const res = await request.post("/api/progress", {
      data: { slug: "test", completed: true, lang: "go" },
      headers: { cookie: `csrf_token=${csrf}`, "x-csrf-token": csrf },
    });
    expect(res.status()).toBe(401);
  });

  test("admin API returns 401 without auth", async ({ request }) => {
    const res = await request.get("/api/admin/stats");
    expect(res.status()).toBe(401);
  });

});
