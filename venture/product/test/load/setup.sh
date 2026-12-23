#!/bin/zsh
# Step 35: makes the load test's five made-up firms on STAGING, once, through the normal pages (scripts/staging-test-firm.mjs).
# One made-up owner (already allowed to open firms on staging) runs all five; each firm has its own reviewer and preparer.
# No model call. Run again, it changes nothing it finds done.
#   zsh test/load/setup.sh
cd "$(dirname "$0")/../.." || exit 1
RUN="${LOAD_RUN:-1}"
for n in 1 2 3 4 5; do
  echo "== firm $n of 5"
  LD_OWNER="ld-test-owner@example.test" LD_PEOPLE="ld-load-$RUN-$n" LD_FIRM="Made-up Load Firm $RUN-$n" node scripts/staging-test-firm.mjs || exit 1
  # The sign-in page allows only a few sign-ins a minute from one place.
  [[ $n == 5 ]] || sleep 30
done

# Assumed by Claude:
# - LOAD_RUN=2 makes five fresh firms for the run after the fixes: a month can be started only once in a firm.
