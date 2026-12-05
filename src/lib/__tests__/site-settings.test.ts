import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// Mock the DB client: each test decides whether the tagged-template query
// resolves with rows or throws (e.g. DB unreachable).
const mockQuery = vi.fn();
const mockGetSql = vi.fn(() => mockQuery);

vi.mock("../db/client", () => ({
  getSql: () => mockGetSql(),
}));

import {
  SITE_SETTING_DEFAULTS,
  __resetSiteSettingsStateForTests,
  getAllSiteSettings,
  getMaintenanceModeStatus,
  getSiteSetting,
  isFeatureEnabled,
} from "../db/site-settings";
import { getSiteBanner } from "../db/site-banner";

let errorSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
  mockQuery.mockReset();
  mockGetSql.mockReset();
  mockGetSql.mockImplementation(() => mockQuery);
  __resetSiteSettingsStateForTests();
  errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("site settings — DB healthy", () => {
  it("returns stored values merged over defaults", async () => {
    mockQuery.mockResolvedValue([{ key: "maintenance_mode", value: "1" }]);
    expect(await getMaintenanceModeStatus()).toBe(true);
    expect(await getSiteSetting("max_ai_calls_per_day")).toBe("200");
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it("caches successful reads for 60s", async () => {
    mockQuery.mockResolvedValue([]);
    await getSiteSetting("ai_enabled");
    await getSiteSetting("ai_enabled");
    expect(mockQuery).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(61_000);
    await getSiteSetting("ai_enabled");
    expect(mockQuery).toHaveBeenCalledTimes(2);
  });
});

describe("site settings — DB unavailable", () => {
  it("falls back to defaults (maintenance off) when the query throws", async () => {
    mockQuery.mockRejectedValue(new Error("connect ECONNREFUSED 127.0.0.1:5432"));
    expect(await getMaintenanceModeStatus()).toBe(false);
    expect(await isFeatureEnabled("registration_open")).toBe(true);
    expect(await getSiteSetting("max_ai_calls_per_day")).toBe(SITE_SETTING_DEFAULTS.max_ai_calls_per_day);
  });

  it("falls back to defaults when getSql itself throws (DATABASE_URL missing)", async () => {
    mockGetSql.mockImplementation(() => {
      throw new Error("DATABASE_URL environment variable is not set");
    });
    expect(await getMaintenanceModeStatus()).toBe(false);
  });

  it("falls back to defaults when the query hangs", async () => {
    mockQuery.mockReturnValue(new Promise(() => {}));
    const p = getMaintenanceModeStatus();
    await vi.advanceTimersByTimeAsync(3_000);
    expect(await p).toBe(false);
    expect(errorSpy).toHaveBeenCalledTimes(1);
  });

  it("logs the failure only once while the DB stays down", async () => {
    mockQuery.mockRejectedValue(new Error("down"));
    for (let i = 0; i < 5; i++) {
      await getMaintenanceModeStatus();
      vi.advanceTimersByTime(11_000); // expire the short fallback cache each time
    }
    expect(mockQuery).toHaveBeenCalledTimes(5);
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(String(errorSpy.mock.calls[0][0])).toMatch(/site-settings/);
  });

  it("caches the fallback only briefly and recovers once the DB is back", async () => {
    mockQuery.mockRejectedValueOnce(new Error("down"));
    expect(await getMaintenanceModeStatus()).toBe(false);

    // Within the fallback window: no new query.
    mockQuery.mockResolvedValue([{ key: "maintenance_mode", value: "1" }]);
    vi.advanceTimersByTime(5_000);
    expect(await getMaintenanceModeStatus()).toBe(false);
    expect(mockQuery).toHaveBeenCalledTimes(1);

    // After ~10s the real value is picked up.
    vi.advanceTimersByTime(6_000);
    expect(await getMaintenanceModeStatus()).toBe(true);
    expect(mockQuery).toHaveBeenCalledTimes(2);
  });

  it("dedupes concurrent loads into a single query", async () => {
    mockQuery.mockRejectedValue(new Error("down"));
    const results = await Promise.all([
      getMaintenanceModeStatus(),
      getMaintenanceModeStatus(),
      getMaintenanceModeStatus(),
    ]);
    expect(results).toEqual([false, false, false]);
    expect(mockQuery).toHaveBeenCalledTimes(1);
  });

  it("getAllSiteSettings (admin) is strict and does not return a cached fallback", async () => {
    mockQuery.mockRejectedValue(new Error("down"));
    await getMaintenanceModeStatus(); // populates fallback cache
    await expect(getAllSiteSettings()).rejects.toThrow("down");
  });
});

describe("site banner — DB unavailable", () => {
  it("returns a disabled banner instead of throwing", async () => {
    mockQuery.mockRejectedValue(new Error("down"));
    const banner = await getSiteBanner();
    expect(banner.enabled).toBe(false);
    expect(banner.message).toBe("");
  });
});
