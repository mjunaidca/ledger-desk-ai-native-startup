#!/bin/zsh
# Adds the database parts that are missing on the Neon DEV branch (step 22: the sample client button), each in one
# transaction. Makes no login and no Hyperdrive config. Reads the dev branch's owner connection from .dev.vars
# (DATABASE_URL) without showing it, and refuses to run unless the database says it is the dev branch.
#   zsh scripts/dev-add-parts.sh
setopt PIPE_FAIL
cd "$(dirname "$0")/.." || exit 1
URL=$(grep '^DATABASE_URL=' .dev.vars 2>/dev/null | head -1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//')
if [[ -z "$URL" ]]; then echo "No DATABASE_URL in .dev.vars. Nothing was run."; exit 1; fi
npx esbuild scripts/dev-add-parts-run.ts --bundle --platform=node --format=esm --packages=external --outfile=.wrangler/tmp/dev-add-parts-run.mjs --log-level=warning || { unset URL; exit 1; }
SETUP_URL="$URL" node .wrangler/tmp/dev-add-parts-run.mjs 2>&1 | sed -E 's#postgres(ql)?://[^[:space:]"]+#[connection string removed]#g'
STATUS=$?
unset URL
exit $STATUS

# Assumed by Claude:
# - Same reading of .dev.vars as scripts/dev-add-client.sh.
