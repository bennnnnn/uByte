-- Deleting a user who referred others failed with a foreign key violation on
-- referral_conversions.referrer_id (no ON DELETE behavior). Cascade removes
-- conversion rows when the referrer account is deleted.
--
-- Guarded: the referral program is retired and 031 drops this table; fresh
-- databases never had it. This file is re-run on every `npm run migrate`.

DO $$
BEGIN
  IF to_regclass('public.referral_conversions') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE referral_conversions DROP CONSTRAINT IF EXISTS referral_conversions_referrer_id_fkey';
    EXECUTE 'ALTER TABLE referral_conversions ADD CONSTRAINT referral_conversions_referrer_id_fkey FOREIGN KEY (referrer_id) REFERENCES users(id) ON DELETE CASCADE';
  END IF;
END;
$$;
