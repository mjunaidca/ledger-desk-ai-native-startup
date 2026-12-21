#!/bin/zsh
# Prints Ledger Desk's weekly report (step 25): active firms, activation, retention by weekly cohort, jobs, cost per
# job and the share of jobs accepted without correction. Read only, as the usage_reporter role.
#   zsh scripts/weekly-report.sh                     the last full week (Monday to Monday, UTC)
#   zsh scripts/weekly-report.sh --week 2026-12-07   the week starting that Monday
#   zsh scripts/weekly-report.sh --routing           step 29: calls and cost by worker, model, work and data, and hand-overs
#   zsh scripts/weekly-report.sh --json              the same, as JSON
# The connection string is the database owner's (the role the migration made a member of usage_reporter). Give it in
# REPORT_URL, or paste it when asked; it is never shown, written to a file or kept in your history.
# Run on the dev branch (staging) by Claude on 19 December 2026, with the founder's yes (step 25 evidence, staging/).
# The report switches row security on for its own transaction: through Neon's pooler a connection can arrive with it off.
setopt PIPE_FAIL
cd "$(dirname "$0")/.." || exit 1
URL="${REPORT_URL:-}"
if [[ -z "$URL" ]]; then
  read -rs "URL?Paste the database's owner connection string (it will not be shown), then press Enter: "
  echo
fi
if [[ -z "$URL" ]]; then echo "No connection string. Nothing was run."; exit 1; fi
npx esbuild scripts/weekly-report-run.ts --bundle --platform=node --format=esm --packages=external --outfile=.wrangler/tmp/weekly-report-run.mjs --log-level=warning || { unset URL; exit 1; }
REPORT_URL="$URL" node .wrangler/tmp/weekly-report-run.mjs "$@" 2>&1 | sed -E 's#postgres(ql)?://[^[:space:]"]+#[connection string removed]#g'
STATUS=$?
unset URL
exit $STATUS

# Assumed by Claude:
# - Same pattern as scripts/dev-add-parts.sh: bundled with esbuild, the connection string passed only in the environment.
