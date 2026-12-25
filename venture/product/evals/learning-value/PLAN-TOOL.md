# Does the counting tool help the AI? The plan, written before the run

> **On hold since 25 December 2026, 06:36 UTC, and nothing was spent.** On staging the AI proposed the single word "fuel" for a supplier named Sample Fuel Stop, and the judge rightly refused it. Two things here would have hidden that. Every client below has invented supplier names, where one word is always enough. And no judge checks the lessons, so a word that is too general would count as good. The AI's instructions change first. Then this plan needs ordinary names and the judge, new seeds, a new price and a new yes, or the comparison is dropped.

25 December 2026. Not run yet. The founder said yes to the money at 06:26 UTC, before the run.

## What runs

- **Three ways, on the same clients and behind the same evidence check and test cases:** the AI with the tool, the AI alone, and counting alone. The plain rule is shown beside them. It decides nothing.
- **Clients:** 20 tidy and 20 messy made-up clients with new seeds (51000 and 52000 on), nine months each, months 4 to 9 scored. Nobody has looked at them. The dry run uses other clients (91000 and 92000 on).
- **Model:** Haiku 5.5 proposes, as in the product, with the product's own prompt and tool. One dream a month for each of the two AI ways: 480 dreams.
- **No second model judges the lessons here,** for any of the three. In step 43's run it said yes to all 488 lessons it saw and took $0.79 of the $1.23. Leaving it out keeps the three ways equal and the run inside the money that is left.
- **It isn't repeated for a better score.** If it stops early, the finished clients are reported as they are.

## The money

| Part | Most it may spend | Claude expects |
| --- | --- | --- |
| This comparison | $2.00 | $1.00 to $1.80 |
| Step 43's own model test for the proposing model, repeated with the tool on | $0.10 | $0.02 to $0.05 |
| **Together** | **$2.10** | |

The script stops before a call that could pass its limit. About $2.22 of the $5 the founder allowed for step 43 is left, by step 43's own count on 25 December 2026 at 06:13 UTC. The founder said yes to using $2.10 of it here. The expected figures come from step 43's run, where 240 dreams cost $0.44. A dream with the tool is up to four calls instead of one.

## The marks, for tidy and messy clients separately

The tool's gain is the AI with it against the AI alone, client by client. "Surely" means that 95 of 100 redrawn sets of the same clients agree on the direction.

| Mark | When |
| --- | --- |
| Better | At least 1.5 points more lines right, surely, and at most 0.5 points more wrong. Or at least 0.5 points fewer wrong, surely, and at most 0.5 points fewer right |
| Worse | At least 1.5 points fewer right, surely. Or at least 0.5 points more wrong, surely |
| No better | Anything else |

**Keep the tool** only if one set says better, neither says worse, and the AI asked it in at least half of its dreams. **Otherwise it is dropped.** If more than 5% of the calls fail, or fewer than 15 clients of a set finish, the answer is "unclear", and the tool stays off.

The tool also goes on only if the model test passes with it as it did without it: all 21 patterns found and all 15 traps left alone, over three rounds. `evals/dream/run.sh` runs it with `DREAM_TOOL=1`.

## What Claude expects

**That the tool is more likely to be dropped than kept.** In step 43's run the AI alone was right on 50.2% of tidy lines, and counting on 50.9%. That leaves a counting tool almost nothing to add there. On messy lines the gap was 2 points, 44.8 against 46.8. If the tool helps anywhere, it is there.

## What it can't show

- The clients are made up. Whether a real firm values it stays unknown.
- It says nothing about whether the AI earns its place against counting. Both numbers are in the report, but step 43's marks already answered that, and the founder chose the AI knowing it.

## Assumed by Claude

- The marks, the limits and the drop rule are Claude's. The founder may change them before the run, not after.
- A lesson the second model would refuse counts here for every way alike.
- Twenty clients a set can show a gap of about 2 points. A smaller one counts as no better.
