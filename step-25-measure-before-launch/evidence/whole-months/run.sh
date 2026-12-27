#!/usr/bin/env bash
# Runs the five whole months in a temporary copy of the product at a commit, so nothing under venture/product changes.
#   WHOLE_DRY=1 ./run.sh <repo folder>                 no key, no money
#   LEDGER_LIVE_KEY=... ./run.sh <repo folder>         paid: at most WHOLE_MAX_USD (1)
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
repo="$(cd "${1:?give the repo folder}" && pwd)"
commit="$(git -C "$repo" rev-parse "${WHOLE_COMMIT:-HEAD}")"
[ -d "$repo/venture/product/node_modules" ] || { echo "No node_modules in $repo/venture/product: run npm ci there first."; exit 1; }
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
git -C "$repo" archive "$commit" venture | tar -x -C "$tmp"
ln -s "$repo/venture/product/node_modules" "$tmp/venture/product/node_modules"
cp "$here/cases.json" "$here/whole-months.live.ts" "$here/vitest.whole-months.config.ts" "$tmp/venture/product/"
echo "WHOLECOMMIT $commit $(date -u +%Y-%m-%dT%H:%MZ)"
cd "$tmp/venture/product"
npx vitest run --config vitest.whole-months.config.ts --reporter=verbose

# Assumed by Claude: the packages installed in the repo folder are those of the commit being run.
