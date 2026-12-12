#!/bin/sh
# G11: two writers on one month at the same moment. Writer 1 posts an expense and holds its transaction 3 s;
# writer 2 (the close) tries to move the month to review 1 s later and must wait until writer 1 commits.
P="psql -h /tmp -p 5499 -X -q -At"
$P -c "UPDATE ld.periods SET status='open' WHERE company_id='co_b' AND month='2026-11';"
( $P <<'SQL'
BEGIN; SET LOCAL ROLE ld_app; SELECT set_config('app.user_id','u_acct',true), set_config('app.company_id','co_b',true) \gset
SELECT 'writer 1 (expense) posted at ' || to_char(clock_timestamp(),'HH24:MI:SS.MS') || ': ' || ld.post_entry('wa-b-1','2026-11','C2.01','50100','10100',7700);
SELECT pg_sleep(3);
SELECT 'writer 1 commits at ' || to_char(clock_timestamp(),'HH24:MI:SS.MS'); COMMIT;
SQL
) &
sleep 1
$P <<'SQL'
SELECT 'writer 2 (close) asks to start review at ' || to_char(clock_timestamp(),'HH24:MI:SS.MS');
BEGIN; UPDATE ld.periods SET status='in_review' WHERE company_id='co_b' AND month='2026-11';
SELECT 'writer 2 got the month at ' || to_char(clock_timestamp(),'HH24:MI:SS.MS') || '; entries already in it: ' || (SELECT count(*) FROM ld.entries WHERE company_id='co_b'); COMMIT;
SQL
wait
