-- Step 44: why the privacy filter stopped a lesson. On staging a release failed with "1 lesson held something the filter would
-- hide" and nothing said what, so the cause had to be guessed. Now the place and the kind are kept (src/learning/read-back.ts
-- makes them), and only from a fixed list, so no word of a line or a person can be written here.
DO $$
DECLARE
  t text;
  allowed text[] := ARRAY(SELECT p || ': ' || k FROM unnest(ARRAY['name', 'account', 'sentence']) p,
    unnest(ARRAY['account_number', 'private_address', 'private_date', 'private_email', 'private_person', 'private_phone', 'private_url', 'secret']) k);
BEGIN
  FOREACH t IN ARRAY ARRAY['lesson_gate_reports', 'release_checks'] LOOP
    EXECUTE format('ALTER TABLE %I ADD COLUMN hidden_why text[] NOT NULL DEFAULT ''{}''', t);
    EXECUTE format('ALTER TABLE %I ADD CONSTRAINT %I CHECK (hidden_why <@ %L::text[])', t, t || '_why_is_no_word', allowed);
    -- What the filter would hide is never passed on.
    EXECUTE format('ALTER TABLE %I ADD CONSTRAINT %I CHECK (cardinality(hidden_why) = 0 OR %s)', t, t || '_why_is_no_pass',
      CASE t WHEN 'release_checks' THEN 'unclean > 0' ELSE 'result = ''rejected''' END);
  END LOOP;
END $$;

-- Assumed by Claude:
-- - None.
