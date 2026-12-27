#!/bin/bash
# Prints the step 49 financial model. No database, no network, no money spent.
#   bash scripts/financial-model.sh
# The numbers it uses are in reports/financial-assumptions.ts. The printed copy is venture/docs/finance/model-output.md.
# Assumed by Claude: None.
set -euo pipefail
cd "$(dirname "$0")/.."
# The built code goes straight to Node and is never a file, so two runs at once can't read each other's half-written one.
npx esbuild scripts/financial-model-run.ts --bundle --platform=node --format=esm --packages=external --log-level=warning | node --input-type=module -
