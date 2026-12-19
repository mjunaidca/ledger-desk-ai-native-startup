-- Step 25, second part: what the founder's measures of 19 December 2026 need (venture/docs/metrics.md and the
-- decision log). The first part (src/usage/schema.sql) is already on the dev branch, so these changes are a part of
-- their own, run after it, in one transaction.
--
--   door_firms.student_or_friend  The founder's mark on a firm run by their students or friends. Those firms stay in
--                                 the totals, and the weekly report shows the totals without them too. Set only by the
--                                 founder (scripts/founder-marks.sh, as the database's owner); the Worker's role reads
--                                 the firm record and cannot change it. The report reads it each time it runs, so a firm
--                                 marked late is left out of its past weeks too.
--   usage_nudges                  One row each time the founder chases a firm: the firm and the time, nothing else.
--                                 Day 30 counts month two only when no nudge is recorded between the start of month one
--                                 and the start of month two. Written only by the founder; the Worker cannot read it.
--   usage_jobs.started_by         A month close only: 'person' (someone at the firm started it) or 'system' (the
--                                 schedule, or a message from outside). Day 30 counts month two only when a person
--                                 started it. Null on other jobs, and on months written before this part.
--   usage_job_entries.proposed_at When the entry was proposed, for Day 7: entries in both days 1 to 7 and days 8 to 14
--                                 from the firm's first job. Null on rows written before this part.

-- ----- students' and friends' firms -----

ALTER TABLE door_firms ADD COLUMN student_or_friend boolean NOT NULL DEFAULT false;
-- The report's role reads the firm's ID and this mark, for every firm, and nothing else of the firm record.
GRANT SELECT (firm_id, student_or_friend) ON door_firms TO usage_reporter;
CREATE POLICY usage_report_reads_marks ON door_firms FOR SELECT TO usage_reporter USING (true);

-- ----- who started a month, and when an entry was proposed -----

ALTER TABLE usage_jobs ADD COLUMN started_by text
  CONSTRAINT usage_jobs_started_by CHECK (started_by IS NULL OR (kind = 'month_close' AND started_by IN ('person', 'system')));
ALTER TABLE usage_job_entries ADD COLUMN proposed_at timestamptz;

-- ----- the founder's nudges -----

CREATE TABLE usage_nudges (
  firm_id    text NOT NULL,
  -- When the founder chased the firm. A nudge recorded twice is one row.
  nudged_at  timestamptz NOT NULL,
  written_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (firm_id, nudged_at)
);
CREATE TRIGGER usage_nudges_no_change BEFORE UPDATE OR DELETE ON usage_nudges FOR EACH ROW EXECUTE FUNCTION usage_refuse_change();
CREATE TRIGGER usage_nudges_no_truncate BEFORE TRUNCATE ON usage_nudges FOR EACH STATEMENT EXECUTE FUNCTION usage_refuse_change();
ALTER TABLE usage_nudges ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_nudges FORCE ROW LEVEL SECURITY;
-- A nudge names no client, so the wall is the firm's alone.
CREATE POLICY usage_walls ON usage_nudges
  USING (firm_id = current_setting('app.firm_id', true))
  WITH CHECK (firm_id = current_setting('app.firm_id', true));
CREATE POLICY usage_report_reads ON usage_nudges FOR SELECT TO usage_reporter USING (true);
-- No grant to ledger_app: the Worker never reads or writes a nudge. The owner (the founder's script) writes them.
-- The last statement is the part's marker (src/db/dev-setup.ts).
GRANT SELECT ON usage_nudges TO usage_reporter;

-- The founder's row 8 (19 December 2026): a month that stopped between the reviewer's signature and its hand-over
-- counts as signed from the signature. No hand-over counted its open items, so they are not known: null, never a
-- made-up 0. The check that a count is never negative stays.
ALTER TABLE usage_months_signed ALTER COLUMN open_items DROP NOT NULL;

-- Assumed by Claude:
-- - The mark lives on the firm record (the founder's pick, 19 December 2026). Changing it is an UPDATE by the owner,
--   so the record keeps no history of when a firm was marked; the report always uses the mark as it is now.
-- - A firm's name is not copied here: the founder's list reads it from sign-in's own table on their screen only.
-- - Rows written before this part have no starter and no proposed time. The report says how many months had no
--   starter recorded, and reads an entry's time as when it was written when it has no proposed time.
