-- Step 45: which firm's client holds an outside company. One company, one client of one firm at a time (the founder's
-- decision of 25 December 2026: no double posting from two firms). A client that changes firms disconnects the old one first.
-- After the deletion part (src/db/dev-setup.ts PARTS), so this table carries the eraser's rules itself.
CREATE TABLE door_company_claims (
  -- The system and a fingerprint of the company there, never its number or name. The key has no firm in it on purpose:
  -- it is what refuses a second firm, which cannot see the first one's row.
  company   text PRIMARY KEY CHECK (company ~ '^[a-z][a-z0-9-]{1,40}:[0-9a-f]{32}$'),
  firm_id   text NOT NULL,
  client_id text NOT NULL,
  made_by   text NOT NULL,
  made_at   timestamptz NOT NULL DEFAULT clock_timestamp(),
  FOREIGN KEY (firm_id, client_id) REFERENCES door_clients (firm_id, client_id)
);
ALTER TABLE door_company_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE door_company_claims FORCE ROW LEVEL SECURITY;
CREATE POLICY firm_wall ON door_company_claims FOR ALL TO ledger_app
  USING (firm_id = current_setting('app.firm_id', true))
  WITH CHECK (firm_id = current_setting('app.firm_id', true));
CREATE POLICY firm_not_leaving ON door_company_claims AS RESTRICTIVE FOR ALL TO ledger_app
  USING (NOT firm_leaving(firm_id)) WITH CHECK (NOT firm_leaving(firm_id));
CREATE POLICY firm_eraser_one_firm ON door_company_claims FOR ALL TO firm_eraser
  USING (erasing_this(firm_id)) WITH CHECK (erasing_this(firm_id));
GRANT SELECT, UPDATE, DELETE ON door_company_claims TO firm_eraser;
-- Taken or given back by the firm; never changed in place. The last grant is the part's marker.
GRANT SELECT, INSERT, DELETE ON door_company_claims TO ledger_app;

-- Assumed by Claude:
-- - A firm can learn that some other firm holds a company, never which one, and only after its owner has signed in to that company at Intuit.
