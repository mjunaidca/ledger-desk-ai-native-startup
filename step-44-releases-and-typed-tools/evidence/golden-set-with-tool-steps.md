# The golden set without and with the counting tool: the steps

*Written on 27 December 2026, before the run. Two paid runs, each once, $0.10 at most each. They change nothing in the product, on staging or on production. The tool stays switched off, whatever they say.*

**What it answers:** does the AI still find every pattern and leave every trap alone when it may ask the counting tool? The set has 21 patterns and 15 traps over three rounds, for two made-up clients.

**What it can't answer:** whether the tool should be switched on. The clients have invented supplier names, where one word is always enough. That hides the fault staging showed on 25 December, when the AI proposed "fuel" for Sample Fuel Stop. A comparison with ordinary names and the judge costs up to $3.00 and isn't planned.

**The marks, set before the run:** "the same" is 21 of 21, 15 of 15 and 6 of 6 in both. Anything less with the tool is "worse with the tool", and is written down as that. If a run stops at its limit, the answer is "unclear". Neither run is repeated for a better score.

From `venture/product`, in `zsh`, on the Mac. The key is read from `.dev.vars` and isn't shown.

1. Without the tool:

   ```sh
   DREAM_ONLY=1 DREAM_MAX_USD=0.10 zsh evals/dream/run.sh /tmp/golden-without-tool.json
   ```

   ```sh
   python3 evals/dream/read.py /tmp/golden-without-tool.json
   ```

2. With the tool:

   ```sh
   DREAM_TOOL=1 DREAM_MAX_USD=0.10 zsh evals/dream/run.sh /tmp/golden-with-tool.json
   ```

   ```sh
   python3 evals/dream/read.py /tmp/golden-with-tool.json
   ```

3. Send back both JSON files and what the reader printed, as they are.

Both were tried without a model on 27 December 2026 and ran to the end. Those numbers mean nothing, because the answers were written by us.

**After the run, 27 December 2026, 23:20 UTC:** neither run reached the marks above (3 of 6 for the evidence, in both), and with the tool on offer the AI never asked it. So "the same" and "worse with the tool" don't fit: the tool itself was not tried. [The runs](golden-set-runs-27-dec/README.md).

## Assumed by Claude

- The Mac has the project's packages and an Anthropic key in `.dev.vars`.
- $0.02 to $0.05 for each run, from the plan of 25 December 2026. The limit stops a run before it could pass $0.10.
