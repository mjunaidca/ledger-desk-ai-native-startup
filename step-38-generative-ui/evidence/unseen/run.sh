#!/usr/bin/env bash
# Step 38: the unseen questions on staging, three times each. It spends money: only with the founder's yes.
#   bash run.sh <results.json, as a full path>
# The key comes from venture/product/.dev.vars and is never printed. With CONNECTOR_STUB_URL (try.mjs) a stand-in is asked instead.
OUT="${1:?Name the results file, as a full path}"
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE/../../../venture/product" || exit 1
if [ -z "$CONNECTOR_STUB_URL" ] && [ -z "$ANTHROPIC_API_KEY" ]; then
  ANTHROPIC_API_KEY="$(sed -n 's/^ANTHROPIC_API_KEY=//p' .dev.vars | tr -d '"')"
  export ANTHROPIC_API_KEY
fi
export CONNECTOR_MAX_USD="${CONNECTOR_MAX_USD:-1.5}" PROMPTFOO_DISABLE_TELEMETRY=1 PROMPTFOO_DISABLE_UPDATE=1
npx promptfoo eval -c "$HERE/promptfooconfig.yaml" --no-cache --no-table -o "$OUT"
[ -s "$OUT" ] || { echo "No results were written."; exit 1; }

# Assumed by Claude: None
