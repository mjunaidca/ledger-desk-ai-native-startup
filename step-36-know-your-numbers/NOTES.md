# Step 36 notes

**Done when:** I can say what one client's month costs us and the firm, and every figure says whether it was measured or guessed.

*(Options drafted by Claude, picked by me on 23 December 2026. I first picked a second one too: "the report runs on our own usage, is checked against the bills, and shows no made-up figure as a real customer." I then dropped it: "skip b".)* **The step's checklist still asks for that check,** so I then asked Claude to read the bills. Production's rows came to $0.2305 and its key was billed $0.23 ([totals](evidence/december-rehearsal.md)).

**No real firm has used Ledger Desk.** The "Waiting on time" rule in SUBMITTING.md section 9 covers a month that is running, with usage being collected. Ours is not, so this step does not claim it.

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## My guess, before any figure

*(My words.)* What costs most to finish one firm's month: "a and b, it's the compute and AI inference cost." After Claude's argument: "include reviewer as well."

## Things that could go wrong

*(Mine, written before the build. The right column is filled in after the second review.)*

| My fear | What the review found |
| --- | --- |
| Wrong entries | Codex: a signed month with a wrong entry still counts as a signed month. The report sees it only as the firm's checking time, which nobody records yet. **Still open** |
| We miss the tricky things | Codex: yes, in the report itself. Time spent on a month still open was left out, and an old model in a rehearsal could stop the whole report. Both fixed, each with a test |
| It goes sideways from real work, such as an accountant who wants cash-basis entries or custom templates | Codex: the report has no place for either, so it can't show that such a firm costs more. **Still open** |

## What there is now

From this step's files, 23 December 2026.

| Part of the step | What there is now | Shown by |
| --- | --- | --- |
| The statement | Contribution I and II per client file, firm and worker, from usage rows. A cost nobody measured shows as "not measured" | `venture/product/reports/contribution.ts` |
| The firm's checking time | On its own line, outside our margin | My final pick, in the decision log |
| Against the bills | The code compares each provider's bill with our rows and asks for a reason above five percent. December so far: production's model calls agree with the bill within 0.2 percent | `reconcile` in the same file |
| Sensitivity, price floor, CAC, LTV, payback | Built and tested | `venture/product/reports/sensitivity.ts` |
| A made-up month | Two invented firms, labelled on every heading | [`simulated-statement.md`](evidence/simulated-statement.md) |
| Unit economics | Estimates and rehearsal figures, kept apart. No CAC, LTV or payback, because there is no customer | `venture/docs/unit-economics.md` |
| Tenant isolation | The report reads across firms as the read-only reporting role, and each run is written down before it reads. No firm or client ID is printed | `venture/product/src/usage/report-runs.sql` |
| Guards broken on purpose | 30 of 30 noticed | [`guards-broken.txt`](evidence/guards-broken.txt) |
| Tests | 23 December 2026, on this step's final code: with step 35 merged in: main suite 1,855 of 1,855, database suite 767 of 767. The first runs had failures: a missing entry for the new table in two lists, two files without their packages, and timeouts while the computer was busy | `npx vitest run`, and the same with `--config vitest.native.config.ts` |

## Second review (Codex), 23 December 2026

Nine findings, four of them high: [`codex-review.md`](evidence/codex-review.md).

| # | Finding | What was done |
| --- | --- | --- |
| 1 | A signed month could be shown as billed | Fixed: only invoices count as billed |
| 2 | Pilots could pay for the rehearsals' costs, and a file with no job this month paid nothing | Fixed. All shared costs still show on the `close` worker, because no row says which worker used them; the report says so |
| 3 | The bill check ignored costs entered by hand | Fixed for Cloudflare and Neon. A typed reason is still only words |
| 4 | An ID typed into a reason was printed; the owner can read rows without the script | IDs are now taken out. The second is written down as a limit |
| 5 | An empty month read as zero, and checking an open month was left out | Fixed |
| 6 | The rehearsal mark is read when the report runs | Written down as a limit: a rehearsal firm that becomes real needs a new firm |
| 7 | An old model in a rehearsal could stop the report | Fixed |
| 8 | No real month, bill check, CAC, LTV or payback | The bill check is now done, on rehearsal rows. The rest is still open: there is no customer |
| 9 | Two price floors did not follow from the rounded figures beside them | Fixed |

## Practice questions

Practice: 4 of 10 (Domain 7), 23 December 2026.

Missed: 1 (I chose D; the key is B), 2 (A; D), 5 (D; C), 6 (C; B), 9 (C; D) and 10 (D; A). All are Domain 7, Unit Economics, Pricing and Growth (7.2).

**Not done yet:** a real firm's month, our support time, and the minutes a firm spends checking.

*(27 December 2026, added by Claude.)* Two of the newer talks gave a checking time: 15 to 20 minutes and 10 to 15 minutes, by the people's own estimate, against the 30 we guessed. [What that does to the sums](../venture/docs/unit-economics.md#what-three-firms-people-told-us-since-added-by-claude-27-december-2026): checking alone can't be what a firm pays $25 for, and the choice of the first cost to work on is worth asking again. Still nobody has timed a check, so the line above stays open.

## Where this differs from the step

- **Contribution II** takes off the monthly plans and learning, as this step's README says. The book's takes off learning only.
- **Review minutes** are recorded as time passed, nights included, so they are not multiplied by a wage. The firm's checking cost shows as "not measured" until minutes worked are recorded.
- **The last pilot month** does not exist, because no firm has used the product. December's rehearsal firms were used for the bill check, and every page says so.

## What I would do differently

Start recording minutes worked, ours and the firm's, before building the report. They may be the biggest costs, and the report can't show them.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| The bills for 1 to 23 December, the whole account and not this step | Anthropic $13.87, Cloudflare $5.00, Neon $0.00 | `venture/docs/unit-economics.md`, read on the providers' pages on 23 December 2026 |
| Other calls to AI models and paid services | Not recorded | Nothing in this step's files gives a figure |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Closing interview, 23 December 2026

Claude asked as an investor. The answers are my picks. They are the same letters as the example in Claude's message; Claude asked me to check that they are what I think, and I then confirmed all the drafts.

1. *What does $25 or $37 save a firm?* "Time: the accountant checks a prepared month instead of building it."
   Claude's pushback: no firm has timed it yet.
2. *Who pays $37, and why not go offshore?* "I don't know yet. Offshore may be cheaper, and no firm has said it would pay."
3. *Why you, on checking time?* "I can sit with one firm, time its checking, and fix what slows it down."
4. *Least sure number, and if it is 30 percent worse?* "What they earn us each month: I'd cut support time before raising the price."
   Claude's pushback: on the estimate a 100-transaction file earns $17.65. 30 percent less is $12.36, a loss of $5.30, and our support is only $2.03 of the cost. Cutting it to nothing would not be enough. As an example only, $100 spent to win a one-file firm would take 5.7 months to earn back, then 8.1.
5. *What worries you most?* "The costs that may matter most are people's time, and we measure none of it."

**What we agree on**

1. AI is cents for a small client month, and our count agrees with the bill.
2. People's time may cost far more, and nothing measures it.
3. 70 percent is the floor, with $25 up to 200 transactions and $37 above.
4. The first cost to work on is the firm's checking time.
5. No firm has paid, so CAC, LTV and payback stay empty.

**The three biggest unknowns:** whether a firm would pay $37 when offshore may be cheaper; how many minutes a firm spends checking a month; what a large, messy real month costs in AI.

## Self-grade against the rubric (by Claude, before the close)

One Gilsdorf round by Claude: **8 out of 10**. One review by Codex, which gives no grade. Codex has not seen the fixes; each fix has a test that fails without it.

| Rubric line | Points | Evidence, and what is missing |
| --- | --- | --- |
| Real evidence, 2 | 1 | Real bills and production's own rows, but for rehearsal firms. No real firm's month |
| Builds what the step asks, 2 | 1.5 | Every part is there. The split by worker can't be trusted for December, and no contribution can be shown |
| Tested and measured, 2 | 2 | 1,855 and 767 tests, 30 of 30 breaks noticed, bill and rows 0.2 percent apart, CAC, LTV and payback show how they are worked out |
| Honest reasoning, 1 | 1 | My first picks, Claude's arguments and my changes are in the decision log, with "no reason given" where I gave none |
| Safety, isolation, privacy, spend, 2 | 2 | Read-only role, each run written down first, no firm or client IDs printed, production backed up before the change |
| NOTES in my own words, 1 | 0.5 | My guess and my fears are my words; the rest are picks from Claude's options |
| **Total** | **8** | A pass at 7 |

## How much of December has no worker's name

*(Written on 27 December 2026, so that the plain account comes before the two older paragraphs below.)*

- **46 of December's 58 calls on production carry no worker's name.** They are $0.153406 of $0.265009, or 57.9 percent of the cost ([rows](evidence/december-by-worker.md)). On 23 December it was the same 46, of 54.
- **Why:** 14 are month closes of 19 and 20 December, before the name was kept. The other 32 are searches of 23 December, whose cost our code saved without a name until 27 December.
- **What is repaired:** since the release of 27 December, 17:07 UTC, a search's cost is saved under the name `search`. Automatic tests show it; these files hold no reading of production's rows since then.
- **The weekly learning had the same fault,** found on 28 December (Pakistan time). It had made no call on production, so no row shows it. Since the release of 28 December 2026, 00:35 UTC, its calls are saved as `learning`, and code that leaves the name out no longer compiles. Tests show it; no learning run was paid for to see it live.
- **Still missing:** turning a voice note into text makes no usage row at all, so its cost is in no report. Customers can't send one on production today, because the chat channels are off there.
- **What can't be repaired:** the 46 rows. Naming them afterwards would be a guess, so the split by worker is not complete for December.

## Added on 26 December 2026

**Why December can't be split by worker, and from when a month can.** 46 of December's 54 calls carry no worker's name, because the name was not kept before step 29. Step 29's code has been on production since 22 December, with [step 30's release](../step-30-tenant-walls-and-deletion/NOTES.md). The rows before that can't be repaired: guessing a name afterwards would make evidence up. **January 2027 is the first whole month that can be split.** The report protects itself: it puts calls without a name on their own line and counts them, so a gap in a later month would show. No total changes, and neither does the grade.

**Corrected on 27 December 2026, by Claude, from production's own rows** ([December by worker](evidence/december-by-worker.md)). The paragraph above is wrong in two places. Only 14 of the 46 calls are older than the name. The other 32 are the search's calls of 23 December, and our code still saves those without a name. So January 2027 will not split fully either, until that is repaired *(repaired in the code later the same day: a search's cost is saved under the worker name `search` from the release of 17:07 UTC on, and rows saved before it stay without a name)*; what is missing would be small, a little over 1 percent of December's cost. By name, `close` cost $0.111315 of $0.265009. $0.153406 has no name and is given to no worker. All of it is our own use, on made-up clients.

## Assumed by Claude

- (28 December 2026, Pakistan time) The gaps in the learning's calls and in voice notes are read from the code.
- January 2027 has not run yet. That each call will carry a name rests on the code and its tests, not on production's rows, which Claude did not read today. *(27 December 2026: the rows were read, and this was wrong for search.)*
- "Accepting your recs" was read as a yes to option b and to the separate working copy, the two things Claude had just recommended.
- "Now you run these" was read as a yes to both commands, the production table and the report.
- I answered the practice questions without looking at the key.

## Reflection

*(23 December 2026. Picked by me.)*

1. **What I learned:** I guessed AI and hosting cost the most, but people's time may cost far more.
2. **What was hard, and how I got past it:** My 70 percent floor didn't fit my $25 price. I got past it by pricing by file size.
3. **What I will learn next:** By 15 January 2027, I will ask 3 firms how many minutes they spend checking one client's month.
