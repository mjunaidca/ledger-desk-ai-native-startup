-- Step 29: which worker made each model call, for what kind of work, over which data, and whether the call was handed
-- over from another model and why. Run after the three usage parts, in one transaction (src/db/dev-setup.ts PARTS).
-- Every column may be empty: calls made before this part have none, and the report says "not recorded" for them.
-- Run this part BEFORE deploying the Worker that writes these columns. If the Worker comes first, its usage rows wait
-- in the firm's coordinator and are written once the part is there.
ALTER TABLE usage
  ADD COLUMN worker          text CHECK (worker ~ '^[a-z][a-z0-9_-]{0,39}$'),
  ADD COLUMN worker_version  integer CHECK (worker_version > 0),
  ADD COLUMN activity        text CHECK (activity ~ '^[a-z][a-z0-9_]{0,39}$'),
  ADD COLUMN data_class      text CHECK (data_class IN ('public', 'customer-financial', 'personal')),
  -- Empty when the first choice answered.
  ADD COLUMN fallback_from   text,
  ADD COLUMN fallback_reason text,
  ADD CONSTRAINT usage_fallback_has_reason CHECK ((fallback_from IS NULL) = (fallback_reason IS NULL));

-- Assumed by Claude:
-- - The firm and client walls, the insert-only triggers and the report role's right on this table cover new columns too.
