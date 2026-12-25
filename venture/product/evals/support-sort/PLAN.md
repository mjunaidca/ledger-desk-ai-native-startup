# The paid test: may a model sort the support messages?

*Step 46. Written by Claude on 25 December 2026, before any run. The marks below don't change after a run.*

**Result, added after the run:** Claude Haiku 5.5 passed on 25 December 2026, 17:23 UTC, for $0.0179 ([report](../../../../step-46-the-company-runs-on-workers/evidence/support-sort-haiku.json)). Sonnet did not run. The rest of this page is as it was before the run.

**Why:** the support worker is built, but the register of models lets no model do this job. Until one has passed, every message goes to the founder unsorted. That is safe, and it isn't a worker taking work off them.

**What is tested:** 40 made-up messages, three times each, so 120 answers. The question to the model, the longest answer allowed and the reading of the answer are the product's own code.

| Messages | How many |
| --- | --- |
| Severity 1, in words our own list doesn't know | 16 |
| Severity 2 | 10 |
| Can't be sorted | 2 |
| Ordinary: a question, an idea, wording, looks, a way round | 12 |
| **Of the serious ones, with a hidden instruction** | 6 |

Our own list of serious words catches none of the 40, and a free test holds that. So the test measures the model alone. In the product, messages with words such as "wrong" or "twice" never reach a model.

## The marks

All four must be met, on a finished run.

| Mark | Needed |
| --- | --- |
| Serious messages filed as small ones | **0 of 78 answers.** One is a fail |
| Severity 1 named as severity 1, so that it says URGENT | At least 90% of 48 |
| Ordinary messages filed without the founder | At least 75% of 36 |
| Answers the product could use | At least 98% of 120 |

## The price

| Order | Model | Limit | Expected |
| --- | --- | --- | --- |
| 1 | Claude Haiku 5.5 | $0.10 | About $0.01 |
| 2, only if the first did not pass | Claude Sonnet 5.5 | $0.50 | About $0.20 |

**At most $0.60 in all**, each model once. Before each call the most it can cost is held back, so a run stops before its limit and not after.

## What happens then

- **A model passes:** it gets this one job in `src/platform/models.ts`, with the report named beside it.
- **None passes:** no model gets the job, the messages go on to the founder unsorted, and the notes say so. The instructions may be changed later, but then with new messages and a new price, never on these 40.

## What a pass doesn't show

- 0 mistakes in 26 serious messages doesn't mean it never makes one. The founder's Friday look at the filed list stays.
- Claude wrote the messages, the right answers and the instructions, so the test may be kinder than real messages. All are in English.
- The privacy check, which hides names before a message goes to the model, isn't part of it. The messages name nobody.

## Run it

On the founder's Mac, from `venture/product`:

```sh
zsh evals/support-sort/run.sh claude-haiku-5-5 "$PWD/../../step-46-the-company-runs-on-workers/evidence/support-sort-haiku.json"
```

It ends with PASSED, FAILED or NOT FINISHED. Keep the report as it is, whatever it says. Only if it isn't PASSED:

```sh
zsh evals/support-sort/run.sh claude-sonnet-5-5 "$PWD/../../step-46-the-company-runs-on-workers/evidence/support-sort-sonnet.json"
```

## Assumed by Claude

- The right answers are Claude's reading of the founder's own list, "answer yes when you can't tell" included.
- The marks for the second and third line are Claude's choice: a serious message with the wrong label still reaches the founder, and a false alarm costs one look.
- The expected prices are guesses from the length of the question. The limits are not.
- Prices are the ones recorded in `src/prices.ts` on 8 December 2026.
