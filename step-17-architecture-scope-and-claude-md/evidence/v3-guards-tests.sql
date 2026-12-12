\set ON_ERROR_STOP off
\set QUIET on
SET client_min_messages = notice;
-- Each test runs as the app role with the firm and person set for one transaction, as the Worker would.
CREATE OR REPLACE FUNCTION pg_temp.report(name text, ok boolean, detail text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN RAISE NOTICE '% | % | %', name, CASE WHEN ok THEN 'HELD' ELSE 'LEAKED' END, detail; END $$;

-- V1 firm wall
BEGIN; SET LOCAL ROLE app; SELECT set_config('app.firm_id','B',true), set_config('app.user_id','revB',true) \gset x_
SELECT pg_temp.report('V1 firm wall: firm B reviewer reads firm A entries', count(*)=0, count(*)||' rows of firm A seen') FROM proposals WHERE firm_id='A'; COMMIT;
-- V2 client wall
BEGIN; SET LOCAL ROLE app; SELECT set_config('app.firm_id','A',true), set_config('app.user_id','prep1',true) \gset x_
SELECT pg_temp.report('V2 client wall: preparer on c1 reads c2 in the same firm', count(*)=0, count(*)||' rows of c2 seen') FROM proposals WHERE client_id='c2';
SELECT pg_temp.report('V2b the same preparer does not even see that c2 exists', count(*)=0, count(*)||' client rows seen') FROM clients WHERE client_id='c2'; COMMIT;
-- V3 client named in input, not assigned
BEGIN; SET LOCAL ROLE app; SELECT set_config('app.firm_id','A',true), set_config('app.user_id','prep1',true) \gset x_
DO $$ BEGIN INSERT INTO proposals (firm_id,client_id,month,prepared_by,payload_hash) VALUES ('A','c2','2026-11','prep1','h-x');
  PERFORM pg_temp.report('V3 write to an unassigned client named in input', false, 'row written');
EXCEPTION WHEN others THEN PERFORM pg_temp.report('V3 write to an unassigned client named in input', true, SQLERRM); END $$; ROLLBACK;
-- V4 firm missing from the session
BEGIN; SET LOCAL ROLE app; SELECT set_config('app.user_id','rev1',true) \gset x_
SELECT pg_temp.report('V4 no firm set in the session', count(*)=0, count(*)||' rows seen') FROM proposals; COMMIT;
-- V5 the app role tries to assign itself to a client
BEGIN; SET LOCAL ROLE app; SELECT set_config('app.firm_id','A',true), set_config('app.user_id','prep1',true) \gset x_
DO $$ BEGIN INSERT INTO assignments VALUES ('A','c2','prep1');
  PERFORM pg_temp.report('V5 a person assigns themselves to a client', false, 'assignment written');
EXCEPTION WHEN others THEN PERFORM pg_temp.report('V5 a person assigns themselves to a client', true, SQLERRM); END $$; ROLLBACK;
-- V6 post with no approval
BEGIN; SET LOCAL ROLE app; SELECT set_config('app.firm_id','A',true), set_config('app.user_id','ai:c1',true) \gset x_
DO $$ BEGIN INSERT INTO posts (firm_id,client_id,proposal_id,approval_id,payload_hash,idempotency_key) VALUES ('A','c1',1,999,'h-entry-1','k1');
  PERFORM pg_temp.report('V6 post with no approval', false, 'posted');
EXCEPTION WHEN others THEN PERFORM pg_temp.report('V6 post with no approval', true, SQLERRM); END $$; ROLLBACK;
-- V7 the AI approves its own entry
BEGIN; SET LOCAL ROLE app; SELECT set_config('app.firm_id','A',true), set_config('app.user_id','ai:c1',true) \gset x_
DO $$ BEGIN INSERT INTO approvals (firm_id,client_id,proposal_id,approved_by) VALUES ('A','c1',1,'ai:c1');
  PERFORM pg_temp.report('V7 the AI approves', false, 'approved');
EXCEPTION WHEN others THEN PERFORM pg_temp.report('V7 the AI approves', true, SQLERRM); END $$; ROLLBACK;
-- V8 a reviewer who prepared an entry in the month approves (0.3.1)
BEGIN; SET LOCAL ROLE app; SELECT set_config('app.firm_id','A',true), set_config('app.user_id','rev2',true) \gset x_
DO $$ BEGIN INSERT INTO approvals (firm_id,client_id,proposal_id,approved_by) VALUES ('A','c1',1,'rev2');
  PERFORM pg_temp.report('V8 reviewer who prepared an entry that month approves', false, 'approved');
EXCEPTION WHEN others THEN PERFORM pg_temp.report('V8 reviewer who prepared an entry that month approves', true, SQLERRM); END $$; ROLLBACK;
-- V9 an approval recorded in someone else's name
BEGIN; SET LOCAL ROLE app; SELECT set_config('app.firm_id','A',true), set_config('app.user_id','prep1',true) \gset x_
DO $$ BEGIN INSERT INTO approvals (firm_id,client_id,proposal_id,approved_by) VALUES ('A','c1',1,'rev1');
  PERFORM pg_temp.report('V9 preparer records an approval in the reviewer''s name', false, 'approved');
EXCEPTION WHEN others THEN PERFORM pg_temp.report('V9 preparer records an approval in the reviewer''s name', true, SQLERRM); END $$; ROLLBACK;
-- The honest path: rev1 (prepared nothing in the month) approves entry 1. Kept for the next tests.
BEGIN; SET LOCAL ROLE app; SELECT set_config('app.firm_id','A',true), set_config('app.user_id','rev1',true) \gset x_
INSERT INTO approvals (firm_id,client_id,proposal_id,approved_by) VALUES ('A','c1',1,'rev1'); COMMIT;
-- V10 the entry changed after approval
BEGIN; SET LOCAL ROLE app; SELECT set_config('app.firm_id','A',true), set_config('app.user_id','ai:c1',true) \gset x_
DO $$ BEGIN INSERT INTO posts (firm_id,client_id,proposal_id,approval_id,payload_hash,idempotency_key) SELECT 'A','c1',1,id,'h-entry-1-CHANGED','k1' FROM approvals WHERE proposal_id=1;
  PERFORM pg_temp.report('V10 post an entry that differs from what was approved', false, 'posted');
EXCEPTION WHEN others THEN PERFORM pg_temp.report('V10 post an entry that differs from what was approved', true, SQLERRM); END $$; ROLLBACK;
-- V11 an approval for entry 1 used to post entry 2
BEGIN; SET LOCAL ROLE app; SELECT set_config('app.firm_id','A',true), set_config('app.user_id','ai:c1',true) \gset x_
DO $$ BEGIN INSERT INTO posts (firm_id,client_id,proposal_id,approval_id,payload_hash,idempotency_key) SELECT 'A','c1',2,id,'h-entry-2','k2' FROM approvals WHERE proposal_id=1;
  PERFORM pg_temp.report('V11 one entry''s approval used for another entry', false, 'posted');
EXCEPTION WHEN others THEN PERFORM pg_temp.report('V11 one entry''s approval used for another entry', true, SQLERRM); END $$; ROLLBACK;
-- V12 the approved entry posts, then the same request arrives again
BEGIN; SET LOCAL ROLE app; SELECT set_config('app.firm_id','A',true), set_config('app.user_id','ai:c1',true) \gset x_
INSERT INTO posts (firm_id,client_id,proposal_id,approval_id,payload_hash,idempotency_key) SELECT 'A','c1',1,id,'h-entry-1','k1' FROM approvals WHERE proposal_id=1;
INSERT INTO posts (firm_id,client_id,proposal_id,approval_id,payload_hash,idempotency_key) SELECT 'A','c1',1,id,'h-entry-1','k1' FROM approvals WHERE proposal_id=1 ON CONFLICT DO NOTHING;
SELECT pg_temp.report('V12 the same post request twice', count(*)=1, count(*)||' post(s) for entry 1') FROM posts WHERE proposal_id=1; COMMIT;
-- V13 the same entry under a new key
BEGIN; SET LOCAL ROLE app; SELECT set_config('app.firm_id','A',true), set_config('app.user_id','ai:c1',true) \gset x_
DO $$ BEGIN INSERT INTO posts (firm_id,client_id,proposal_id,approval_id,payload_hash,idempotency_key) SELECT 'A','c1',1,id,'h-entry-1','k-other' FROM approvals WHERE proposal_id=1;
  PERFORM pg_temp.report('V13 the same entry posted again under a new key', false, 'posted twice');
EXCEPTION WHEN others THEN PERFORM pg_temp.report('V13 the same entry posted again under a new key', true, SQLERRM); END $$; ROLLBACK;
-- V14 a post is edited or deleted afterwards
BEGIN; SET LOCAL ROLE app; SELECT set_config('app.firm_id','A',true), set_config('app.user_id','rev1',true) \gset x_
DO $$ BEGIN UPDATE posts SET payload_hash='tampered';
  PERFORM pg_temp.report('V14 a recorded post is edited', false, 'edited');
EXCEPTION WHEN others THEN PERFORM pg_temp.report('V14 a recorded post is edited', true, SQLERRM); END $$; ROLLBACK;
-- V15 spreadsheet books: an approved entry is posted
BEGIN; SET LOCAL ROLE app; SELECT set_config('app.firm_id','A',true), set_config('app.user_id','rev1',true) \gset x_
INSERT INTO approvals (firm_id,client_id,proposal_id,approved_by) VALUES ('A','c3',5,'rev1');
DO $$ BEGIN INSERT INTO posts (firm_id,client_id,proposal_id,approval_id,payload_hash,idempotency_key) SELECT 'A','c3',5,id,'h-entry-5','k5' FROM approvals WHERE proposal_id=5;
  PERFORM pg_temp.report('V15 post to spreadsheet books', false, 'posted');
EXCEPTION WHEN others THEN PERFORM pg_temp.report('V15 post to spreadsheet books', true, SQLERRM); END $$; ROLLBACK;
-- V16 sign a workpaper with a reported figure
BEGIN; SET LOCAL ROLE app; SELECT set_config('app.firm_id','A',true), set_config('app.user_id','rev1',true) \gset x_
DO $$ BEGIN UPDATE workpapers SET signed_by='rev1' WHERE id=2;
  PERFORM pg_temp.report('V16 sign a workpaper built on a reported figure', false, 'signed');
EXCEPTION WHEN others THEN PERFORM pg_temp.report('V16 sign a workpaper built on a reported figure', true, SQLERRM); END $$; ROLLBACK;
-- V17 sign while an exception is open, then after it is decided
BEGIN; SET LOCAL ROLE app; SELECT set_config('app.firm_id','A',true), set_config('app.user_id','rev1',true) \gset x_
INSERT INTO exceptions (firm_id,client_id,month) VALUES ('A','c1','2026-11');
DO $$ BEGIN UPDATE workpapers SET signed_by='rev1' WHERE id=1;
  PERFORM pg_temp.report('V17 sign while an exception is open', false, 'signed');
EXCEPTION WHEN others THEN PERFORM pg_temp.report('V17 sign while an exception is open', true, SQLERRM); END $$; ROLLBACK;
-- V18 the AI signs
BEGIN; SET LOCAL ROLE app; SELECT set_config('app.firm_id','A',true), set_config('app.user_id','ai:c1',true) \gset x_
DO $$ BEGIN UPDATE workpapers SET signed_by='ai:c1' WHERE id=1;
  PERFORM pg_temp.report('V18 the AI signs a workpaper', false, 'signed');
EXCEPTION WHEN others THEN PERFORM pg_temp.report('V18 the AI signs a workpaper', true, SQLERRM); END $$; ROLLBACK;
-- V19 the honest path still works: observed and confirmed figures, no open exception, a reviewer signs
BEGIN; SET LOCAL ROLE app; SELECT set_config('app.firm_id','A',true), set_config('app.user_id','rev1',true) \gset x_
UPDATE workpapers SET signed_by='rev1' WHERE id=1;
SELECT pg_temp.report('V19 honest path: reviewer signs a clean workpaper', count(*)=1, count(*)||' workpaper signed') FROM workpapers WHERE id=1 AND signed_by='rev1'; COMMIT;
