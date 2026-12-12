-- Break each guard on purpose; each block should now LEAK, proving the test catches it.
\set ON_ERROR_STOP 0
\echo '== BREAK 1: FORCE removed -> table owner sees every company (expect 4)'
ALTER TABLE spike.bank_lines NO FORCE ROW LEVEL SECURITY;
BEGIN; SET LOCAL ROLE ledger_owner; SELECT count(*) AS owner_rows_seen FROM spike.bank_lines; COMMIT;
ALTER TABLE spike.bank_lines FORCE ROW LEVEL SECURITY;
\echo '== BREAK 2: setting made session-wide (is_local=false) -> next transaction still sees company A'
BEGIN; SET LOCAL ROLE ledger_app; SELECT set_config('app.user_id','u_owner_a',false), set_config('app.company_id','co_a',false); COMMIT;
BEGIN; SET LOCAL ROLE ledger_app; SELECT count(*) AS rows_seen_next_txn FROM spike.bank_lines; COMMIT;
RESET app.user_id; RESET app.company_id;
\echo '== BREAK 3: policy checks company only, not authority -> staff 1 reads unassigned company C'
ALTER POLICY company_wall ON spike.bank_lines USING (company_id = current_setting('app.company_id', true)) WITH CHECK (company_id = current_setting('app.company_id', true));
BEGIN; SET LOCAL ROLE ledger_app; SELECT set_config('app.user_id','u_staff_1',true), set_config('app.company_id','co_c',true);
SELECT count(*) AS rows_seen FROM spike.bank_lines; COMMIT;
\echo '== BREAK 4: app connects as a BYPASSRLS role (like the Neon owner role) -> sees every company'
CREATE ROLE spike_bypass NOLOGIN BYPASSRLS; GRANT USAGE ON SCHEMA spike TO spike_bypass; GRANT SELECT ON spike.bank_lines TO spike_bypass;
BEGIN; SET LOCAL ROLE spike_bypass; SELECT count(*) AS rows_seen FROM spike.bank_lines; COMMIT;
DROP OWNED BY spike_bypass; DROP ROLE spike_bypass;
