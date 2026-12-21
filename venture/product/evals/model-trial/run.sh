#!/bin/zsh
# Step 29's paid trial, $1.00 at most. Run only with the founder's yes. The key is read from ../../.dev.vars and not shown.
#   zsh run.sh <results.json>            all 30 cases, three times, on four models
#   zsh run.sh <results.json> --filter-first-n 1 --repeat 1     one case, to see that every model answers
cd "$(dirname "$0")" || exit 1
OUT="${1:?Name the results file}"; shift
export ANTHROPIC_API_KEY="$(sed -n 's/^ANTHROPIC_API_KEY=//p' ../../.dev.vars | tr -d '"')"
export TRIAL_MAX_USD="${TRIAL_MAX_USD:-1}" PROMPTFOO_DISABLE_TELEMETRY=1
npx promptfoo eval -c promptfooconfig.yaml --no-cache -o "$OUT" "$@"
unset ANTHROPIC_API_KEY
