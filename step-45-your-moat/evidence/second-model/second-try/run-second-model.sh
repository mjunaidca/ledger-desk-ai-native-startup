#!/bin/bash
# Step 45, second try of a model that isn't Claude (GLM-5.3 on Cloudflare), 26 December 2026. Muhammad's yes: at most $4 in all.
# Works in a copy of the repo of its own. It never touches main, staging or production, and commits nothing.
#   bash run-second-model.sh dry     free: every step with made-up answers
#   bash run-second-model.sh first   paid, at most $0.60: cases 1 to 3. READ the three answers before going on
#   bash run-second-model.sh rest    paid, at most what is left of $4: cases 4 to 30, in two halves at once
# Run it from inside the folder <copy>/venture/product, with Node 24, signed in to Cloudflare (npx wrangler whoami).
set -u
OUT="${OUT:-$PWD/../../../second-model-out}"; mkdir -p "$OUT"
export VITE_CONFIG_NATIVE_IGNORE_WARNING=true LEDGER_LIVE_KEY=none LEDGER_LIVE_SUBJECT=worker LEDGER_LIVE_MODEL=@cf/zai-org/glm-5.3 LEDGER_LIVE_ONLY=unseen
grep -q pdfsAsWords src/worker/close-worker.ts || { echo "This is not the test branch. Nothing was run."; exit 1; }
ask() { # rows, most USD, log
  LEDGER_LIVE_ROWS=$1 LEDGER_LIVE_MAX_USD=$2 npx vitest run --config vitest.live.config.ts test/live/edge-cases.live.ts --reporter=verbose > "$OUT/$3" 2>&1
}
show() { grep -hE "^LIVEEDGE(SAID|SPEND|FAILED)? |→" "$OUT/$1" | cut -c1-1500; }
case "${1:-}" in
  dry) LEDGER_LIVE_DRY=1 ask 1-30 50 dry.txt; show dry.txt | grep -E "SPEND|→"; echo "Right: 29 of 30 expected. Only sim-114 may fail: our own product refuses that journal since 26 December." ;;
  first)
    [ -e "$OUT/first.txt" ] && { echo "The first three were already paid for: $OUT/first.txt. Nothing was run."; exit 1; }
    ask 1-3 0.60 first.txt; show first.txt ;;
  rest)
    [ -e "$OUT/first.txt" ] || { echo "Run and read the first three first."; exit 1; }
    ls "$OUT"/rest-*.txt >/dev/null 2>&1 && { echo "The rest was already started. Nothing was run."; exit 1; }
    # What the first three cost. If that can't be read, their whole limit counts as spent.
    HALF=$(node -e 'const s=require("fs").readFileSync(process.argv[1],"utf8").match(/LIVEEDGESPEND (\{.*\})/);let u=0.6;try{u=JSON.parse(s[1]).usd}catch{};if(!(u>=0&&u<=0.6))u=0.6;console.log((Math.floor((4-u)*50)/100).toFixed(2))' "$OUT/first.txt")
    echo "At most \$$HALF for each half."
    ask 4-17 "$HALF" rest-a.txt & ask 18-30 "$HALF" rest-b.txt & wait
    show rest-a.txt; show rest-b.txt ;;
  *) sed -n 2,9p "$0" ;;
esac
