#!/bin/zsh
# Step 35: the restore drill (docs/restore-drill.md). Run by the founder. It only reads. The owner's address comes from the
# clipboard, which is then emptied, and is never shown.
#   zsh scripts/restore-drill.sh before     production's address copied: counts everything and saves the picture
#   zsh scripts/restore-drill.sh after br-... 2026-12-23T09:29:40Z
#                                           the restored branch's address copied: counts again and compares. The two are
#                                           the branch Neon made and the time in the snapshot's name (the console shows no ID)
setopt PIPE_FAIL
cd "$(dirname "$0")/.." || exit 1
[[ "$1" == before || "$1" == after ]] || { echo "Say before or after. Nothing was read."; exit 1; }
URL=$(pbpaste | tr -d '\r' | grep -oE "postgres(ql)?://[^[:space:]\"']+" | head -1)
printf '' | pbcopy
[[ "$URL" == postgres* ]] || { echo "No connection string on the clipboard. Nothing was read."; exit 1; }
WHAT="$1" BRANCH="$2" SNAPSHOT="$3" SRC_URL="$URL" node scripts/restore-drill-run.mjs 2>&1 | grep -v "^    at \|^Node.js\|^$" | sed -E 's#postgres(ql)?://[^[:space:]"]+#[connection string removed]#g'
STATUS=$?
unset URL
exit $STATUS

# Assumed by Claude: the founder copies the owner role's direct address from Neon's Connect window, as for scripts/backup-branch.sh.
