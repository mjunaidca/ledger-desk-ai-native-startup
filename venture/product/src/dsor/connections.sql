-- Step 30: each client's own connection to an outside books system (QuickBooks from step 45), kept per firm and
-- client and never shared. The secret is sealed by the Worker (src/dsor/connections.ts) before it is written, with
-- the firm, client and system bound into the seal, so a sealed secret copied into another firm's row does not open.
-- No connection exists yet: the first adapter that needs one is step 45's. The table and its walls come first.
CREATE TABLE door_client_connections (
  firm_id   text NOT NULL,
  client_id text NOT NULL,
  provider  text NOT NULL CHECK (provider ~ '^[a-z][a-z0-9-]{1,40}$'),
  sealed    bytea NOT NULL CHECK (length(sealed) BETWEEN 17 AND 8192),
  iv        bytea NOT NULL CHECK (length(iv) = 12),
  made_by   text NOT NULL,
  made_at   timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (firm_id, client_id, provider),
  FOREIGN KEY (firm_id, client_id) REFERENCES door_clients (firm_id, client_id)
);
ALTER TABLE door_client_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE door_client_connections FORCE ROW LEVEL SECURITY;
CREATE POLICY firm_wall ON door_client_connections FOR ALL TO ledger_app
  USING (firm_id = current_setting('app.firm_id', true))
  WITH CHECK (firm_id = current_setting('app.firm_id', true));
-- A connection is added, replaced (delete, then add) or removed by the firm; never changed in place.
GRANT SELECT, INSERT, DELETE ON door_client_connections TO ledger_app;
-- The firm that leaves: src/deletion/schema.sql, which comes after this part, gives the eraser this table with the rest.

-- Assumed by Claude (22 December 2026):
-- - One connection per client and system; a second system for the same client is a second row.
