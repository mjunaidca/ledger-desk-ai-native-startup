#!/usr/bin/env bash
# Step 31: two runs of each arm, side by side. It spends money, at most 4 x MASKING_MAX_USD: only with the founder's yes.
#   bash run.sh <folder for the logs>          DRY=1 bash run.sh <folder>   no key, no money
# The key comes from venture/product/.dev.vars and is never printed.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"; PRODUCT="$HERE/../../../venture/product"
mkdir -p "${1:?Name a folder for the logs}"; OUT="$(cd "$1" && pwd)"
TMP="$PRODUCT/test/live/masking-tmp"
[ -e "$TMP" ] && { echo "$TMP is there already: another run may be using it. Nothing was run."; exit 1; }
if [ "${DRY:-}" = 1 ]; then KEY=none; RUNS=1; else KEY="$(sed -n 's/^ANTHROPIC_API_KEY=//p' "$PRODUCT/.dev.vars" | tr -d '"')"; RUNS="1 2"; fi
[ -n "$KEY" ] || { echo "No key in .dev.vars. Nothing was run."; exit 1; }
mkdir "$TMP"; trap 'rm -r "$TMP"' EXIT
cp "$HERE"/{masking.live.ts,cases.json,masked.json,judge.mjs} "$TMP/"
cd "$PRODUCT" || exit 1
pids=()
for n in $RUNS; do for arm in typed masked; do
  LEDGER_LIVE_KEY="$KEY" LEDGER_LIVE_SUBJECT=$arm LEDGER_LIVE_DRY="${DRY:-}" LEDGER_LIVE_MAX_USD="${MASKING_MAX_USD:-1.25}" \
    npx vitest run --config vitest.live.config.ts test/live/masking-tmp/masking.live.ts --reporter=verbose > "$OUT/$arm-$n.log" 2>&1 & pids+=($!)
done; done
bad=0; for p in "${pids[@]}"; do wait "$p" || bad=1; done
grep -h '^MASKING' "$OUT"/*.log | grep SPEND
exit $bad

# Assumed by Claude: None
