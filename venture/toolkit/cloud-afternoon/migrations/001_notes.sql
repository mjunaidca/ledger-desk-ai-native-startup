-- Step 5 toolkit table. Run by scripts/setup-db.ts as the admin role, after it
-- has created the two roles toolkit_owner and toolkit_worker (no BYPASSRLS).

CREATE TABLE IF NOT EXISTS notes (
  company_id text NOT NULL,
  body       text NOT NULL
);

-- toolkit_owner owns the table; the Worker never logs in as the owner.
ALTER TABLE notes OWNER TO toolkit_owner;

-- Turn row-level security on, and force it even for the table's owner.
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes FORCE ROW LEVEL SECURITY;

-- A row is visible (USING) and may be written (WITH CHECK) only when its
-- company_id equals the company set for this transaction. The `true` in
-- current_setting means "return NULL instead of an error if it was never set";
-- NULL never equals anything, so no company set means no rows.
DROP POLICY IF EXISTS company_isolation ON notes;
CREATE POLICY company_isolation ON notes
  USING (company_id = current_setting('app.company_id', true))
  WITH CHECK (company_id = current_setting('app.company_id', true));

-- The Worker's login may only read and add notes.
REVOKE ALL ON notes FROM toolkit_worker;
GRANT SELECT, INSERT ON notes TO toolkit_worker;
