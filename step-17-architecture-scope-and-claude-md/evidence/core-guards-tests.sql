\set ON_ERROR_STOP 0
\pset footer off
\pset tuples_only on
\echo '== G1 one expense posted through the door (expect COMMITTED), then the same call again (expect REPLAY: COMMITTED, still 1 entry)'
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_prep',true), set_config('app.company_id','co_a',true) \gset
SELECT ld.post_entry('wa-msg-001','2026-11','C2.01','50100','10100',41250); COMMIT;
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_prep',true), set_config('app.company_id','co_a',true) \gset
SELECT ld.post_entry('wa-msg-001','2026-11','C2.01','50100','10100',41250); SELECT 'entries in A: ' || count(*) FROM ld.entries; COMMIT;
\echo '== G2 an unbalanced entry is refused when the transaction commits'
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_prep',true), set_config('app.company_id','co_a',true) \gset
INSERT INTO ld.dsor_decisions (company_id, operation, outcome) VALUES ('co_a','entry.post','ALLOW');
INSERT INTO ld.dsor_intents (company_id, decision_id, idempotency_key, payload_hash) VALUES ('co_a', currval('ld.dsor_decisions_id_seq'), 'bad-1', 'x');
INSERT INTO ld.entries (company_id, month, intent_id, posted_by, rule_id, rulebook_version) VALUES ('co_a','2026-11', currval('ld.dsor_intents_id_seq'),'u_prep','C2.01','v1');
INSERT INTO ld.entry_lines VALUES (currval('ld.entries_id_seq'),'co_a','50100',1000,'USD'), (currval('ld.entries_id_seq'),'co_a','10100',-999,'USD');
COMMIT;
\echo '== G3 an entry with no intent record is refused (intent before side effect is structural)'
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_prep',true), set_config('app.company_id','co_a',true) \gset
INSERT INTO ld.entries (company_id, month, intent_id, posted_by, rule_id, rulebook_version) VALUES ('co_a','2026-11', NULL,'u_prep','C2.01','v1'); ROLLBACK;
\echo '== G4 posting into a locked month is refused (D5.7.4)'
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_prep',true), set_config('app.company_id','co_a',true) \gset
SELECT ld.post_entry('wa-msg-002','2026-10','C2.01','50100','10100',1000); ROLLBACK;
\echo '== G5 a viewer cannot post; firm accountant sees A then B, never both'
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_view',true), set_config('app.company_id','co_a',true) \gset
SELECT ld.post_entry('wa-msg-003','2026-11','C2.01','50100','10100',1000); ROLLBACK;
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_acct',true), set_config('app.company_id','co_b',true) \gset
SELECT 'accountant in B sees entries: ' || count(*) FROM ld.entries; COMMIT;
\echo '== G6 case records are append-only; a correction supersedes'
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_prep',true), set_config('app.company_id','co_a',true) \gset
INSERT INTO ld.case_records (company_id, matter, kind, origin, body, valid_at) VALUES ('co_a','close:co_a:2026-11','claim','reported','owner says supply house bill is for the Smith job', now());
COMMIT;
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_prep',true), set_config('app.company_id','co_a',true) \gset
UPDATE ld.case_records SET body = 'changed';
ROLLBACK;
\echo '   (the app role has no right to UPDATE or DELETE case records; even a database superuser, who bypasses RLS, is stopped by the trigger:)'
UPDATE ld.case_records SET body = 'changed';
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_prep',true), set_config('app.company_id','co_a',true) \gset
INSERT INTO ld.case_records (company_id, matter, kind, origin, body, valid_at, supersedes) SELECT 'co_a','close:co_a:2026-11','claim','confirmed','reviewer: bill is for the Jones job', now(), max(id) FROM ld.case_records;
SELECT 'case records: ' || count(*) || ', superseding: ' || count(supersedes) FROM ld.case_records; COMMIT;
\echo '== G7 a crash after the intent and before the outcome reads as OUTCOME_UNKNOWN, never success or failure'
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_prep',true), set_config('app.company_id','co_a',true) \gset
INSERT INTO ld.dsor_decisions (company_id, operation, outcome) VALUES ('co_a','entry.post','ALLOW');
INSERT INTO ld.dsor_intents (company_id, decision_id, idempotency_key, payload_hash) VALUES ('co_a', currval('ld.dsor_decisions_id_seq'), 'qbo-call-7', 'h');
COMMIT;
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_prep',true), set_config('app.company_id','co_a',true) \gset
SELECT idempotency_key || ' -> ' || state FROM ld.dsor_intent_state WHERE idempotency_key = 'qbo-call-7';
SELECT ld.post_entry('qbo-call-7','2026-11','C2.01','50100','10100',1000); COMMIT;
\echo '== G8 the outbox row and the entry commit or roll back together'
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_prep',true), set_config('app.company_id','co_a',true) \gset
SELECT ld.post_entry('wa-msg-004','2026-11','C2.01','50100','10100',2000); ROLLBACK;
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_prep',true), set_config('app.company_id','co_a',true) \gset
SELECT 'after rollback: entries ' || (SELECT count(*) FROM ld.entries) || ', outbox ' || (SELECT count(*) FROM ld.outbox); COMMIT;
\echo '== G9 only a reviewer who posted nothing in the month can approve; every refusal is recorded'
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_acct',true), set_config('app.company_id','co_a',true) \gset
SELECT ld.post_entry('acct-adj-1','2026-11','D3.01','60100','20100',30000); COMMIT;
UPDATE ld.periods SET status = 'in_review' WHERE company_id = 'co_a' AND month = '2026-11';
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_owner_a',true), set_config('app.company_id','co_a',true) \gset
SELECT 'owner: ' || ld.approve_close('2026-11'); COMMIT;
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_acct',true), set_config('app.company_id','co_a',true) \gset
SELECT 'reviewer who posted: ' || ld.approve_close('2026-11'); COMMIT;
\echo '   (the app role cannot change a month status directly, only through the door function:)'
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_acct',true), set_config('app.company_id','co_a',true) \gset
UPDATE ld.periods SET status = 'locked' WHERE month = '2026-11'; ROLLBACK;
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_rev2',true), set_config('app.company_id','co_a',true) \gset
SELECT 'other reviewer: ' || ld.approve_close('2026-11');
SELECT 'decisions recorded for close.approve: ' || string_agg(outcome || coalesce(' (' || reason || ')',''), ', ' ORDER BY id) FROM ld.dsor_decisions WHERE operation = 'close.approve'; COMMIT;
\echo '== G10 once locked, the month refuses a late expense'
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_prep',true), set_config('app.company_id','co_a',true) \gset
SELECT ld.post_entry('wa-msg-005','2026-11','C2.01','50100','10100',500); ROLLBACK;
