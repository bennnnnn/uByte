import { getSql } from "./client";

/** How long a successful DB read is cached. */
const CACHE_TTL_MS = 60_000;
/**
 * How long the defaults are cached after a failed DB read. Kept short so the
 * site picks up real settings again quickly once the database recovers, while
 * still preventing every request from hammering (and waiting on) a dead DB.
 */
const FALLBACK_TTL_MS = 10_000;
/** Upper bound on how long a request (incl. edge middleware) waits for settings. */
const LOAD_TIMEOUT_MS = 3_000;

let _cache: Record<string, string> | null = null;
let _cacheAt = 0;
let _cacheTtl = CACHE_TTL_MS;
/** True while `_cache` holds defaults because the DB read failed. */
let _cacheIsFallback = false;
/** In-flight fail-safe load, shared by concurrent callers. */
let _inflight: Promise<Record<string, string>> | null = null;
/** True once a failure has been logged; reset on the next successful read. */
let _failureLogged = false;

export const SITE_SETTING_DEFAULTS: Record<string, string> = {
  // Numeric
  max_ai_calls_per_day: "200",
  // Feature flags (1 = enabled, 0 = disabled)
  registration_open:            "1",
  maintenance_mode:             "0",
  ai_enabled:                   "1",
};

// Keep backward-compat alias
const DEFAULTS = SITE_SETTING_DEFAULTS;

function cacheIsFresh(now: number): boolean {
  return _cache !== null && now - _cacheAt < _cacheTtl;
}

function setCache(map: Record<string, string>, ttl: number, isFallback: boolean): void {
  _cache = map;
  _cacheAt = Date.now();
  _cacheTtl = ttl;
  _cacheIsFallback = isFallback;
}

/** Read all settings from the DB (defaults filled in). Throws on DB errors. */
async function fetchFromDb(): Promise<Record<string, string>> {
  const sql = getSql();
  const rows = await sql`SELECT key, value FROM site_settings`;
  const map: Record<string, string> = { ...DEFAULTS };
  for (const r of rows as { key: string; value: string }[]) {
    map[r.key] = r.value;
  }
  return map;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`site_settings query timed out after ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/**
 * Fail-safe loader used on hot paths (middleware, feature flags).
 *
 * Never throws: if the database is unreachable or the query fails, it logs
 * once (until the next successful read) and returns SITE_SETTING_DEFAULTS —
 * i.e. maintenance mode OFF — cached for FALLBACK_TTL_MS. A DB outage must
 * not take down every page via the middleware maintenance check.
 */
async function loadAll(): Promise<Record<string, string>> {
  if (cacheIsFresh(Date.now())) return _cache!;
  if (_inflight) return _inflight;

  _inflight = (async () => {
    try {
      const map = await withTimeout(fetchFromDb(), LOAD_TIMEOUT_MS);
      setCache(map, CACHE_TTL_MS, false);
      if (_failureLogged) {
        console.info("[site-settings] database reachable again; using stored settings");
        _failureLogged = false;
      }
      return map;
    } catch (err) {
      if (!_failureLogged) {
        _failureLogged = true;
        console.error(
          `[site-settings] failed to load site_settings; falling back to defaults (maintenance off) for ${FALLBACK_TTL_MS / 1000}s. Further failures are suppressed until the DB recovers.`,
          err
        );
      }
      const fallback = { ...DEFAULTS };
      setCache(fallback, FALLBACK_TTL_MS, true);
      return fallback;
    } finally {
      _inflight = null;
    }
  })();
  return _inflight;
}

/** Invalidate the in-memory cache (call after admin updates). */
export function invalidateSiteSettingsCache(): void {
  _cache = null;
  _cacheAt = 0;
  _cacheTtl = CACHE_TTL_MS;
  _cacheIsFallback = false;
}

/** Test-only: reset all module state (cache, failure logging). */
export function __resetSiteSettingsStateForTests(): void {
  invalidateSiteSettingsCache();
  _inflight = null;
  _failureLogged = false;
}

/** Get a single site setting by key. Never throws; falls back to defaults if the DB is down. */
export async function getSiteSetting(key: string): Promise<string> {
  const all = await loadAll();
  return all[key] ?? DEFAULTS[key] ?? "";
}

/**
 * Get all site settings as a map. Unlike getSiteSetting, this is strict: it
 * throws if the DB can't be read (and ignores a cached fallback) so the admin
 * settings screen never shows — and then saves back — defaults that don't
 * reflect what is actually stored.
 */
export async function getAllSiteSettings(): Promise<Record<string, string>> {
  if (cacheIsFresh(Date.now()) && !_cacheIsFallback) return _cache!;
  const map = await fetchFromDb();
  setCache(map, CACHE_TTL_MS, false);
  _failureLogged = false;
  return map;
}

/** Set one or more site settings in a single batched upsert. */
export async function setSiteSettings(
  updates: Record<string, string>
): Promise<void> {
  const entries = Object.entries(updates);
  if (entries.length === 0) return;

  const sql = getSql();
  const keys   = entries.map(([k]) => k);
  const values = entries.map(([, v]) => v);
  await sql`
    INSERT INTO site_settings (key, value, updated_at)
    SELECT unnest(${keys}::text[]), unnest(${values}::text[]), NOW()
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
  `;
  invalidateSiteSettingsCache();
}

// ─── Typed helpers ──────────────────────────────────────────────────────────

export async function getMaxAiCallsPerDay(): Promise<number> {
  const v = await getSiteSetting("max_ai_calls_per_day");
  const n = parseInt(v, 10);
  return isNaN(n) || n < 1 ? 200 : n;
}

/** Returns true if the feature flag is enabled (value = "1"). */
export async function isFeatureEnabled(key: string): Promise<boolean> {
  const v = await getSiteSetting(key);
  return v === "1";
}

/**
 * Maintenance flag — uses the same 60s in-memory cache as other site settings
 * (edge-friendly). Never throws: if the DB is unavailable this reports
 * maintenance OFF so the site keeps serving pages.
 */
export async function getMaintenanceModeStatus(): Promise<boolean> {
  return isFeatureEnabled("maintenance_mode");
}
