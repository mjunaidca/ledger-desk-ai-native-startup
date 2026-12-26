#!/bin/zsh
# Step 47, staging only: shows the sandbox renewing itself without waiting for 8 AM in Karachi.
#   zsh scripts/staging-sandbox-yesterday.sh make    turns the sandbox on, with one that carries yesterday's date
#   zsh scripts/staging-sandbox-yesterday.sh look    reads only: the switch, the sandboxes, their visitors
# Reads the dev branch's owner connection from .dev.vars (DATABASE_URL) without showing it, and refuses to run unless
# the database says it is the dev branch.
setopt PIPE_FAIL
cd "$(dirname "$0")/.." || exit 1
URL=$(grep '^DATABASE_URL=' .dev.vars 2>/dev/null | head -1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//')
if [[ -z "$URL" ]]; then echo "No DATABASE_URL in .dev.vars. Nothing was run."; exit 1; fi
npx esbuild scripts/staging-sandbox-yesterday-run.ts --bundle --platform=node --format=esm --packages=external --outfile=.wrangler/tmp/staging-sandbox-yesterday-run.mjs --log-level=warning || { unset URL; exit 1; }
SETUP_URL="$URL" node .wrangler/tmp/staging-sandbox-yesterday-run.mjs "$@" 2>&1 | sed -E 's#postgres(ql)?://[^[:space:]"]+#[connection string removed]#g'
STATUS=$?
unset URL
exit $STATUS

# Assumed by Claude:
# - Same reading of .dev.vars as scripts/dev-add-client.sh.
