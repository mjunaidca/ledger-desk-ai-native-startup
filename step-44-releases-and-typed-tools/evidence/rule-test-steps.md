# How the test of the one-word rule runs

Written by Claude on 25 December 2026. **It ran once, at 07:35 UTC, for $0.27 of the $0.50 the founder allowed at 07:23 UTC. The result is at the end of `PLAN-RULE.md`.** The marks are in `venture/product/evals/learning-value/PLAN-RULE.md` and were pushed before the run. It touches no server and no live database, and every client is made up.

From `venture/product` on the founder's Mac, in `zsh`, on the commit that holds this file. The key is read from `.dev.vars` and is not shown.

1. Without a model. It should say 2 tests passed. Its verdict means nothing.

   ```sh
   DREAM_DRY=1 DREAM_MAX_USD=1 VALUE_REPORT=/tmp/rule-dry.json npx vitest run --config evals/learning-value/rule.config.ts
   ```

2. The paid run, once:

   ```sh
   ANTHROPIC_API_KEY="$(sed -n 's/^ANTHROPIC_API_KEY=//p' .dev.vars | tr -d '"')" DREAM_MAX_USD=0.50 VALUE_REPORT="$PWD/evals/learning-value/rule-report.json" npx vitest run --config evals/learning-value/rule.config.ts
   ```

3. Send back `rule-report.json` as it is, whatever it says. Don't run it again.

## Assumed by Claude

- The Mac has the project's packages installed and an Anthropic key in `.dev.vars`, as for the names test.
