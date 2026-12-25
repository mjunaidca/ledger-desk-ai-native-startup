# Can the dream name a supplier with an ordinary name? The plan, written before the run

25 December 2026. Not run yet. The founder said yes to at most $0.65 at 06:40 UTC, before the run.

## Why

On staging the AI proposed the word "fuel" for a supplier named Sample Fuel Stop. The judge refused it as too general, and was right. The first AI is told to give "the fewest words that name that supplier". Step 43's test clients all have invented names such as Lodthford, where one word is enough, so no test showed the fault.

## The fix

Only the first AI's instructions change (`src/learning/dream.ts`): one word is enough only when it is unusual, and a name made of ordinary words is given whole. The judge's instructions and our code's checks stay as they are.

## What runs

- **12 new made-up clients** (seeds 53000 on), half tidy and half messy, four months each. Nobody has looked at them. The fix was written before any AI saw them, and none of their words is an example in the instructions.
- **Each client:** six suppliers with ordinary three-word names, two of which share a trade and an account; one with an invented name; one seen in two months only; one that goes to two accounts.
- **Two ways on the same clients:** the old instructions and the new. Haiku 5.5 proposes, as in the product. Then our evidence check, one test case for each supplier, and Sonnet 5.5 as the judge, as in the product. The same lesson for the same client is judged once and the answer used for both ways.
- **Scored on a later month's lines,** and on six strangers a client that share one word with a known supplier and belong in another account.
- **It runs once.** It isn't repeated for a better score.

## The marks

**Fixed** needs all of these:

1. With the new instructions, at least 80% of the ordinary-named suppliers get the right suggestion.
2. That is at least 15 points more than with the old ones.
3. No more strangers get a wrong suggestion than with the old ones.
4. At most one invented-name supplier fewer gets a right suggestion.

Any failed call, or fewer than 12 finished clients, is "unclear". Anything else is "not fixed", and the new instructions don't go to staging.

**And two older tests must still pass with the new instructions:** step 43's model test for the first AI (all 21 patterns found, all 15 traps left alone, over three rounds), and step 43's run on two made-up firms, with its own checks.

If the old instructions also do well, the cause above is wrong, and that is reported.

## The money

| Part | Most it may spend | Claude expects |
| --- | --- | --- |
| This comparison | $0.40 | about $0.30: 24 dreams and up to 170 judgements, at step 43's averages of $0.0018 and $0.0016 |
| Step 43's model test for the first AI | $0.10 | under $0.01 |
| Step 43's two made-up firms | $0.12 | about $0.02 |
| **Together** | **$0.62** | **about $0.33** |

Each script stops before a call that could pass its limit.

## What it can't show

The names and the books are made up, and simpler than real ones. How often a real reviewer agrees stays unknown.

## Assumed by Claude

- The marks are Claude's. The founder may change them before the run, not after.
- A name of three ordinary words is the hard case. A real bank line can hold less of the name.
