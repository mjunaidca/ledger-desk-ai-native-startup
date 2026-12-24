#!/bin/zsh
# Step 37: your answer to a disputed month, as the database's owner:
#   zsh scripts/billing-dispute.sh list
#   zsh scripts/billing-dispute.sh uphold <firm ID> <client ID> <YYYY-MM> ["what you tell the firm"]   the firm is right: credited in full
#   zsh scripts/billing-dispute.sh refuse <firm ID> <client ID> <YYYY-MM> "why"   the charge stands, and the firm reads why
#   zsh scripts/billing-dispute.sh --clipboard <any of the above>           reads the connection string from your
#       clipboard and then empties the clipboard, so it works from Claude Code's "!" line.
# The connection string is the database owner's: OWNER_URL, pasted when asked, or --clipboard. It is never shown, written
# to a file or kept in your history. Only you run this: the Worker's own role cannot decide a dispute.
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
npx esbuild scripts/billing-dispute-run.ts --bundle --platform=node --format=esm --packages=external --outfile=.wrangler/tmp/billing-dispute-run.mjs --log-level=warning || { unset URL; exit 1; }
# pg's warning about SSL-mode names is dropped, as in scripts/prod-setup.sh; everything else is shown.
OWNER_URL="$URL" node .wrangler/tmp/billing-dispute-run.mjs "$@" 2>&1 | grep -v -i "ssl mode\|sslmode\|libpq\|pg-connection-string\|trace-warnings\|^To prepare for this change\|^$" | sed -E 's#postgres(ql)?://[^[:space:]"]+#[connection string removed]#g'
STATUS=$?
unset URL
exit $STATUS

# Assumed by Claude:
# - Same pattern as scripts/founder-marks.sh.
