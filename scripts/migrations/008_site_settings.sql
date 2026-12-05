-- Key-value store for admin-configurable site settings (pricing, feature flags, etc.)
-- Safe to run multiple times.

CREATE TABLE IF NOT EXISTS site_settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- (Pricing seeds removed: uByte is free. Old keys are deleted in 031.)
