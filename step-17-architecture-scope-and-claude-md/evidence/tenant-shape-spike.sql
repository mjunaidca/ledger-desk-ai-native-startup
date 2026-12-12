-- Step 17 spike: can one firm be assigned to many client companies while
-- forced row-level security keeps each company's books walled off?
-- Made-up data only. Plain Postgres; Neon runs the same RLS engine.
-- Run as a superuser; the app connects as ledger_app (not the table owner,
-- not BYPASSRLS), as Neon's docs ask.
\set ON_ERROR_STOP 0
\pset footer off
DROP SCHEMA IF EXISTS spike CASCADE; DROP ROLE IF EXISTS ledger_app; DROP ROLE IF EXISTS ledger_owner;
CREATE ROLE ledger_owner NOLOGIN;            -- owns the tables (like a migrations role)
CREATE ROLE ledger_app NOLOGIN;              -- what the Worker connects as
CREATE SCHEMA spike AUTHORIZATION ledger_owner;
SET ROLE ledger_owner;
-- Companies: an owner's business, or an accounting firm. Both are Better Auth organizations.
CREATE TABLE spike.companies (id text PRIMARY KEY, kind text NOT NULL CHECK (kind IN ('business','firm')));
-- Better Auth's member table, simplified: who belongs to which organization, with which role.
CREATE TABLE spike.members (org_id text REFERENCES spike.companies, user_id text, role text, PRIMARY KEY (org_id, user_id));
-- A firm is assigned to a client company; only named firm staff work on it.
CREATE TABLE spike.firm_assignments (firm_id text REFERENCES spike.companies, company_id text REFERENCES spike.companies, staff_user_id text, PRIMARY KEY (firm_id, company_id, staff_user_id));
-- One table of the customer's books (the native-neon adapter's store).
CREATE TABLE spike.bank_lines (id serial PRIMARY KEY, company_id text NOT NULL REFERENCES spike.companies, posted_on date, memo text, amount_cents bigint);

-- Who may act in a company: a member of it, or firm staff assigned to it.
CREATE FUNCTION spike.may_act(p_user text, p_company text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = spike AS $$
  SELECT EXISTS (SELECT 1 FROM members m WHERE m.org_id = p_company AND m.user_id = p_user)
      OR EXISTS (SELECT 1 FROM firm_assignments a JOIN members fm ON fm.org_id = a.firm_id AND fm.user_id = a.staff_user_id
                 WHERE a.company_id = p_company AND a.staff_user_id = p_user)
$$;
ALTER TABLE spike.bank_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE spike.bank_lines FORCE ROW LEVEL SECURITY;   -- binds the table owner too
CREATE POLICY company_wall ON spike.bank_lines
  USING (company_id = current_setting('app.company_id', true)
         AND spike.may_act(current_setting('app.user_id', true), company_id))
  WITH CHECK (company_id = current_setting('app.company_id', true)
         AND spike.may_act(current_setting('app.user_id', true), company_id));
GRANT USAGE ON SCHEMA spike TO ledger_app;
GRANT SELECT, INSERT ON spike.bank_lines TO ledger_app;
GRANT USAGE ON SEQUENCE spike.bank_lines_id_seq TO ledger_app;
GRANT EXECUTE ON FUNCTION spike.may_act(text, text) TO ledger_app;
RESET ROLE;
-- Made-up data: two owner businesses (A, B), one more business (C), one firm (F).
INSERT INTO spike.companies VALUES ('co_a','business'),('co_b','business'),('co_c','business'),('firm_f','firm');
INSERT INTO spike.members VALUES ('co_a','u_owner_a','owner'),('co_b','u_owner_b','owner'),('co_c','u_owner_c','owner'),('firm_f','u_staff_1','member'),('firm_f','u_staff_2','member');
INSERT INTO spike.firm_assignments VALUES ('firm_f','co_a','u_staff_1'),('firm_f','co_b','u_staff_1'),('firm_f','co_c','u_staff_2');
INSERT INTO spike.bank_lines (company_id, posted_on, memo, amount_cents) VALUES
 ('co_a','2026-11-03','Supply house, parts',-41250),('co_a','2026-11-05','Customer payment',189000),
 ('co_b','2026-11-04','Fuel card',-12000),('co_c','2026-11-06','Rent',-250000);

\echo '== T1 owner of A, company A: sees only A (expect 2 rows, all co_a)'
BEGIN; SET LOCAL ROLE ledger_app; SELECT set_config('app.user_id','u_owner_a',true), set_config('app.company_id','co_a',true);
SELECT company_id, memo FROM spike.bank_lines ORDER BY id; COMMIT;
\echo '== T2 firm staff 1 assigned to A and B: company A, then company B, never both'
BEGIN; SET LOCAL ROLE ledger_app; SELECT set_config('app.user_id','u_staff_1',true), set_config('app.company_id','co_a',true);
SELECT company_id, count(*) FROM spike.bank_lines GROUP BY 1; COMMIT;
BEGIN; SET LOCAL ROLE ledger_app; SELECT set_config('app.user_id','u_staff_1',true), set_config('app.company_id','co_b',true);
SELECT company_id, count(*) FROM spike.bank_lines GROUP BY 1; COMMIT;
\echo '== T3 firm staff 1 names company C (not assigned): expect 0 rows, insert refused'
BEGIN; SET LOCAL ROLE ledger_app; SELECT set_config('app.user_id','u_staff_1',true), set_config('app.company_id','co_c',true);
SELECT count(*) AS rows_seen FROM spike.bank_lines;
INSERT INTO spike.bank_lines (company_id, posted_on, memo, amount_cents) VALUES ('co_c','2026-11-30','Injected',-1);
ROLLBACK;
\echo '== T4 no company set: expect 0 rows, insert refused'
BEGIN; SET LOCAL ROLE ledger_app; SELECT count(*) AS rows_seen FROM spike.bank_lines;
INSERT INTO spike.bank_lines (company_id, posted_on, memo, amount_cents) VALUES ('co_a','2026-11-30','No company set',-1);
ROLLBACK;
\echo '== T5 company A set, row claims company B: insert refused (WITH CHECK)'
BEGIN; SET LOCAL ROLE ledger_app; SELECT set_config('app.user_id','u_staff_1',true), set_config('app.company_id','co_a',true);
INSERT INTO spike.bank_lines (company_id, posted_on, memo, amount_cents) VALUES ('co_b','2026-11-30','Cross write',-1);
ROLLBACK;
\echo '== T6 setting is local to the transaction: next transaction on the same connection sees nothing'
BEGIN; SET LOCAL ROLE ledger_app; SELECT set_config('app.user_id','u_owner_a',true), set_config('app.company_id','co_a',true); COMMIT;
BEGIN; SET LOCAL ROLE ledger_app; SELECT count(*) AS rows_seen_next_txn FROM spike.bank_lines; COMMIT;
\echo '== T7 assignment withdrawn: staff 1 loses company B on the next transaction'
DELETE FROM spike.firm_assignments WHERE company_id='co_b' AND staff_user_id='u_staff_1';
BEGIN; SET LOCAL ROLE ledger_app; SELECT set_config('app.user_id','u_staff_1',true), set_config('app.company_id','co_b',true);
SELECT count(*) AS rows_seen FROM spike.bank_lines; COMMIT;
\echo '== T8 the table owner is bound too (FORCE): owner role with no company sees 0'
BEGIN; SET LOCAL ROLE ledger_owner; SELECT count(*) AS owner_rows_seen FROM spike.bank_lines; COMMIT;
