#!/bin/zsh
# The weekly report on 100 MADE-UP jobs on the Neon DEV branch (step 25, the founder's Done when): written, reported
# and rolled back in one transaction, so nothing stays. No model is called. Reads the dev branch's owner connection from
# .dev.vars (DATABASE_URL) without showing it, and refuses to run unless the database says it is the dev branch.
#   zsh scripts/made-up-report-on-dev.sh
setopt PIPE_FAIL
cd "$(dirname "$0")/.." || exit 1
URL=$(grep '^DATABASE_URL=' .dev.vars 2>/dev/null | head -1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//')
if [[ -z "$URL" ]]; then echo "No DATABASE_URL in .dev.vars. Nothing was run."; exit 1; fi
npx esbuild scripts/made-up-report-on-dev-run.ts --bundle --platform=node --format=esm --packages=external --outfile=.wrangler/tmp/made-up-report-on-dev-run.mjs --log-level=warning || { unset URL; exit 1; }
SETUP_URL="$URL" node .wrangler/tmp/made-up-report-on-dev-run.mjs 2>&1 | sed -E 's#postgres(ql)?://[^[:space:]"]+#[connection string removed]#g'
STATUS=$?
unset URL
exit $STATUS

# Assumed by Claude:
# - Same reading of .dev.vars as scripts/dev-add-parts.sh.
