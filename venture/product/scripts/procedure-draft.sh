#!/bin/zsh
# Step 43: ways of working that came back in a firm's case files, as the database's owner:
#   zsh scripts/procedure-draft.sh list <firm ID>               each proposal, its steps and how many finished months hold them
#   zsh scripts/procedure-draft.sh write <firm ID> <draft ID>   writes it into venture/ksor/knowledge/rules/ as a draft for the expert
#   zsh scripts/procedure-draft.sh --clipboard <any of the above>  reads the owner's connection string from the clipboard, then empties it
# The connection string is the database owner's. Give it in OWNER_URL, paste it when asked, or use --clipboard; it is
# never shown, written to a file or kept in your history. It prints which Neon branch it ran on. Only you run this.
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
npx esbuild scripts/procedure-draft-run.ts --bundle --platform=node --format=esm --packages=external --outfile=.wrangler/tmp/procedure-draft-run.mjs --log-level=warning || { unset URL; exit 1; }
# pg's warning about SSL-mode names is dropped, as in scripts/founder-marks.sh; everything else is shown.
OWNER_URL="$URL" node .wrangler/tmp/procedure-draft-run.mjs "$@" 2>&1 | grep -v -i "ssl mode\|sslmode\|libpq\|pg-connection-string\|trace-warnings\|^To prepare for this change\|^$" | sed -E 's#postgres(ql)?://[^[:space:]"]+#[connection string removed]#g'
STATUS=$?
unset URL
exit $STATUS

# Assumed by Claude:
# - Same pattern as scripts/release.sh.
