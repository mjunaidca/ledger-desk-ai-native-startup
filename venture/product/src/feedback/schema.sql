-- Step 26, item 3 of the founder's brief (19 December 2026): the feedback intake. "Feedback intake table in production.
-- Columns: firm ID, kind (bug, request, praise, confusion), job correlation ID, short description, created at. No names
-- or contact details. Forced row-level security. The tenant comes from the sign-in. Test: firm A can't read firm B's items."
--
--   feedback_items  one row per item a signed-in person of a firm sent with send_feedback (src/tools/feedback.ts)
--
-- No column says who sent an item: no user ID, name, email or phone. The firm is the transaction's own (app.firm_id,
-- set from the sign-in by src/db/records-connection.ts) and the database fills it in, so the Worker never names it; the
-- ID and the time are the database's too. Like the usage rows, nothing here is ever updated or deleted, by anyone.
-- Row-level security is forced: a transaction sees and adds only its own firm's items. The Worker's role (ledger_app)
-- may read and add, never change. The founder's weekly read (scripts/feedback-week.sh) runs as usage_reporter, which
-- reads every firm's items and cannot add one.
--
-- Run after the usage parts (src/db/dev-setup.ts PARTS), which make usage_reporter; ledger_app is the door's records'.

CREATE TABLE feedback_items (
  id             uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  -- The firm of the transaction. Never empty: a transaction with no firm set adds nothing.
  firm_id        text NOT NULL DEFAULT current_setting('app.firm_id', true) CHECK (firm_id ~ '^[A-Za-z0-9_-]{1,64}$'),
  kind           text NOT NULL CHECK (kind IN ('bug', 'request', 'praise', 'confusion')),
  -- The job the item is about, if the person named one: the same shape as usage_jobs.correlation_id.
  correlation_id text CHECK (correlation_id IS NULL OR correlation_id ~ '^[A-Za-z0-9_.:-]{1,200}$'),
  description    text NOT NULL CHECK (char_length(description) BETWEEN 1 AND 500 AND description ~ '\S'),
  created_at     timestamptz NOT NULL DEFAULT now(),
  -- No email address, even from a writer that skipped the tool's own check. The tool also refuses phone numbers, which
  -- a pattern here would catch less well (src/feedback/feedback.ts contactIn); the same email pattern is used there.
  CONSTRAINT feedback_no_email CHECK (description !~ '[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}')
);
CREATE INDEX feedback_items_created ON feedback_items (created_at);

-- ----- the ID and the time are the database's -----

CREATE FUNCTION feedback_made_here() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.id := gen_random_uuid();
  NEW.created_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER feedback_items_made_here BEFORE INSERT ON feedback_items FOR EACH ROW EXECUTE FUNCTION feedback_made_here();

-- ----- never changed, by anyone -----

CREATE FUNCTION feedback_refuse_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'IMMUTABLE: % on % is refused; feedback items are only ever added to', TG_OP, TG_TABLE_NAME
    USING ERRCODE = 'restrict_violation';
END $$;
CREATE TRIGGER feedback_items_no_change BEFORE UPDATE OR DELETE ON feedback_items FOR EACH ROW EXECUTE FUNCTION feedback_refuse_change();
CREATE TRIGGER feedback_items_no_truncate BEFORE TRUNCATE ON feedback_items FOR EACH STATEMENT EXECUTE FUNCTION feedback_refuse_change();

-- ----- the wall, forced -----

ALTER TABLE feedback_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback_items FORCE ROW LEVEL SECURITY;
-- An item names no client, so the wall is the firm's alone.
CREATE POLICY feedback_wall ON feedback_items
  USING (firm_id = current_setting('app.firm_id', true))
  WITH CHECK (firm_id = current_setting('app.firm_id', true));
-- The founder's weekly read, across firms, and only reads.
CREATE POLICY feedback_report_reads ON feedback_items FOR SELECT TO usage_reporter USING (true);

GRANT SELECT, INSERT ON feedback_items TO ledger_app;
-- The last statement is the part's marker (src/db/dev-setup.ts).
GRANT SELECT ON feedback_items TO usage_reporter;

-- Assumed by Claude:
-- - gen_random_uuid() is built into PostgreSQL 13 and later (Neon runs 17), so no extension is needed.
-- - A random ID, not a counter: a counter shared by every firm would tell one firm how many items the others sent.
-- - The usage_reporter role reads every firm's words. Only the founder can step into it (src/usage/schema.sql).
