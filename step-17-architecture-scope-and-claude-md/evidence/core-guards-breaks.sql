-- Break each v2 guard on purpose; each block must now let the bad write through.
\set ON_ERROR_STOP 0
\pset footer off
\pset tuples_only on
\echo '== BREAK G2: balance trigger removed -> an unbalanced entry commits'
DROP TRIGGER entry_balances ON ld.entry_lines;
UPDATE ld.periods SET status='open' WHERE company_id='co_a' AND month='2026-11';
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_prep',true), set_config('app.company_id','co_a',true) \gset
INSERT INTO ld.dsor_decisions (company_id, operation, outcome) VALUES ('co_a','entry.post','ALLOW');
INSERT INTO ld.dsor_intents (company_id, decision_id, idempotency_key, payload_hash) VALUES ('co_a', currval('ld.dsor_decisions_id_seq'), 'break-bal', 'x');
INSERT INTO ld.entries (company_id, month, intent_id, posted_by, rule_id, rulebook_version) VALUES ('co_a','2026-11', currval('ld.dsor_intents_id_seq'),'u_prep','C2.01','v1');
INSERT INTO ld.entry_lines VALUES (currval('ld.entries_id_seq'),'co_a','50100',1000,'USD'), (currval('ld.entries_id_seq'),'co_a','10100',-999,'USD');
COMMIT;
SELECT 'unbalanced entries now in the books: ' || count(*) FROM (SELECT entry_id FROM ld.entry_lines GROUP BY entry_id HAVING sum(amount_cents) <> 0) x;
\echo '== BREAK G1: idempotency key no longer unique -> the same message twice makes two intents'
ALTER TABLE ld.dsor_intents DROP CONSTRAINT dsor_intents_company_id_idempotency_key_key;
INSERT INTO ld.dsor_decisions (company_id, operation, outcome) VALUES ('co_a','entry.post','ALLOW');
INSERT INTO ld.dsor_intents (company_id, decision_id, idempotency_key, payload_hash) VALUES ('co_a', currval('ld.dsor_decisions_id_seq'), 'wa-msg-001', 'dup');
SELECT 'intents with key wa-msg-001: ' || count(*) FROM ld.dsor_intents WHERE idempotency_key = 'wa-msg-001';
\echo '== BREAK G4: period check removed -> an expense lands in locked October'
DROP TRIGGER entry_period_open ON ld.entries;
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_prep',true), set_config('app.company_id','co_a',true) \gset
SELECT ld.post_entry('wa-late-oct','2026-10','C2.01','50100','10100',1000); COMMIT;
\echo '== BREAK G6: append-only trigger removed -> a superuser rewrites case records'
DROP TRIGGER case_records_append_only ON ld.case_records;
WITH u AS (UPDATE ld.case_records SET body = 'rewritten' RETURNING 1) SELECT 'superuser rewrote ' || count(*) || ' case record(s)' FROM u;
\echo '== BREAK G6b: UPDATE right and an UPDATE policy given to the app -> the app rewrites case records'
GRANT UPDATE ON ld.case_records TO ld_app;
CREATE POLICY wall_upd ON ld.case_records FOR UPDATE USING (ld.in_company(company_id));
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_prep',true), set_config('app.company_id','co_a',true) \gset
WITH u AS (UPDATE ld.case_records SET body = 'rewritten by app' RETURNING 1) SELECT 'app rewrote ' || count(*) || ' case record(s)' FROM u; COMMIT;
\echo '== BREAK G9: approve_close without the "posted in the month" check -> the reviewer who posted approves'
UPDATE ld.periods SET status='in_review' WHERE company_id='co_a' AND month='2026-11';
CREATE OR REPLACE FUNCTION ld.approve_close(p_month text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = ld AS $$
DECLARE c text := current_setting('app.company_id', true); BEGIN
  IF my_role(c) IS DISTINCT FROM 'reviewer' THEN RETURN 'DENY: not the reviewer'; END IF;
  UPDATE periods SET status = 'locked' WHERE company_id = c AND month = p_month AND status = 'in_review'; RETURN 'ALLOW: locked'; END $$;
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_acct',true), set_config('app.company_id','co_a',true) \gset
SELECT 'reviewer who posted: ' || ld.approve_close('2026-11'); COMMIT;
