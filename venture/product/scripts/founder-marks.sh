#!/bin/zsh
# Your own records for step 25's measures (the founder's picks, 19 December 2026), as the database's owner:
#   zsh scripts/founder-marks.sh list                   every firm, its name from sign-in and its mark (on screen only)
#   zsh scripts/founder-marks.sh mark <firm ID>         a firm run by your students or friends
#   zsh scripts/founder-marks.sh unmark <firm ID>       takes the mark off
#   zsh scripts/founder-marks.sh nudge <firm ID> [time] you chased the firm: now, or at a time such as 2026-12-18T09:30Z
# The connection string is the database owner's. Give it in OWNER_URL, or paste it when asked; it is never shown,
# written to a file or kept in your history. Only you run this: the Worker cannot mark a firm or record a nudge.
setopt PIPE_FAIL
cd "$(dirname "$0")/.." || exit 1
URL="${OWNER_URL:-}"
if [[ -z "$URL" ]]; then
  read -rs "URL?Paste the database's owner connection string (it will not be shown), then press Enter: "
  echo
fi
if [[ -z "$URL" ]]; then echo "No connection string. Nothing was run."; exit 1; fi
npx esbuild scripts/founder-marks-run.ts --bundle --platform=node --format=esm --packages=external --outfile=.wrangler/tmp/founder-marks-run.mjs --log-level=warning || { unset URL; exit 1; }
OWNER_URL="$URL" node .wrangler/tmp/founder-marks-run.mjs "$@" 2>&1 | sed -E 's#postgres(ql)?://[^[:space:]"]+#[connection string removed]#g'
STATUS=$?
unset URL
exit $STATUS

# Assumed by Claude:
# - Same pattern as scripts/weekly-report.sh: bundled with esbuild, the connection string passed only in the environment.
