#!/bin/zsh
# Your own records for step 25's measures (the founder's picks, 19 December 2026), as the database's owner:
#   zsh scripts/founder-marks.sh list                   every firm, its name from sign-in and its mark (on screen only)
#   zsh scripts/founder-marks.sh mark <firm ID>         a firm run by your students or friends
#   zsh scripts/founder-marks.sh unmark <firm ID>       takes the mark off
#   zsh scripts/founder-marks.sh nudge <firm ID> [time] you chased the firm: now, or at a time such as 2026-12-18T09:30Z
#   zsh scripts/founder-marks.sh rehearsal <firm ID> [firm ID ...]     step 26: rehearsal firms (an AI-played client, never a pilot)
#   zsh scripts/founder-marks.sh not-rehearsal <firm ID> [firm ID ...] takes that mark off
#   zsh scripts/founder-marks.sh --clipboard <any of the above>         step 26: reads the connection string from your
#       clipboard and then empties the clipboard, so it works from Claude Code's "!" line (which cannot answer a
#       hidden question). Copy the owner's connection string from Neon first.
# The connection string is the database owner's. Give it in OWNER_URL, paste it when asked, or use --clipboard; it is
# never shown, written to a file or kept in your history. It prints which Neon branch it ran on, so production and
# the dev branch (staging) cannot be mixed up. Only you run this: the Worker cannot mark a firm or record a nudge.
setopt PIPE_FAIL
cd "$(dirname "$0")/.." || exit 1
URL="${OWNER_URL:-}"
if [[ "$1" == "--clipboard" ]]; then
  shift
  URL=$(pbpaste | tr -d '\r' | sed -E -e 's/^[[:space:]]*psql[[:space:]]+//' -e "s/^[\"']//" -e "s/[\"'][[:space:]]*$//" -e 's/[[:space:]]+$//')
  # The string is not left in the clipboard.
  printf '' | pbcopy
  if [[ "$URL" != postgres* ]]; then echo "The clipboard does not hold a connection string. Copy the owner's connection string from Neon, then run this again. Nothing was run."; unset URL; exit 1; fi
fi
if [[ -z "$URL" ]]; then
  read -rs "URL?Paste the database's owner connection string (it will not be shown), then press Enter: "
  echo
fi
if [[ -z "$URL" ]]; then echo "No connection string. Nothing was run."; exit 1; fi
npx esbuild scripts/founder-marks-run.ts --bundle --platform=node --format=esm --packages=external --outfile=.wrangler/tmp/founder-marks-run.mjs --log-level=warning || { unset URL; exit 1; }
# pg's warning about SSL-mode names is dropped, as in scripts/prod-setup.sh; everything else is shown.
OWNER_URL="$URL" node .wrangler/tmp/founder-marks-run.mjs "$@" 2>&1 | grep -v -i "ssl mode\|sslmode\|libpq\|pg-connection-string\|trace-warnings\|^To prepare for this change\|^$" | sed -E 's#postgres(ql)?://[^[:space:]"]+#[connection string removed]#g'
STATUS=$?
unset URL
exit $STATUS

# Assumed by Claude:
# - Same pattern as scripts/weekly-report.sh: bundled with esbuild, the connection string passed only in the environment.
