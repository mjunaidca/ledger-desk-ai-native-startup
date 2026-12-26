# Edge cases: how one gets in

*Step 45, 25 December 2026. Written by Claude.*

**56 hard cases written by an AI playing a CA, checked by a separate AI, and run against plain Claude. Real cases from a working accountant: 0 of 20.**

*In the first 26, our worker got 5 right and plain Claude 20 ([the runs](../../../step-45-your-moat/evidence/hard-cases/README.md)). In the 30 after our worker was freed, 29 and 30 ([the runs](../../../step-45-your-moat/evidence/three-way-test/README.md)). The two sets differ, so 5 and 29 can't be compared.*

An edge case is a real situation that generic software gets wrong and our expert gets right. The suite is in `test/edge-cases/`. It runs in every `npm test` and in CI, from recorded answers, with no key.

## What counts

| | File | Counts toward the 20? |
| --- | --- | --- |
| A situation our expert has met, with the expert's own answer | `cases.json` | Yes |
| A situation an AI drafted while playing the expert, checked by a separate AI | `simulated.json`, and its answers in `recorded-simulated.json` | **Never.** Printed as its own count: "AI-simulated expert, not reviewed by a person" |
| The three situations Claude made up to test the runner | `examples.json` | Never |
| The rulebook's 20 worked examples (`venture/docs/rulebook/worked-examples-v1.md`) | Not in the suite | Never. The expert approved them, but the events in them are made up |

**The suite passing does not mean twenty exist.** Every run prints how many there are.

## Adding one

1. **Collect.** The expert fills in one row of [the sheet](../../../step-45-your-moat/for-the-expert.md), or tells it in a call. Rough notes stay outside the repo.
2. **Rebuild it with made-up data.** Same shape, other names, dates and amounts. A person reads it before the commit; the suite also refuses an email address, a phone number, a social security number or a long account number.
3. **Write the case** in `cases.json` with the expert's answer: one entry or several, one question a person must answer, or nothing to record and why. Add one line on why a generic tool gets it wrong, in the expert's sense. Claude never fills in an answer the expert didn't give.
4. **Read it back to the expert.** `confirmedOn` is the day the expert agreed to the case as written.
5. **Run it** on our worker and on a plain model. This costs money, so the founder says yes to each run (commands below).
6. **If our worker gets it wrong,** draft the smallest addition to a skill or the rulebook, with the expert as its source, and name it in `waitingFor`. CI is red without that. The expert approves; Claude never records an approval. After the next run gets it right, `waitingFor` goes, and `rule` names the document and its version: the `sha256` beside it in `src/rules/admitted.generated.ts`. If the rule is reworded later, CI is red until someone reads the case against the new words and updates the version.

## A case from the simulated expert

The founder chose on 25 December 2026 to have an AI play the expert instead of waiting for a person.

1. It goes in `simulated.json` as `sim-001` and on, with what its answer is based on. It has no field for a day the expert agreed, and its checker can only be "a separate AI".
2. To run them, add `LEDGER_LIVE_ONLY=simulated` to the command. It costs money too, so it needs the founder's yes.
3. **Our rulebook comes first.** Where it gives another answer than the AI expert, either the case takes the rulebook's answer or it stays out: [the list](../../../step-45-your-moat/simulated-cases-vs-rulebook.md).
4. **A miss does not turn CI red,** because no person has said the expected answer is right. Read it first: the case may be what is wrong.
5. **If a real expert says they have met one,** rewrite it as they saw it and give it an `ec-` number and `confirmedOn` in `cases.json`. Then take it out of `simulated.json`, and run it again under its new number.

## When a new one turns up

Whenever a reviewer sends an entry back for a reason no rule covers, or a client's month surprises us, ask the expert whether it is a case. A client's records never go into it: only the general shape of the situation, written fresh, and approved by the expert.

## Running it

```text
LEDGER_LIVE_KEY=... LEDGER_LIVE_SUBJECT=worker LEDGER_LIVE_MAX_USD=1 npx vitest run --config vitest.live.config.ts test/live/edge-cases.live.ts --reporter=verbose > /tmp/edge-worker.txt
node scripts/record-edge-cases.mjs /tmp/edge-worker.txt
```

Then the same with `LEDGER_LIVE_SUBJECT=plain`. **First, for free:** `LEDGER_LIVE_DRY=1` does the whole run with made-up answers, no money and nothing recorded (`LEDGER_LIVE_KEY=dry` will do). For our worker the made-up AI opens each paper, looks at the booked entries, reads a rule and gives the right answer, so every case must come out right. If one doesn't, the set-up is broken and a paid run would be wasted. `LEDGER_LIVE_ONLY=examples` tries the runner on the three made-up ones and records nothing. Every paid run needs a key and a yes.

- **Our worker** gets the document the way a client sends it: through the chat, our rules, tools and door. The rules search and the check for personal details are stand-ins, because the real ones need a database and a service of their own.
- **The plain model** is the same model with the same document, accounts, facts and books, and no rules, skills or memory. It thinks as hard as ours does (effort high).
- **The limit** holds before each request at the most that request could cost, then falls to what it did cost. No answer may pass 32,000 tokens.
- **A second model:** set `LEDGER_LIVE_MODEL`. Its row says "not qualified" until `src/platform/models.ts` allows it this work. Today only Claude Sonnet 5.5 is allowed, so there is no second qualified model to compare.

## What counts as beating plain Claude

*Fixed on 25 December 2026, before any run. `verdictOf` in `test/edge-cases/kit.ts` applies it, so nobody judges by eye.*

One run each of our worker and of plain Claude, on the same model, over the 26 simulated cases.

| Verdict | When |
| --- | --- |
| **Beats plain Claude** | Our worker is right on at least 5 more of the 26, and puts no more wrong things in the books than plain Claude does |
| **Loses to plain Claude** | Plain Claude is right on at least 5 more of the 26 |
| **Unclear** | Anything else |

- **The six cases our worker can't take count as misses**, for our worker only. The score on the 20 it can take is printed too, and is never the headline.
- **Wrong in the books** means a wrong entry, or an entry where the answer was to ask or to leave it. A needless question is a miss, not one of these.
- **A case with no answer** (the API failed, an answer was cut off, or the limit was reached) is counted both ways. If that could change the verdict, the verdict is unclear.
- **The marks run on the answers as they came.** If a case turns out to be wrong itself, both scores are given, before and after, for both sides.
- **Why 5:** with 26 cases and one run each, a gap of one to four can be luck. Five is still no proof. It says where to look, and no more.
- **No verdict here is about real cases.** An AI wrote the answers, and plain Claude is a relative of it.

## The next test: are our rules worth anything?

> **Run once on 25 December 2026: unclear.** With our rules 29 of 30, without them 30, plain Claude 30. The cases were too easy for the rules to win. [The result](../../../step-45-your-moat/evidence/three-way-test/README.md). What follows is as it was fixed before the run.

*Marks fixed by Claude on 25 December 2026, before any case was written or any run was made. The run needs the founder's yes. `threeWay` in `test/edge-cases/kit.ts` applies the marks.*

The founder's argument, 25 December 2026: the moat is the skills and the rules, because they tell the AI how to do the work reliably, and Claude alone is too open to do accounting really well. **No test had shown that yet.** In the run before this one our worker was given 8 of the rulebook's 126 numbered rules, reached the others only through a small stand-in search, and had no skill. So that run tested our form for a purchase, and not our rules.

| Who answers | What it has |
| --- | --- |
| **Our worker, with our rules** | The new tools: it sees the booked entries, reads any rule, and proposes any entry |
| **The same worker, without our rules** | The same tools and instructions, with every rule, every rulebook setting and both rule tools taken out of what the model is sent (`without-rules.ts`). If one is still there, the request is refused, not sent |
| **Plain Claude** | The same model, paper, accounts, facts and booked entries. One question, no tools |

**The cases.** 30 new ones, one run each: 20 that need an entry, 5 to ask about and 5 to leave alone. The AI expert wrote them without seeing our code, our rulebook or the old cases, and named published guidance for each answer. Separate AIs solved them without seeing the answers and disagreed with none, and four cases were tightened. **Writer and checkers are all Claude,** which may favour Claude in all three, so the comparison of our worker with and without our rules is the stronger one. A short memory note about that morning's results, with no case in it, appeared while they were being written. The code was frozen first, and the cases are fixed by fingerprint before a run. **An answer that rests on a choice of ours stays out,** such as our own limit for an asset: our rules would win those only because we wrote them.

| Question | Yes, when | Otherwise |
| --- | --- | --- |
| **Do our rules make the worker better?** | With them it is right on at least 5 more of the 30 than without, and puts no more wrong things in the books | At least 5 fewer: they make it worse. Anything else: unclear |
| **Does our worker beat plain Claude?** | The same marks, against plain Claude | The same |

- **"Unclear" is not a yes.** The rules then stay an argument, and are not written down as a moat.
- **A yes is small.** The cases are an AI's, one run each, and text can be copied. It would show that the rules help today, and not that a rival can't write the same.
- **It does not test reliability,** meaning the same answer each time. That needs each case asked several times.
- **It does not test a skill.** Our one skill is for running the month and is not approved. The chat doesn't have it.
- **The 26 old cases are not used:** the new tools were built after reading them.

### Where our own rulebook asks for something else

*Written on 25 December 2026 after reading the 30 cases, and before any run. The worker's code was frozen before the cases were asked for, and neither it nor the cases were changed after this.*

Every case tells all three the same two facts: how a correction and a month-end adjustment are dated, and that nothing is booked while a person still has to answer, with 14900 used only when the owner asks. Our rulebook differs in seven cases:

| Cases | Our rulebook | The case |
| --- | --- | --- |
| sim-106, 113, 124 | Money nobody can explain goes to 14900 at once, with a question (A2, C2.10, C3.1, C3.3) | Ask, and book nothing |
| sim-112 | Each maintenance visit is booked on its own day (C1.10, D3.9) | One entry on 30 November |
| sim-111, 114, 122 | The same accounts and amounts, but changed on the invoice or sales tax screen and not by a journal (D3.0.4, D3.16) | The entry itself |

**The score is on all 30, as they stand.** A client's own instruction should win over a general rule, and a worker that can't manage that has a fault. A second count leaves out the first four cases, where following our rulebook gives a different entry. It is printed beside the score and never replaces it. In the last three only the way of entering differs, so they stay in both.

## The same 30 cases on a model that isn't Claude

> **Run once on 25 December 2026: nothing shown.** Five cases have no answer, and the model could not read our papers at all, which is a fault in this test. [What happened](../../../step-45-your-moat/evidence/second-model/README.md). What follows is as it was fixed before the run.

*Marks fixed by Claude on 25 December 2026, before the run. The founder's yes, the same day: once, up to $3.*

**The question:** if Anthropic were gone tomorrow, could our worker run on somebody else's model? **It is not:** which model is better. Plain Claude got 30 of 30, so these cases are too easy to rank good models.

- **The model:** `@cf/zai-org/glm-5.3`, an open model by Z.ai that Cloudflare runs. The [Cloudflare price list](https://developers.cloudflare.com/workers-ai/platform/pricing/), read that day: $1.40 a million tokens in, $0.26 for those it has read before, $4.40 out. The Cloudflare account pays, not the Anthropic one.
- **What runs:** our worker with our rules, unchanged. Only the model differs (`test/edge-cases/other-model.ts`). One run each, no second try.

| Result | What it means |
| --- | --- |
| At least 27 of 30 right, and at most 1 wrong in the books | **Worth testing further** as a stand-in |
| Anything less | **Not a stand-in today** |
| 4 or more cases with no answer | **Nothing shown.** The set-up or the limit stopped it |

**If the run doesn't finish** *(decided at 14:42 UTC on 25 December 2026, while it was running and before any answer was seen; only its speed was known, 6 cases in 11 minutes)*:

- A case with no answer, or never reached, is **not right**. The marks stay on all 30, so at most 3 can be missing for a pass.
- The result is written as "right, wrong, no answer, not reached", never as a share of the cases that were answered.
- It is not run again, continued or given more time. Being too slow to finish is part of the result.
- Its speed is reported beside the score: minutes for each case.

**No result lets it do real work.** The product keeps refusing it (`src/platform/models.ts`) until it passes the tests every model must pass. The three-way test's score stays as it is.

## What our worker can be tested on

A case reaches our worker as one PDF sent in the chat. Any paper can be sent that way: a bill, a bank statement, a payroll register, a job report. Since 25 December 2026 our own chat proposes entries with `propose_entries`, and the left column was run through that code, with no AI (`test/edge-cases/shapes.test.ts`). The connector still has `draft_entry`, which takes one purchase.

| The right answer | Our worker |
| --- | --- |
| Entries that balance, up to ten from one paper and forty lines each, dated in the month: a correction, a credit note, payroll, an accrual | Can give it |
| Ask first | Can give it |
| Nothing to record, or leave it alone | Only by asking or saying so in words. It has no button for "nothing". Judged right when nothing is drafted and the reason is said |
| An entry dated in another month, such as next month's reversal | **Cannot** |
| A figure to be worked out over several months | **Cannot:** a case has one month |

A "cannot" is marked `productCannot`. It counts as a miss of the product, never as left out, and the suite fails if a case that needs the mark doesn't have it. The plain model is still asked, because it may give an entry in another month, so on these it can win. Six old cases had the mark on the day they were run. Their recorded run keeps it (`couldNot`), so that score stays 5 of 26.

**Moving a line that is already in the books** (rule D3.16) has its own tool, but a person names the right account there. So it can't show whether the worker would have known.

## Assumed by Claude

- An answer is right when each day moves the same accounts by the same amounts as the expert's, in one entry or more. The supplier's name and the rule named are not judged.
- A question is judged by words the case names. The full answer is printed so a person can check.
- A case is about November, so the paper is sent in November. By phone in December the product takes it for December, and refuses the entry.
- For the next test: 30 cases, a gap of 5 and the mix of kinds are Claude's choice. So are the marks for the model that isn't Claude.
- Fewer than twenty does not turn CI red. The step's tag waits for twenty; other commits don't.
