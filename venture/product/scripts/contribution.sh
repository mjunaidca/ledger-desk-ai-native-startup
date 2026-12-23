#!/bin/zsh
# Prints the contribution statement (step 36): per client file, firm and worker, then sensitivity and the price floor.
#   zsh scripts/contribution.sh --simulated                     a made-up month; no database, no connection string
#   zsh scripts/contribution.sh --clipboard                     this month so far, pilots only
#   zsh scripts/contribution.sh --clipboard --rehearsals        the AI-played rehearsal firms, labelled so
#   zsh scripts/contribution.sh --clipboard --month 2026-12 --costs <file>   with the month's bill totals
# --clipboard reads the database owner's connection string from the clipboard and empties it. Without it, give the string
# in REPORT_URL or paste it when asked. It is never shown, written to a file or kept in your history. Reads usage rows
# only, as usage_reporter, and leaves one row in report_runs saying that it ran.
setopt PIPE_FAIL
cd "$(dirname "$0")/.." || exit 1
URL="${REPORT_URL:-}"
if [[ "$1" == "--clipboard" ]]; then
  shift
  URL=$(pbpaste | tr -d '\r' | sed -E -e 's/^[[:space:]]*psql[[:space:]]+//' -e "s/^[\"']//" -e "s/[\"'][[:space:]]*$//" -e 's/[[:space:]]+$//')
  printf '' | pbcopy
  if [[ "$URL" != postgres* ]]; then echo "The clipboard does not hold a connection string. Nothing was run."; unset URL; exit 1; fi
elif [[ " $* " != *" --simulated "* && -z "$URL" ]]; then
  read -rs "URL?Paste the database's owner connection string (it will not be shown), then press Enter: "
  echo
  if [[ -z "$URL" ]]; then echo "No connection string. Nothing was run."; exit 1; fi
fi
npx esbuild scripts/contribution-run.ts --bundle --platform=node --format=esm --packages=external --outfile=.wrangler/tmp/contribution-run.mjs --log-level=warning || { unset URL; exit 1; }
REPORT_URL="$URL" node .wrangler/tmp/contribution-run.mjs "$@" 2>&1 | grep -v -i "sslmode\|ssl mode\|pg-connection-string\|trace-warnings\|^To prepare for this change" | sed -E 's#postgres(ql)?://[^[:space:]"]+#[connection string removed]#g'
STATUS=$?
unset URL
exit $STATUS

# Assumed by Claude:
# - Same pattern as scripts/weekly-report.sh and scripts/founder-marks.sh.
