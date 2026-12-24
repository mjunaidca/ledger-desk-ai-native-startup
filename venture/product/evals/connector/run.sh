#!/usr/bin/env bash
# Step 34: one run of the connector's eval set. It spends money: only with the founder's yes, or from CI under its cap.
#   bash run.sh <results.json> [promptfoo options]
#   CONNECTOR_SET=intents bash run.sh <results.json>   the dashboard's twenty questions (step 38), in place of the forty
cd "$(dirname "$0")" || exit 1
OUT="${1:?Name the results file}"; shift
[ -n "$ANTHROPIC_API_KEY" ] || export ANTHROPIC_API_KEY="$(sed -n 's/^ANTHROPIC_API_KEY=//p' ../../.dev.vars 2>/dev/null | tr -d '"')"
export CONNECTOR_MAX_USD="${CONNECTOR_MAX_USD:-1.5}" PROMPTFOO_DISABLE_TELEMETRY=1 PROMPTFOO_DISABLE_UPDATE=1
npx promptfoo eval -c promptfooconfig.yaml --no-cache --no-table -o "$OUT" "$@"
[ -s "$OUT" ] || { echo "No results were written."; exit 1; }
