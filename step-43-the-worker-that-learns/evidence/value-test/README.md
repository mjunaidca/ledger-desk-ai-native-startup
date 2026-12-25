# Is the learning worth having? What the test found

25 December 2026. The [plan and the pass marks](../../../venture/product/evals/learning-value/PLAN.md) were pushed at 03:42 UTC (`6dd4d01`), before the first run. The test ran once, just after 03:43 UTC, on 400 made-up clients. No model was called and nothing was spent. All figures are in [report.json](report.json).

## The answer

**The mechanism works, the AI in it has not earned its place, and no user can see any of it yet.** Lessons put the right account beside about half of the questions. Counting words with ordinary code did as well or better at finding the pattern. What the lessons add is fewer wrong suggestions, and that comes from the evidence check, the test cases and the approval, not from the AI.

## What a user sees today

On staging, signed in as the firm's owner and reviewer, 25 December 2026, 03:39 UTC, reading only:

- The second made-up client's November has one open question: "The line of 2026-11-03 for 87.50 sits in holding account 69999. Which account does it belong to?" Its suggestion is empty.
- The first made-up client has no such question.
- Each client shows one month. A lesson needs three finished months, one held-out case written by a person, and a reviewer's approval. The product has no page for the last two.

So the live product behaves today exactly as it would without step 43.

## The scores

Months 4 to 9 of each client. "Lessons at their best" have a proposer that already knows every supplier, so the real AI can't score higher.

| Lines | Way | Right | Wrong | No suggestion |
| --- | --- | --- | --- | --- |
| Tidy (19,917) | Nothing, as today | 0% | 0% | 100% |
| | Plain rule: same first two words, same account three months running | 46.4% | 1.8% | 51.9% |
| | Word counting, no AI and no approval | 51.4% | 2.8% | 45.7% |
| | Lessons at their best | 50.8% | 1.7% | 47.6% |
| Messy (19,895) | Nothing, as today | 0% | 0% | 100% |
| | Plain rule | 25.9% | 1.5% | 72.7% |
| | Word counting | 49.7% | 3.7% | 46.6% |
| | Lessons at their best | 43.0% | 1.8% | 55.2% |

The spread across clients is wide: lessons were right on 36.5% to 64.7% of a tidy client's lines, and 26.0% to 54.6% of a messy one's.

| Mark set before the run | Tidy | Messy |
| --- | --- | --- |
| Lessons improve on nothing | **Pass** (50.8% right; 3.2% of suggestions wrong) | **Pass** (43.0%; 4.1%) |
| It gets better with time, month 4 to month 9 | **Pass** (39.7% to 50.8%) | **Pass** (30.1% to 45.6%) |
| Lessons beat the plain rule | **Unclear** (4.4 points more) | **Pass** (17.1 points more) |
| Lessons beat word counting | **Fail** (0.6 points fewer) | **Fail** (6.7 points fewer, with half as many wrong) |
| An out-of-date lesson stops | **Pass** (0) | **Fail** (44 old suggestions) |

The gain comes by month 6. After that it stays level or falls a little, because one wrong answer by a reviewer stops a lesson for good.

## What the lessons cost a person

For one client over six months, about 100 lines:

| | Right suggestions | A person's work |
| --- | --- | --- |
| Plain rule | 46 tidy, 26 messy | none |
| Word counting | 51 tidy, 49 messy | none |
| Lessons at their best | 51 tidy, 43 messy | 14 test cases to write, and 13 (tidy) or 15 (messy) lessons to approve |

## Why the AI can't do better here

The evidence check accepts a lesson only if the same words stand in every line behind it. An AI might know that two spellings are one company, but our check throws that proposal away. So we pay for an AI and then allow it only what counting can find. The cost is cents. The point is that it adds a part to look after without adding a result.

## A fault this test found

When a supplier changes account and the bank cuts its name short that month ("LUMB" for "LUMBER"), the reviewer's new answer doesn't count against the old lesson, because the words differ. The old suggestion then stays. All 44 old suggestions had this cause; a throwaway script checked each one afterwards on the same clients. It is **not fixed**: changing `src/learning/` means repeating the paid proof run and a release. A reviewer still approves every entry.

## Checked against the real database

Four of the clients also went through the real evidence check, gate, approval and search, on a throwaway database. 398 of 400 lines got the same answer as the fast version. In the other two the database gave no suggestion where the fast version gave the right one. Their cause was not traced.

## What this test can't show

- Whether a real firm values it. No reviewer used it, so there is no figure for time saved.
- What the real AI scores. It was not run here. In the step's own runs, on two made-up firms, Haiku found every lesson that was there.
- How messy real bank lines are. The answer against the plain rule depends on it.

## Claude's advice, not a decision

Keep the memory, the checks and the approval. Try word counting as the proposer in front of the same checks, and drop the weekly AI call if it holds up. Don't sell learning until a reviewer has used it on real months.

## Assumed by Claude

- "Test all live and like me" was read as: look at staging as a signed-in user, and run the repeated months as a simulation, because staging has no client with three finished months.
- The mix of suppliers and the messy lines are guesses. The plan lists them.
- Shares are rounded to one decimal, so a row can add up to 99.9% or 100.1%.
