# How the counting tool's comparison runs

**On hold. Don't run steps 2 and 3.** The reason is at the top of the plan named below.

Written by Claude on 25 December 2026, before it ran. **It spends the founder's money, $2.10 at most, so it runs once and only after their yes.** The marks are in `venture/product/evals/learning-value/PLAN-TOOL.md` and must be pushed first. It touches no server and no database, and every client is made up.

All commands run from `venture/product` on the founder's Mac, on the commit that holds this file, in `zsh`. The key is read from `.dev.vars` and is not shown.

1. **Try it without a model.** It should say 2 tests passed. Its numbers mean nothing.

   ```sh
   DREAM_DRY=1 DREAM_MAX_USD=1 VALUE_REPORT=/tmp/tool-dry.json npx vitest run --config evals/learning-value/with-tool.config.ts
   ```

2. **The proposing model's own test, with the tool on. At most $0.10.** It must find all 21 patterns and leave all 15 traps alone, as it did without the tool.

   ```sh
   DREAM_TOOL=1 DREAM_MAX_USD=0.10 zsh evals/dream/run.sh /tmp/tool-model-test.json
   python3 evals/dream/read.py /tmp/tool-model-test.json
   ```

   It asks Haiku only, the model that proposes in the product, six times in all.

3. **The comparison. At most $2.00, about 20 minutes.**

   ```sh
   ANTHROPIC_API_KEY="$(sed -n 's/^ANTHROPIC_API_KEY=//p' .dev.vars | tr -d '"')" DREAM_MAX_USD=2.00 VALUE_REPORT="$PWD/evals/learning-value/tool-report.json" npx vitest run --config evals/learning-value/with-tool.config.ts
   ```

4. **Keep every report as it is,** also when it stopped early or says "drop". Don't run it again for a better one. Send `tool-model-test.json` and `tool-report.json` back to step 44's thread.

## Assumed by Claude

- The Mac has the project's packages installed and an Anthropic key in `.dev.vars`, as for step 43's runs.
