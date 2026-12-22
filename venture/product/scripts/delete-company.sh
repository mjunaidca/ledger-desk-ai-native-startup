#!/bin/zsh
# Deletes a firm that leaves, one stage at a time, on the Neon branch you name, from the owner's connection string
# in your clipboard (emptied after it is read). Each store is done once and recorded; run it again to go on.
#   zsh scripts/delete-company.sh --firm <firm ID> --branch <Neon branch ID> --stage content --export-given 2026-12-22
#   zsh scripts/delete-company.sh --firm <firm ID> --branch <Neon branch ID> --stage proof        (30 days later)
#   add --confirm=production for production's branch.
# A conversation alone: scripts/delete-conversation.sh.
setopt PIPE_FAIL
cd "$(dirname "$0")/.." || exit 1
zparseopts -D -E -firm:=F -branch:=B -stage:=S -export-given:=X -confirm:=C
FIRM=${F[2]}; BRANCH=${B[2]}; STAGE=${S[2]}; GIVEN=${X[2]}; CONFIRM=${C[2]#=}
if [[ -z "$FIRM" || -z "$BRANCH" || ( "$STAGE" != content && "$STAGE" != proof ) ]]; then echo "Say --firm, --branch and --stage content or proof. Nothing was run."; exit 1; fi
if [[ "$STAGE" == content && -z "$GIVEN" ]]; then echo "The content stage needs --export-given <date the firm got its export>. Nothing was run."; exit 1; fi
URL=$(pbpaste | tr -d '\r' | grep -oE "postgres(ql)?://[^[:space:]\"']+" | head -1)
printf '' | pbcopy
if [[ "$URL" != postgres* ]]; then echo "No connection string found in the clipboard. Nothing was run."; unset URL; exit 1; fi
npx esbuild scripts/delete-company-run.ts --bundle --platform=node --format=esm --packages=external --outfile=.wrangler/tmp/delete-company-run.mjs --log-level=warning || { unset URL; exit 1; }
SETUP_URL="$URL" MODE="$STAGE" FIRM="$FIRM" BRANCH="$BRANCH" EXTRA="$GIVEN" CONFIRM="$CONFIRM" node .wrangler/tmp/delete-company-run.mjs 2>&1 | sed -E 's#postgres(ql)?://[^[:space:]"]+#[connection string removed]#g'
STATUS=$?
unset URL
exit $STATUS

# Assumed by Claude:
# - The owner's connection is the one with the right to step into firm_eraser (it made the role).
