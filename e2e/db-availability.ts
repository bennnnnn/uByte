/**
 * Some E2E checks exercise endpoints that inherently need a working database
 * (DB health probe, leaderboard data, DB-backed rate limiting).
 *
 * CI's "Playwright E2E" job runs WITHOUT a database: the app uses the Neon
 * serverless (HTTP) driver, so a plain Postgres service container isn't enough.
 * In that mode the app must still serve every page (site settings, banner and
 * home popularity data degrade to defaults) — that is what most specs assert.
 *
 * To run the DB-dependent checks, point DATABASE_URL at a migrated database
 * (`npm run migrate`) for both `npm run build` and the test run, and set:
 *
 *   E2E_DATABASE_URL_AVAILABLE=1
 */
export const HAS_DB = !!process.env.E2E_DATABASE_URL_AVAILABLE;

export const NEEDS_DB_REASON =
  "needs a working database — set E2E_DATABASE_URL_AVAILABLE=1 (see e2e/db-availability.ts)";
