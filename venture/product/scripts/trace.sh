#!/bin/zsh
# Step 35: follows one job through every part of the product, from its number (the correlation ID on its usage row).
#   zsh scripts/trace.sh month-0123...            the last 7 days on staging
#   zsh scripts/trace.sh month-0123... production 2
# It prints each step in order and writes an OpenTelemetry file under .wrangler/tmp/traces (not in Git). Read only.
setopt PIPE_FAIL
cd "$(dirname "$0")/.." || exit 1
npx esbuild scripts/trace-run.ts --bundle --platform=node --format=esm --packages=external --outfile=.wrangler/tmp/trace-run.mjs --log-level=warning || exit 1
node .wrangler/tmp/trace-run.mjs "$@"

# Assumed by Claude:
# - Same pattern as scripts/weekly-report.sh: bundled with esbuild, nothing kept but the file above.
