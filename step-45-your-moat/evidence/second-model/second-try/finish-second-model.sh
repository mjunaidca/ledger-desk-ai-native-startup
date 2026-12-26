#!/bin/bash
# Finishes the second try of 26 December 2026 after the Mac's full disk stopped it. Same tested code, unchanged.
# Asks once, in this order, the 21 cases that were never asked: 107 to 117, then 121 to 130.
# sim-106 and sim-120 broke off without an answer. They are not asked again, because "no case gets a second try" was fixed
# before the run, and they count as not right. The seven finished cases are not asked again either. The first files are only read.
#   bash finish-second-model.sh 0.85       paid. 0.85 stands for what Cloudflare's own page shows for GLM-5.3 on 26 December (UTC), in dollars
#   bash finish-second-model.sh            paid, when that figure can't be read: half b counts as its whole limit, $1.86, so $1.43 is left
#   DRY=1 bash finish-second-model.sh      free
# Run it where run-second-model.sh ran: inside <copy>/venture/product, with Node 24. Keep the Mac awake.
set -u
OUT="${OUT:-$PWD/../../../second-model-out}"
export VITE_CONFIG_NATIVE_IGNORE_WARNING=true LEDGER_LIVE_KEY=none LEDGER_LIVE_SUBJECT=worker LEDGER_LIVE_MODEL=@cf/zai-org/glm-5.3 LEDGER_LIVE_ONLY=unseen
if [ "${DRY:-}" = 1 ]; then export LEDGER_LIVE_DRY=1; P=dry-finish; else P=finish; fi
stop() { echo "$1 Nothing more was run."; exit 1; }
grep -q pdfsAsWords src/worker/close-worker.ts || stop "This is not the test branch."
for f in first rest-a rest-b; do [ -s "$OUT/$f.txt" ] || stop "$OUT/$f.txt is missing."; done
for h in a b; do [ -e "$OUT/$P-$h.txt" ] && stop "$OUT/$P-$h.txt is there already: this part was started before."; done
room() { for d in "$PWD" "$OUT" "${TMPDIR:-/tmp}"; do [ "$(df -Pk "$d" | awk 'NR==2 {print $4}')" -ge 5242880 ] || stop "Less than 5 GB is free at $d."; done; }
room
# first.txt and rest-a.txt say what they cost. rest-b.txt broke before it could say. Cloudflare's own figure settles it, with $0.05 added
# for rounding. A figure under $0.50 can't hold what the finished cases used, so the page is behind and is not believed.
SPENT=$(node -e '
  const of = (f) => { const m = require("fs").readFileSync(process.argv[1] + "/" + f + ".txt", "utf8").match(/LIVEEDGESPEND (\{.*\})/); if (!m) throw new Error("no cost in " + f); return JSON.parse(m[1]).usd; };
  const most = of("first") + of("rest-a") + 1.86;
  const given = process.argv[2] === "" ? undefined : Number(process.argv[2]);
  if (given !== undefined && !(given >= 0.5)) throw new Error("not an amount, or too little to be true");
  console.log((given === undefined ? most : given + 0.05).toFixed(4));' "$OUT" "${1:-}") || stop "The money already spent could not be read."
part() { # rows, log
  room
  LEFT=$(node -e 'console.log((Math.floor((4 - Number(process.argv[1])) * 100) / 100).toFixed(2))' "$SPENT")
  node -e 'process.exit(Number(process.argv[1]) >= 0.4 ? 0 : 1)' "$LEFT" || stop "Only \$$LEFT is left of the \$4."
  echo "Cases of rows $1, at most \$$LEFT."
  LEDGER_LIVE_ROWS=$1 LEDGER_LIVE_MAX_USD=$LEFT npx vitest run --config vitest.live.config.ts test/live/edge-cases.live.ts --reporter=verbose > "$OUT/$2.txt" 2>&1
  grep -hE "^LIVEEDGE(SAID|SPEND|FAILED)? |→" "$OUT/$2.txt" | cut -c1-1500
  # When this part can't say what it cost, all it was allowed counts as spent.
  SPENT=$(node -e 'const m = require("fs").readFileSync(process.argv[1], "utf8").match(/LIVEEDGESPEND (\{.*\})/); console.log((Number(process.argv[2]) + (m ? JSON.parse(m[1]).usd : Number(process.argv[3]))).toFixed(4));' "$OUT/$2.txt" "$SPENT" "$LEFT")
}
part 7-17 "$P-a"
part 21-30 "$P-b"
echo "Counted in all: \$$SPENT of the \$4."
