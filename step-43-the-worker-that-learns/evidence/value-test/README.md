# Is the learning worth having? What the test found

25 December 2026. The [plan and the pass marks](../../../venture/product/evals/learning-value/PLAN.md) were pushed at 03:42 UTC (`6dd4d01`), before the first run. The test ran once, just after 03:43 UTC, on 400 made-up clients. No model was called and nothing was spent. All figures of this first run are in [report-first-run.json](report-first-run.json).

**Two runs followed the same day, and they are at the top because they change the picture:** the real AI on 40 of these clients, and a fix for one fault, measured on 400 fresh clients.

## The answer

**The learning works, plain counting finds the patterns as well as the AI does, and no user can see any of it yet.** Lessons put the right account beside about half of the questions. That is most of what is possible: about 39 lines in 100 name a supplier that is new or was seen in fewer than three months. What the lessons add over bare counting is fewer wrong suggestions, and most of that comes from the evidence check and the test cases.

## The real AI

Haiku 5.5 proposed and Sonnet 5.5 judged, on 20 tidy and 20 messy clients of the first run, on commit `9d7e52c`, before the fix below. One run, 04:05 to 04:17 UTC, no failed call, $1.23 ([plan](../../../venture/product/evals/learning-value/PLAN-REAL.md), pushed first; [report](report-real-ai.json)).

| Right / wrong, % of all lines | Tidy | Messy |
| --- | --- | --- |
| Plain rule | 46.3 / 1.8 | 24.0 / 1.5 |
| Word counting, no checks | 51.2 / 2.9 | 49.1 / 3.8 |
| Counting behind our checks | 50.9 / 2.4 | 46.8 / 2.2 |
| **Real AI behind our checks** | **50.2 / 1.7** | **44.8 / 1.9** |
| Lessons with my "perfect" proposer | 50.5 / 1.7 | 42.6 / 1.9 |

**By the marks set first, the AI doesn't earn its place, on either question or set.** The nearest it came is on tidy lines, 0.7 points fewer wrong than counting behind the checks; the mark asked for 1.0. The judge said yes to all 488 lessons it saw, so it changed nothing. None of these lines held a planted instruction, so this doesn't show that the judge is useless.

**What this test could not show: suppliers with ordinary names.** Every supplier here has an invented first name, such as Lodthford Tools. All 488 lessons the judge saw contain that name, and none of the AI's 2,357 proposals rests on ordinary words alone. On 25 December, in step 44's learning run on staging, the supplier was called Sample Fuel Stop. The AI proposed the one word "fuel", and the judge refused it as too general. That was right: here, half of the new suppliers share a steady supplier's trade word, and half of those belong in another account.

- The AI is told to give "the fewest words" that name a supplier. The judge is told to refuse words too general to name one. For an ordinary name the two pull apart, and the lesson is lost.
- So 50.2% and 44.8% hold only for clients whose suppliers all have a distinctive name. Real clients also buy from suppliers with ordinary names, and we haven't measured how many.
- The size of the effect is a sum, not a measurement: if one line in four that the AI gets right came from such a supplier, and every one of those lessons were refused, 44.8% would become 33.6%.
- Counting behind the checks had no judge in this test, so its figures don't show this loss either.

**A correction.** The plan and the first version of this page said the real AI can't beat the "perfect" proposer. On messy lines it did, 44.8 against 42.6. My proposer offered a supplier's first word or all of its words, so it was not the best possible.

## Why lessons missed lines, and what was fixed

The founder asked for the cause to be found and fixed. By cause, on the first run's clients:

| Lines | Tidy | Messy | What to do |
| --- | --- | --- | --- |
| Right suggestion | 50.8% | 43.0% | |
| New supplier | 24.1% | 24.1% | Nothing to learn from |
| Seen in fewer than three months | 15.6% | 15.1% | Our rule of three |
| One slip by the reviewer blocks the lesson for good | 6.6% | 6.2% | Came from our rule "none shows the opposite". **Changed**, see version 2 below |
| The supplier moved for good, and old answers block the new lesson | 1.2% | 1.2% | The same rule |
| The bank cut the name short | none | 8.6% | **Fixed** |
| Wrong suggestion | 1.7% | 1.8% | Mostly the month an account changes |

**The first fix.** "LUMB" and "LUMBER" now count as one word, in the code and in the database, when another word of the lesson is there in full. It also ends the fault below, where an old suggestion stayed.

**Measured on 400 fresh clients**, not looked at while fixing, with [the marks set first](../../../venture/product/evals/learning-value/PLAN-FIX.md) ([before](report-fresh-before-fix.json), [after](report-fresh-after-fix.json)). No model was called.

| | Before | After | Mark |
| --- | --- | --- | --- |
| Messy: right | 43.3% | **51.0%** | Pass |
| Messy: wrong | 1.8% | 1.6% | Pass |
| Messy: old suggestions after a supplier changed account | 41 | **0** | Pass |
| Tidy: right / wrong | 51.1% / 1.6% | 51.1% / 1.6% | Pass |
| Messy: word counting, given the same help with cut names | 49.9% / 3.7% | 51.6% / 3.4% | Lessons against counting: still **fail**, with half as many wrong |

On four of these clients the real database gave the same answer on all 394 lines. The clients come from the same generator, so this shows the fix works on what it was made for, not on a real bank's lines. **The fix is not on staging or production; it goes live with step 44**, and the real AI has not been run on it.

## What a user sees today

On staging, signed in as the firm's owner and reviewer, 25 December 2026, 03:39 UTC, reading only:

- The second made-up client's November has one open question: "The line of 2026-11-03 for 87.50 sits in holding account 69999. Which account does it belong to?" Its suggestion is empty.
- The first made-up client has no such question.
- Each client shows one month. A lesson needs three finished months, one held-out case written by a person, and a reviewer's approval. The product has no page for the last two.

So the live product behaves today exactly as it would without step 43.

## Version 2 of the rule: a lesson may return

The founder chose that an opposite answer stops a lesson at once, and that it can count again after three newer months agree. Measured on 400 more fresh clients, each with one extra supplier that truly has two accounts under the same words, as a trap ([marks set first](../../../venture/product/evals/learning-value/PLAN-RETURN.md); [version 1](report-return-rule-version-1.json), [version 2](report-return-rule-version-2.json)). No model was called.

| | Version 1 | Version 2 | Mark |
| --- | --- | --- | --- |
| Tidy: right | 48.9% | 52.2% | **Unclear**: 3.3 points more, 4 were asked for |
| Messy: right | 49.2% | 52.6% | **Unclear**: 3.4 points more |
| Wrong, tidy and messy | 1.8% and 1.8% | 2.1% and 2.1% | Pass |
| Old suggestions after a supplier changed account | 0 | 0 | Pass |
| Right in month 9, tidy and messy (no mark was set) | 48.6% and 48.9% | 55.6% and 56.1% | The gain grows, because slips no longer pile up |

**What it costs.** On the trap supplier, wrong suggestions went from about 6 to about 9 in 100 of its lines. That is the risk named on the card.

**Counting still finds as much:** with the same new rule it was right on 54.0% and 54.4%, and wrong about twice as often (4.0% and 5.1%).

**A supplier that moved for good gains almost nothing.** Its held-out case still names the old account, so the gate refuses the new lesson until a person corrects the case. Step 44's page should ask for that.

The real database agreed on all 424 lines of the four clients checked there.

## The first run's scores

Months 4 to 9 of each client. "Lessons at their best" have a proposer that already knows every supplier, which this page first called the most the real AI could reach (corrected above).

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

## Why the AI doesn't do better here

The evidence check accepts a lesson only if the same words stand in every line behind it. An AI might know that two spellings are one company, but our check throws that proposal away. So we pay for an AI and then allow it only what counting can find. The cost is cents. The point is that it adds a part to look after without adding a result.

## A fault this test found

When a supplier changes account and the bank cuts its name short that month ("LUMB" for "LUMBER"), the reviewer's new answer doesn't count against the old lesson, because the words differ. The old suggestion then stays. All 44 old suggestions had this cause; a throwaway script checked each one afterwards on the same clients. It is fixed in the code, as above.

## Checked against the real database

Four of the clients also went through the real evidence check, gate, approval and search, on a throwaway database. 398 of 400 lines got the same answer as the fast version. In the other two the database gave no suggestion where the fast version gave the right one. Their cause was not traced.

## What this test can't show

- Whether a real firm values it. No reviewer used it, so there is no figure for time saved.
- How messy real bank lines are. The answer against the plain rule depends on it.

## The founder's decision, 25 December 2026

"I don't think counting replaces AI. AI uses a tool for this? Like, then you make a code engine?" So counting becomes a tool the AI uses, built in step 44. The test has not measured that yet.

## Claude's advice before that decision

Keep the memory, the checks and the approval. Try word counting as the proposer in front of the same checks, and drop the weekly AI call if it holds up. Don't sell learning until a reviewer has used it on real months.

## Assumed by Claude

- "Test all live and like me" was read as: look at staging as a signed-in user, and run the repeated months as a simulation, because staging has no client with three finished months.
- The mix of suppliers and the messy lines are guesses. The plan lists them.
- Shares are rounded to one decimal, so a row can add up to 99.9% or 100.1%.
