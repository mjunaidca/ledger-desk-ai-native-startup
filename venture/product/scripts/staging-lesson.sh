#!/bin/zsh
# Step 44: gives a made-up firm's second sample client three made-up finished months on the Neon DEV branch, so one lesson can
# be shown on staging from the AI's proposal to the suggestion:
#   zsh scripts/staging-lesson.sh <firm ID>
# It says whether the client's open month will be in the first trial. It approves nothing and calls no model.
# It reads the dev branch's owner connection from .dev.vars (DATABASE_URL) without showing it, and refuses to run unless the
# database says it is the dev branch. Nothing is changed if any check fails.
setopt PIPE_FAIL
cd "$(dirname "$0")/.." || exit 1
URL=$(grep '^DATABASE_URL=' .dev.vars 2>/dev/null | head -1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//')
if [[ -z "$URL" ]]; then echo "No DATABASE_URL in .dev.vars. Nothing was run."; exit 1; fi
npx esbuild scripts/staging-lesson-run.ts --bundle --platform=node --format=esm --packages=external --outfile=.wrangler/tmp/staging-lesson-run.mjs --log-level=warning || { unset URL; exit 1; }
SETUP_URL="$URL" node .wrangler/tmp/staging-lesson-run.mjs "$@" 2>&1 | sed -E 's#postgres(ql)?://[^[:space:]"]+#[connection string removed]#g'
STATUS=$?
unset URL
exit $STATUS

# Assumed by Claude:
# - Same pattern as scripts/dev-add-client.sh.
