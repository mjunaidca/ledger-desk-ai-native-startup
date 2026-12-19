#!/bin/zsh
# Prints the week's feedback items (step 26, item 3 of the founder's brief), every firm's, grouped by kind: bug, request,
# praise, confusion, each with its firm ID, its job ID if any, its words and its time. No item says who sent it.
# Read only, as the usage_reporter role, the same way as scripts/weekly-report.sh.
#   zsh scripts/feedback-week.sh                     the last full week (Monday to Monday, UTC)
#   zsh scripts/feedback-week.sh --week 2026-12-14   the week starting that Monday
#   zsh scripts/feedback-week.sh --json              the same, as JSON
# The connection string is the database owner's (the role the usage part made a member of usage_reporter). Give it in
# REPORT_URL, or paste it when asked; it is never shown, written to a file or kept in your history.
setopt PIPE_FAIL
cd "$(dirname "$0")/.." || exit 1
URL="${REPORT_URL:-}"
if [[ -z "$URL" ]]; then
  read -rs "URL?Paste the database's owner connection string (it will not be shown), then press Enter: "
  echo
fi
if [[ -z "$URL" ]]; then echo "No connection string. Nothing was run."; exit 1; fi
npx esbuild scripts/feedback-week-run.ts --bundle --platform=node --format=esm --packages=external --outfile=.wrangler/tmp/feedback-week-run.mjs --log-level=warning || { unset URL; exit 1; }
REPORT_URL="$URL" node .wrangler/tmp/feedback-week-run.mjs "$@" 2>&1 | sed -E 's#postgres(ql)?://[^[:space:]"]+#[connection string removed]#g'
STATUS=$?
unset URL
exit $STATUS

# Assumed by Claude:
# - Same pattern as scripts/weekly-report.sh: bundled with esbuild, the connection string passed only in the environment.
# - Not run against any real database yet: tested on a throwaway PostgreSQL 17 (test/native/feedback.node.ts).
