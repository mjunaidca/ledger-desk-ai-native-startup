# How the test of the new instructions runs

**The first run is done, and its verdict is "unclear"**: it stopped at its limit with 9 of 12 clients finished. Its reports are in `names-test/` and `venture/product/evals/learning-value/names-report.json`. Don't run the steps under "The first run" again.

## The second run

At most $0.60, which the founder allowed on 25 December 2026 at 06:59 UTC. One paid command, once. From `venture/product` on the founder's Mac, on the commit that holds this file:

1. Without a model. It should say 3 tests passed.

   ```sh
   DREAM_DRY=1 DREAM_MAX_USD=1 VALUE_REPORT=/tmp/names-dry-2.json npx vitest run --config evals/learning-value/names.config.ts
   ```

2. Old instructions against new, on 12 new clients:

   ```sh
   ANTHROPIC_API_KEY="$(sed -n 's/^ANTHROPIC_API_KEY=//p' .dev.vars | tr -d '"')" DREAM_MAX_USD=0.60 VALUE_REPORT="$PWD/evals/learning-value/names-report-2.json" npx vitest run --config evals/learning-value/names.config.ts
   ```

3. Send back `names-report-2.json` as it is, whatever it says.

## The first run

Written by Claude on 25 December 2026, before it ran. **It spends the founder's money, $0.62 at most, and it runs once.** The founder said yes to at most $0.65 at 06:40 UTC. The marks are in `venture/product/evals/learning-value/PLAN-NAMES.md` and are pushed first. It touches no server and no live database, and every client is made up.

All commands run from `venture/product` on the founder's Mac, on the commit that holds this file, in `zsh`. The key is read from `.dev.vars` and is not shown.

1. **Without a model.** It should say 3 tests passed. Its numbers mean nothing.

   ```sh
   DREAM_DRY=1 DREAM_MAX_USD=1 VALUE_REPORT=/tmp/names-dry.json npx vitest run --config evals/learning-value/names.config.ts
   ```

2. **Step 43's model test, for the first AI only. At most $0.10.** All 21 patterns and all 15 traps.

   ```sh
   DREAM_ONLY=1 DREAM_MAX_USD=0.10 zsh evals/dream/run.sh /tmp/names-model-test.json
   python3 evals/dream/read.py /tmp/names-model-test.json
   ```

3. **Old instructions against new. At most $0.40.**

   ```sh
   ANTHROPIC_API_KEY="$(sed -n 's/^ANTHROPIC_API_KEY=//p' .dev.vars | tr -d '"')" DREAM_MAX_USD=0.40 VALUE_REPORT="$PWD/evals/learning-value/names-report.json" npx vitest run --config evals/learning-value/names.config.ts
   ```

4. **Step 43's two made-up firms. At most $0.12.**

   ```sh
   ANTHROPIC_API_KEY="$(sed -n 's/^ANTHROPIC_API_KEY=//p' .dev.vars | tr -d '"')" DREAM_AUTHOR=claude-haiku-5-5 DREAM_JUDGE=claude-sonnet-5-5 DREAM_MAX_USD=0.12 DREAM_REPORT=/tmp/two-firms-new-instructions.json npx vitest run --config evals/dream/vitest.config.ts
   ```

5. **Run each paid step once and keep every report as it is.** If step 2 fails, stop and send it. Otherwise send all three back to step 44's thread, whatever they say.

## Assumed by Claude

- The Mac has the project's packages installed and an Anthropic key in `.dev.vars`, as for step 43's runs.
