#!/bin/zsh
# Step 46's paid test. Run it only with the founder's yes, once for each model. The key is read from .dev.vars and not shown.
#   zsh evals/support-sort/run.sh claude-haiku-5-5 <report.json>        at most $0.10
#   zsh evals/support-sort/run.sh claude-sonnet-5-5 <report.json>       at most $0.50, only if Haiku did not pass
#   SORT_DRY=right zsh evals/support-sort/run.sh claude-haiku-5-5 <report.json>    no model, nothing spent
cd "$(dirname "$0")/../.." || exit 1
MODEL="${1:?Name the model}"; OUT="${2:?Name the report file, with its full path}"
case "$MODEL" in
  claude-haiku-5-5) export SORT_MAX_USD=0.10 ;;
  claude-sonnet-5-5) export SORT_MAX_USD=0.50 ;;
  *) echo "Only claude-haiku-5-5 or claude-sonnet-5-5. Nothing was run."; exit 1 ;;
esac
if [ -e "$OUT" ]; then echo "$OUT is there already. A report is never overwritten. Nothing was run."; exit 1; fi
npx esbuild evals/support-sort/run.ts --bundle --platform=node --format=esm --packages=external --outfile=.wrangler/tmp/support-sort.mjs --log-level=warning || exit 1
if [ -z "$SORT_DRY" ]; then
  export ANTHROPIC_API_KEY="$(sed -n 's/^ANTHROPIC_API_KEY=//p' .dev.vars | tr -d '"')"
  [ -n "$ANTHROPIC_API_KEY" ] || { echo "There is no key in .dev.vars. Nothing was run."; exit 1; }
fi
node .wrangler/tmp/support-sort.mjs "$MODEL" "$OUT"
unset ANTHROPIC_API_KEY

# Assumed by Claude:
# - None.
