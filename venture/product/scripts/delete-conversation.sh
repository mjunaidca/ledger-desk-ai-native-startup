#!/bin/zsh
# Deletes one conversation of a firm (its chat, tool calls, drafts not sent, and the files it sent that nothing in the
# books needs; those can't be brought back, see docs/deletion.md), on the Neon branch you name, from
# the owner's connection string in your clipboard. The Worker deletes the conversation at its next scheduled run;
# run this again after it to see the run finished.
#   zsh scripts/delete-conversation.sh --firm <firm ID> --branch <Neon branch ID> --conversation "chat:<firm>:<person>:<client>:<month>:<id>"
setopt PIPE_FAIL
cd "$(dirname "$0")/.." || exit 1
zparseopts -D -E -firm:=F -branch:=B -conversation:=V -confirm:=C
FIRM=${F[2]}; BRANCH=${B[2]}; NAME=${V[2]}; CONFIRM=${C[2]#=}
if [[ -z "$FIRM" || -z "$BRANCH" || -z "$NAME" ]]; then echo "Say --firm, --branch and --conversation. Nothing was run."; exit 1; fi
URL=$(pbpaste | tr -d '\r' | grep -oE "postgres(ql)?://[^[:space:]\"']+" | head -1)
printf '' | pbcopy
if [[ "$URL" != postgres* ]]; then echo "No connection string found in the clipboard. Nothing was run."; unset URL; exit 1; fi
npx esbuild scripts/delete-company-run.ts --bundle --platform=node --format=esm --packages=external --outfile=.wrangler/tmp/delete-company-run.mjs --log-level=warning || { unset URL; exit 1; }
SETUP_URL="$URL" MODE=conversation FIRM="$FIRM" BRANCH="$BRANCH" EXTRA="$NAME" CONFIRM="$CONFIRM" node .wrangler/tmp/delete-company-run.mjs 2>&1 | sed -E 's#postgres(ql)?://[^[:space:]"]+#[connection string removed]#g'
STATUS=$?
unset URL
exit $STATUS

# Assumed by Claude:
# - A conversation's name is put together from what the firm tells us (person, client, month, and web or the channel).
