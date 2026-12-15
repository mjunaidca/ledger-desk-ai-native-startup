#!/bin/zsh
# Adds one made-up client ("madeup-hvac-1") to your firm on the Neon DEV branch, with its AI preparer, made-up
# books for November 2026 and made-up statements, and assigns the reviewer (and preparer) you name.
#   zsh scripts/dev-add-client.sh <firm ID from the home screen> <reviewer's email> [preparer's email]
# Another made-up client (stage 8j): add --client madeup-hvac-2; add --card-break for one 50.00 break on the card statement.
# Step 21: add --cost-twice and the books hold one 420.00 parts payment twice, so the bank does not agree.
# The reviewer must already be in the firm as a reviewer (invite them on the home screen and accept).
# It reads the dev branch's owner connection from .dev.vars (DATABASE_URL) without showing it, and refuses to
# run unless the database says it is the dev branch. Nothing is changed if any check fails.
setopt PIPE_FAIL
cd "$(dirname "$0")/.." || exit 1
URL=$(grep '^DATABASE_URL=' .dev.vars 2>/dev/null | head -1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//')
if [[ -z "$URL" ]]; then echo "No DATABASE_URL in .dev.vars. Nothing was run."; exit 1; fi
npx esbuild scripts/dev-add-client-run.ts --bundle --platform=node --format=esm --packages=external --outfile=.wrangler/tmp/dev-add-client-run.mjs --log-level=warning || { unset URL; exit 1; }
SETUP_URL="$URL" node .wrangler/tmp/dev-add-client-run.mjs "$@" 2>&1 | sed -E 's#postgres(ql)?://[^[:space:]"]+#[connection string removed]#g'
STATUS=$?
unset URL
exit $STATUS

# Assumed by Claude:
# - The flags go after the emails or between them; the script takes them out before reading the emails.
# - .dev.vars's DATABASE_URL is the dev branch's owner connection (checked again by the database itself before any change).
