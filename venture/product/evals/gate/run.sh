#!/bin/zsh
# Step 43: the gate as a Promptfoo run. It ends with an error when any lesson gets another answer than the one written for it.
#   DREAM_DRY=1 zsh run.sh <results.json>                  no model is called and nothing is spent
#   zsh run.sh <results.json> [full path of the folder with .dev.vars]     paid, $0.15 at most. Run only with the founder's yes
# The key is read from .dev.vars and not shown.
cd "$(dirname "$0")" || exit 1
OUT="${1:?Name the results file}"; VARS="${2:-../..}/.dev.vars"
if [ "$DREAM_DRY" != 1 ]; then export ANTHROPIC_API_KEY="$(sed -n 's/^ANTHROPIC_API_KEY=//p' "$VARS" | tr -d '"')"
  [ -n "$ANTHROPIC_API_KEY" ] || { echo "No key in $VARS. Give the folder as a full path. Nothing was run."; exit 1; }
fi
# Before each call the most it could cost is held back, about $0.084, so under a cap of $0.10 the run stopped once $0.016 was spent.
export DREAM_MAX_USD="${DREAM_MAX_USD:-0.15}" PROMPTFOO_DISABLE_TELEMETRY=1
npx promptfoo eval -c promptfooconfig.yaml --no-cache -o "$OUT"
STATUS=$?
unset ANTHROPIC_API_KEY
exit $STATUS

# Assumed by Claude:
# - None.
