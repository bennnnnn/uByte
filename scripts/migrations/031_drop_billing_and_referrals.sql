-- Migration 031: uByte is free — drop leftover billing (Stripe/Paddle) and
-- referral-program schema. No application code reads or writes any of these.
--
-- ⚠️ Destructive: permanently deletes users.plan / paddle_customer_id /
-- subscription_expires_at values and the billing/referral tables below.
-- Export anything you must keep (e.g. for tax records) before running
-- `npm run migrate` against production.
--
-- Idempotent: every statement uses IF EXISTS, so re-runs are no-ops.

ALTER TABLE users DROP COLUMN IF EXISTS plan;
ALTER TABLE users DROP COLUMN IF EXISTS paddle_customer_id;
ALTER TABLE users DROP COLUMN IF EXISTS subscription_expires_at;

DROP TABLE IF EXISTS subscriptions;
DROP TABLE IF EXISTS subscription_events;
DROP TABLE IF EXISTS paddle_webhook_events;
DROP TABLE IF EXISTS referral_conversions;
DROP TABLE IF EXISTS referral_codes;

DELETE FROM site_settings
WHERE key IN ('monthly_price_cents', 'yearly_price_cents', 'referral_enabled', 'pro_features_enabled');
