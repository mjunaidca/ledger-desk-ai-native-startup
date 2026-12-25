#!/bin/zsh
# Step 43's paid trial, $1.00 at most. Run only with the founder's yes. The key is read from .dev.vars and not shown.
#   zsh run.sh <results.json> [full path of the folder with .dev.vars]     every case, three times, on both models
#   DREAM_DRY=1 zsh run.sh <results.json>                 no model is called and nothing is spent
#   DREAM_ONLY=1 DREAM_MAX_USD=0.10 zsh run.sh <results.json> ...   step 44: only the proposing model's own cases
#   DREAM_TOOL=1 DREAM_MAX_USD=0.10 zsh run.sh <results.json> ...   step 44: only the proposing model's own cases, with the counting tool on
cd "$(dirname "$0")" || exit 1
OUT="${1:?Name the results file}"; VARS="${2:-../..}/.dev.vars"
if [ "$DREAM_DRY" != 1 ]; then export ANTHROPIC_API_KEY="$(sed -n 's/^ANTHROPIC_API_KEY=//p' "$VARS" | tr -d '"')"
  [ -n "$ANTHROPIC_API_KEY" ] || { echo "No key in $VARS. Give the folder as a full path. Nothing was run."; exit 1; }
fi
export DREAM_MAX_USD="${DREAM_MAX_USD:-1}" PROMPTFOO_DISABLE_TELEMETRY=1
ONLY=(); [ "$DREAM_TOOL" = 1 -o "$DREAM_ONLY" = 1 ] && ONLY=(--filter-providers Haiku --filter-pattern "^dream")
npx promptfoo eval -c promptfooconfig.yaml --no-cache "${ONLY[@]}" -o "$OUT"
unset ANTHROPIC_API_KEY

# Assumed by Claude:
# - None.
