#!/bin/bash
# Prints the step 49 financial model. No database, no network, no money spent.
#   bash scripts/financial-model.sh
# The numbers it uses are in reports/financial-assumptions.ts. The printed copy is venture/docs/finance/model-output.md.
# Assumed by Claude: None.
set -euo pipefail
cd "$(dirname "$0")/.."
npx esbuild scripts/financial-model-run.ts --bundle --platform=node --format=esm --packages=external --outfile=.wrangler/tmp/financial-model-run.mjs --log-level=warning
node .wrangler/tmp/financial-model-run.mjs
