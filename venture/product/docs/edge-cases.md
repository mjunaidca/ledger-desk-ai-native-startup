# Edge cases: how one gets in

*Step 45, 25 December 2026. Written by Claude. **0 of 20 real cases so far.** 26 cases from an AI playing the expert are in, counted apart. Plain Claude got 20 of them right. Our worker's first run doesn't count, because the test set-up was broken: [what happened](../../../step-45-your-moat/evidence/hard-cases/README.md).*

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

Then the same with `LEDGER_LIVE_SUBJECT=plain`. **First, for free:** `LEDGER_LIVE_DRY=1` does the whole run with made-up answers, no money and nothing recorded (`LEDGER_LIVE_KEY=dry` will do). For our worker the made-up AI opens each paper, searches the rules and gives the right answer, so every case must come out right. If one doesn't, the set-up is broken and a paid run would be wasted. `LEDGER_LIVE_ONLY=examples` tries the runner on the three made-up ones and records nothing. Every paid run needs a key and a yes.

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

## What our worker can be tested on

A case reaches our worker as one PDF sent in the chat. Any paper can be sent that way: a bill, a bank statement, a payroll register, a job report. What limits it is the answer. The left column was run through the real drafting code, with no AI (`test/edge-cases/shapes.test.ts`).

| The right answer | Our worker |
| --- | --- |
| One entry with one credit line, up to twenty debit lines, dated in the month | Can give it |
| A supplier's credit note or a refund, in one entry with one credit line | The code takes it, with the cost as the account that "paid". **Nothing tells the AI so, and it is told to ask about anything that is not a purchase.** Expect misses. On 25 December 2026 it asked in all ten cases that needed an entry ([result](../../../step-45-your-moat/evidence/hard-cases/README.md)) |
| Ask first | Can give it |
| Nothing to record, or leave it alone | Only by asking or saying so in words. It has no button for "nothing". Judged right when nothing is drafted and the reason is said |
| Two or more entries, such as an accrual and its reversal | **Cannot:** one document makes one entry |
| One entry with two or more credit lines, such as payroll or a bill with retainage | **Cannot:** one account pays |
| An entry dated in another month | **Cannot** |
| A figure to be worked out over several months | **Cannot:** a case has one month |

A "cannot" is marked `productCannot`. It counts as a miss of the product, never as left out, and the suite fails if a case that needs the mark doesn't have it. The plain model is still asked, because it may give several entries, so on these it can win. That is an honest result.

**Moving a line that is already in the books** (rule D3.16) has its own tool, but a person names the right account there. So it can't show whether the worker would have known.

## Assumed by Claude

- An answer is right when each day moves the same accounts by the same amounts as the expert's, in one entry or more. The supplier's name and the rule named are not judged.
- A question is judged by words the case names. The full answer is printed so a person can check.
- A case is about November, so the paper is sent in November. By phone in December the product takes it for December, and refuses the entry.
- Fewer than twenty does not turn CI red. The step's tag waits for twenty; other commits don't.
