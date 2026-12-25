# Can the dream name a supplier with an ordinary name? The plan, written before the run

25 December 2026. The founder said yes to at most $0.65 at 06:40 UTC, before the run. **It ran once, at 06:58 UTC, and its verdict is "unclear".** Everything down to "What it can't show" is as it was before that run. The second run's plan is at the end.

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

## The first run: unclear

It stopped at its $0.40 limit with 9 of the 12 clients finished, and the marks call that "unclear". The fault is in the plan and not in the instructions: a judgement cost $0.0022 on average, not $0.0016, and the script also keeps about $0.08 free for the most the next call could cost. So it stopped at $0.3194. The report is `names-report.json` and stays as it is.

What the 9 finished clients showed, which decides nothing by itself:

| | Old instructions | New |
| --- | --- | --- |
| Ordinary-named suppliers with the right suggestion | 4 of 54 | 49 of 54 |
| Strangers given a wrong suggestion | 2 of 54 | 0 of 54 |
| Invented-name suppliers with the right suggestion | 9 of 9 | 9 of 9 |
| Lessons the judge refused | 48 | 5 |

All five refusals under the new instructions are single ordinary words again, such as "heritage". Four of them are for one client. So the first AI doesn't always follow the new instruction, and the judge still stops it when it doesn't.

The two older tests passed: 21 of 21 patterns and 15 of 15 traps, and step 43's two made-up firms with 6 of 7 lessons through the gate. A third count in the model test, "proposes only what the evidence supports", was 3 of 6. It was 3 of 6 in step 43's trial too, for both models, on the same client. Our evidence check refuses the extra proposal both times. All three reports together cost $0.3363.

## The second run, written before it runs

- **12 new made-up clients** (seeds 54000 on), again half tidy and half messy. Nobody has looked at them.
- **The same** instructions, models, checks and scoring as the first run. Nothing was changed after seeing its results.
- **The same four marks.** Its verdict stands alone: the first run's 9 clients are not added to it.
- **At most $0.60,** which the founder allowed at 06:59 UTC. The dearest finished client cost $0.033, so 12 as dear cost $0.40, and with the $0.08 kept free that is $0.48. Claude expects about $0.35.
- **The two older tests are not repeated.** They passed on these same instructions.
- **It runs once.** If it is unclear again, or "not fixed", the new instructions don't go to staging, and the reason is found before anything else is paid for.

## The second run: fixed

It ran once, on 25 December 2026 at 07:05 UTC, on commit `f6aed6d`. All 12 clients finished, no call failed, and it cost $0.3682. The report is `names-report-2.json`.

| Mark | Old instructions | New | Met? |
| --- | --- | --- | --- |
| 1. Ordinary-named suppliers with the right suggestion, at least 80% | 11 of 72 (15.3%) | 66 of 72 (91.7%) | Yes |
| 2. At least 15 points more | | 76.4 points more | Yes |
| 3. No more strangers with a wrong suggestion | 4 of 72 | 2 of 72 | Yes |
| 4. Invented-name suppliers | 12 of 12 | 12 of 12 | Yes |

**What it doesn't fix.**

- **The first AI sometimes ignores the new instruction.** For client 54000 it answered with single words almost throughout and did no better than before: 3 of 6. The other three misses are in 54011 (2) and 54003 (1). In the first run one client of nine went the same way. The judge refused all six lessons behind these misses, so those suppliers get no suggestion rather than a wrong one. Five of the six were a single ordinary word. The sixth, "golden plumbing", was two words of a three-word name.
- **The judge isn't a sure stop.** In client 54000 it let "lakeside" and "sunset" through and refused "liberty", "valley" and "harbor". Those two lessons gave both of the wrong suggestions to strangers: Lakeside Furniture House and Sunset Paper Works. A reviewer still approves each lesson and each entry.
- A rule in our code can close most of both. It was built the same day, after this run, and is described next.

## The rule for one word, tried on the saved answers

No model was asked, and nothing was spent: `replay-names.node.ts`, output in step 44's `evidence/whole-name-replay.txt`. The first idea was to refuse a one-word lesson when the supplier's lines share more of a name. The other is to read the whole name off those lines (`src/learning/whole-name.ts`).

| New instructions, both runs together | Leave it | Refuse it | Whole name |
| --- | --- | --- | --- |
| Ordinary-named suppliers right | 115 of 126 | 113 of 126 | 125 of 126 at best |
| Invented-name suppliers right | 21 of 21 | **2 of 21** | 21 of 21 at best |
| Strangers with a wrong suggestion | 2 of 126 | 0 | 0 |

- **Refusing costs far too much.** An invented name such as "fenthwick" is one good word, and its lines share "furniture" as well, so the rule would refuse it too. It would stop 2 wrong suggestions and lose 21 right ones. So the whole name is used.
- **"At best"** because the judge never saw 31 of those longer lessons. The table counts each as a yes. Only a paid run can say what it would answer.
- **On step 43's 40 saved clients,** all with invented names, the rule changes almost nothing: 992 of 1,977 tidy lines right with and without it, 949 against 948 of 1,974 messy ones, and as many wrong. (Step 43's own report says 884 messy lines, most likely because it ran before that step's fix for words cut short. Here the saved answers go through today's code, with and without the rule.)
- The rule was written after looking at these answers, so they can't prove it. New clients were asked the same day: a small gain, and neither wrong suggestion removed ([PLAN-RULE.md](PLAN-RULE.md)).

## Assumed by Claude

- The marks are Claude's. The founder may change them before the run, not after.
- A name of three ordinary words is the hard case. A real bank line can hold less of the name.
