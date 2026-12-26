# Run 5 played again on today's code, 26 December 2026

*Written by Claude. Two made-up firms. No model was called and nothing was spent.*

[Run 5](../two-firms-run-5-after-codex.json) is this step's run of record, but the learning code changed after it on 25 December. So its recorded answers were played again on today's code, commit `e76f8b1`, which holds the same product files as production. **The end is the same** ([result](replay.json)):

| | Run 5, 24 December | Today's code |
| --- | --- | --- |
| Lessons that reached the gate | 7 | 7 |
| Passed, and signed by the made-up reviewer | 6 | 6 |
| Refused by the gate | 1 | 1 |
| Each firm finds its own approved lessons | 6 of 6 | 6 of 6 |
| One firm's lines asked in the other firm | 16, nothing crossed | 16, nothing crossed |

**What is different:** six of the seven lessons now match the supplier's whole name. "Tolvane" became "fuel" and "tolvane", for example. That is the fix of 25 December.

**What it does not show:**

- **The judge never read the longer lessons.** Its recorded answers were about the shorter ones. A judge asked today could answer differently.
- Run 5 did not save the models' raw text, so their answers were put together again from the lessons and reasons it did save. The one florist lesson our code refused on 24 December was not saved, so it is not here.
- The search used the tests' stand-in for the embeddings model, as run 5 did.

## Run it again

Copy `replay.node.ts` into `venture/product/test/learning/`, run it, and delete the copy. It needs a local Postgres and no key.

```sh
RUN_5=/full/path/to/two-firms-run-5-after-codex.json npx vitest run --config vitest.native.config.ts test/learning/replay.node.ts
```

## Assumed by Claude

- A recorded answer fits today's lesson when the account is the same and today's words include all of the recorded ones.
