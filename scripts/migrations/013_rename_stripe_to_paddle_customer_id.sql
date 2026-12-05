-- Rename the legacy stripe_customer_id column to paddle_customer_id.
-- This column has always stored the Paddle customer ID (ctm_...) despite the name.
-- Safe to run multiple times: checks if the column already has the new name.

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users'
      AND column_name = 'stripe_customer_id'
  ) THEN
    ALTER TABLE users RENAME COLUMN stripe_customer_id TO paddle_customer_id;
    RAISE NOTICE 'Renamed stripe_customer_id to paddle_customer_id';
  ELSE
    RAISE NOTICE 'Column paddle_customer_id already exists, skipping rename';
  END IF;
END;
$$;

-- Index on paddle_customer_id (created here, after the rename). Guarded because
-- migration 031 drops the column; this file is re-run on every `npm run migrate`.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'paddle_customer_id'
  ) THEN
    EXECUTE 'CREATE INDEX IF NOT EXISTS idx_users_paddle_customer ON users(paddle_customer_id) WHERE paddle_customer_id IS NOT NULL';
  END IF;
END;
$$;
