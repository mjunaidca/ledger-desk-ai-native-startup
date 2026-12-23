-- Step 36: who ran the contribution statement, when, for which month. The statement reads every firm's usage rows as
-- usage_reporter, so each run leaves a row here first. If the row cannot be written, the report does not run.
-- Run after every other usage part, in one transaction (src/db/dev-setup.ts PARTS).
CREATE TABLE report_runs (
  run_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ran_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  -- The database login that stepped into usage_reporter, set by the database and never by the script.
  ran_by text NOT NULL DEFAULT session_user,
  report text NOT NULL CHECK (report IN ('contribution')),
  month  text NOT NULL CHECK (month ~ '^\d{4}-\d{2}$'),
  scope  text NOT NULL CHECK (scope IN ('pilot', 'rehearsal'))
);
CREATE TRIGGER report_runs_no_change BEFORE UPDATE OR DELETE ON report_runs FOR EACH ROW EXECUTE FUNCTION usage_refuse_change();
CREATE TRIGGER report_runs_no_truncate BEFORE TRUNCATE ON report_runs FOR EACH STATEMENT EXECUTE FUNCTION usage_refuse_change();
ALTER TABLE report_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_runs FORCE ROW LEVEL SECURITY;
CREATE POLICY report_runs_added ON report_runs FOR INSERT TO usage_reporter WITH CHECK (true);
CREATE POLICY report_runs_read ON report_runs FOR SELECT TO usage_reporter USING (true);
REVOKE ALL ON report_runs FROM PUBLIC, ledger_app;
GRANT SELECT ON report_runs TO usage_reporter;
-- Only these three: the time and the login are the database's. The part's marker is this grant.
GRANT INSERT (report, month, scope) ON report_runs TO usage_reporter;

-- Assumed by Claude:
-- - The database's owner could still switch the trigger off. This stops a slip and shows ordinary use; it does not stop the owner.
-- - No firm's name or ID is kept here, so a firm that leaves has nothing in it to delete.
