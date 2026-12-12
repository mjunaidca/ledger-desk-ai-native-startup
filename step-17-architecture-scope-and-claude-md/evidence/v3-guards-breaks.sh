#!/bin/sh
# Break each version 3 guard once on purpose, on a fresh copy of the spike, and re-run the tests.
# A guard is only worth keeping if the bad write gets through when the guard is gone.
# Usage: PSQL="psql -h <socket dir> -p <port> -U <user>" sh v3-guards-breaks.sh   (a throwaway local Postgres; made-up data only)
set -u
HERE=$(cd "$(dirname "$0")" && pwd)
run() { # name, sql that removes one guard
  $PSQL -d postgres -q -c "DROP DATABASE IF EXISTS brk" -c "CREATE DATABASE brk" >/dev/null 2>&1
  $PSQL -d brk -q -v ON_ERROR_STOP=1 -f "$HERE/v3-guards-spike.sql" >/dev/null 2>&1
  $PSQL -d brk -q -c "$2" >/dev/null 2>&1
  echo "== $1"
  $PSQL -d brk -q -f "$HERE/v3-guards-tests.sql" 2>&1 | grep 'LEAKED' | sed -E 's/^psql:[^ ]* NOTICE:  /   /'
}
run "B1 the client clause removed from the row-level policy (firm wall only)" "DO \$\$ DECLARE t text; BEGIN FOREACH t IN ARRAY ARRAY['clients','proposals','exceptions','approvals','posts','workpapers','figures'] LOOP EXECUTE format('DROP POLICY two_walls ON %I; CREATE POLICY firm_only ON %I USING (firm_id = cur_firm()) WITH CHECK (firm_id = cur_firm())', t, t); END LOOP; END \$\$"
run "B2 the post guard switched off" "ALTER TABLE posts DISABLE TRIGGER guard_post"
run "B3 the approval guard switched off" "ALTER TABLE approvals DISABLE TRIGGER guard_approval"
run "B4 the signing guard switched off" "ALTER TABLE workpapers DISABLE TRIGGER guard_sign"
run "B5 one post per entry no longer enforced" "ALTER TABLE posts DROP CONSTRAINT posts_proposal_id_key"
run "B6 the app role allowed to write assignments" "GRANT INSERT ON assignments TO app; CREATE POLICY self_assign ON assignments FOR INSERT WITH CHECK (firm_id = cur_firm())"
run "B7 the app role allowed to edit posts" "GRANT UPDATE ON posts TO app"
$PSQL -d postgres -q -c "DROP DATABASE IF EXISTS brk" >/dev/null 2>&1
