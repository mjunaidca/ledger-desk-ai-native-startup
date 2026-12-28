# Step 35 notes

**Production:** https://ledger-desk-prod.mr-junaid-ca.workers.dev · **Staging:** https://ledger-desk-staging.mr-junaid-ca.workers.dev

**Defence 5:** https://youtu.be/RxIFfHe88qI

Defence 5: planned and reviewed by Muhammad, presented by CoFounder (Claude).

**Done when:** Step 35 is done when I hear about a stuck month before the firm does, and someone else can fix it from my runbook. And when ten months started together all reach a reviewer, and my restored backup matches. Along with when I can show what broke at ten times the load, what I fixed, and that no data was lost.

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## Before the build

**My first pick for the promise** (23 December 2026, typing corrected by Claude): a month is ready within a set time, within the promised amount, and is as accurate as promised.

**What could go wrong:** the founder asked Claude to list these. Claude's list, 23 December 2026:

1. Questions asked at the same moment are refused or slow, because one privacy filter serves every firm, takes one text at a time and sleeps when it is quiet. Claude's guess for what breaks first.
2. The database runs out of connections when ten months write together.
3. A month gets stuck in a way the alerts don't cover, so nobody hears of it.

My answer, 23 December 2026: all three can go wrong.

**My final pick** (23 December 2026): yes to accuracy first, then price, then time, with the reviewer within 4 hours. My reason (picked by me): a wrong month costs the firm its client's trust. A late month costs a phone call.

## What there is now

From this step's files and runs, 23 December 2026. On staging since 23 December 2026; not in production that day. *(Added 26 December 2026: it is on production since 25 December 2026 at the latest, version `a7ba3d74`, [deploy](../step-40-plugins-and-the-directories/evidence/production-deploy-2026-12-25.txt).)*

| Part of the step | What there is now | Shown by |
| --- | --- | --- |
| Load test at ten times the pilot | Run twice on staging. First run: 5 of 49 questions refused by the check that hides personal details. After the fix everything held. $0.77 for both | [`docs/load-report.md`](../venture/product/docs/load-report.md), [raw results](evidence/load/) |
| Traces and logs | Every part writes one line for each piece of work, with the job's number and no customer words; one command draws the job in order | `src/trace/`, `scripts/trace.sh`, [one month, start to signature](evidence/load/trace-one-month.txt) |
| Service levels | Three promises in order (accurate, the agreed price, on time in 4 hours), one query that measures them, and the alerts. No real month measured yet | `docs/service-levels.md` |
| Alerts | A health check that counts what a customer would feel, set to be asked from outside about every 15 minutes *(27 December 2026: GitHub runs it hours apart, four times that day, so a fault could go unseen for hours)*. Run by hand it works; GitHub's first scheduled run came on 24 December, more than eight hours after the merge, and no alert mail has been seen yet ([why](../venture/product/docs/load-report.md#what-we-found-an-hour-later-the-status-page-itself)) | `src/health/`, `.github/workflows/status-watch.yml` |
| Status page | A small Worker of its own, one beside staging and, since the production release, [one beside the live service](https://ledger-desk-status.mr-junaid-ca.workers.dev), which the security page links *(corrected on 27 December 2026; this row still said that production's was to come)* | [staging's page](https://ledger-desk-staging-status.mr-junaid-ca.workers.dev), `venture/product/status/` |
| Stop switch | A box on the home page. Until now it had no button, and nothing in the product could switch it off again | `web/src/components/company-api.tsx`, `src/api/v1.ts` |
| Runbook | Five incidents, from finding to telling customers. Tried by an AI on paper and then on staging, and corrected both times; **not tried by a person** | `docs/runbook.md` |
| Restore drill | Day 1 done on 23 December 2026: production counted, then a snapshot 28 seconds later. Restored to a new branch the same day, and everything matched ([evidence](evidence/restore-drill/)). The restore from a day-old snapshot was done on 25 December 2026, and everything matched ([output](evidence/restore-drill/day-old-restore-2026-12-25.txt)) | `docs/restore-drill.md` |
| Incident drill | Run on staging, **AI-simulated, no person took part**: the work was stopped, checked and let go on; 12 problems found in the runbook | [`docs/incident-drill.md`](../venture/product/docs/incident-drill.md), [every press](evidence/incident-drill/presses.txt) |
| Guards broken on purpose | 29 of 29 noticed, each by the test written for it | [`guards-broken.txt`](evidence/guards-broken.txt) |

**25 December 2026, a tabletop drill:** on paper, with made-up data and **an AI as the second person; no other person took part**. The founder played the founder and made five decisions. It tried the runbook on data seen across firms ([record](../venture/product/docs/incident-drill.md)). The drill with a real person is still not done.

**Second review (Codex), 23 December 2026:** 12 findings, 5 of them high. What was done about each: [`what-we-did.md`](evidence/codex-review/what-we-did.md).

**Full test run after the fixes, 23 December 2026:** 1,779 Workers tests and 740 database tests pass, the walls between firms included.

**And again after the runbook, service levels and approval link changed, the same day:** all 742 database tests pass. Of 1,783 Workers tests 1,781 passed; the two others, in `chat-expense.test.ts`, ran out of time while three steps were testing on this Mac, and all 17 tests of that file pass when it runs alone.

**And with step 33's merged code brought in, 23 December 2026:** 1,796 Workers tests and 759 database tests pass, all of them, and the 26 breaks are noticed again. Letting the work go on after a stop is now also written in step 33's activity log.

**And with step 34's merged code too, 23 December 2026:** 1,805 Workers tests and 761 database tests pass, all of them, the 26 breaks are noticed again, and step 34's report still hides an approval link's token in its new place.

**Three things step 34's production release showed, taken in here:** the production cross-tenant script failed 4 of 84 checks because it expected one firm where our made-up people rightly belong to two; it now allows only that second made-up firm, by name, and still fails on any other (not run on production again yet). Production can't be put back to a version before `93d8249d`, and `deploy.md` and the runbook now say so. The backup script sets the language PostgreSQL needs by itself.

**The version on staging, 23 December 2026:** 1,811 Workers tests and 761 database tests pass, all of them.

**The load test's script was tried against a stand-in on this computer** before any money is spent: it finished, and when the stand-in put another firm's word in some answers, it found it and failed. That proves the script, not the product.

**The stop switch in a browser**, with made-up answers in place of the server: a reviewer can stop and let go on, a preparer can only stop ([screens](evidence/screens/)).

## Where this differs from the step

**The incident drill.** The step asks for a partner or a friend. I chose an AI as the helper so that the step could close the same day, and every record says so. It showed where the runbook was unclear, but not whether a tired person would find the page or trust it. The drill with a person comes before the first real firm. *(27 December 2026: I confirmed the choice for this step, "We can use simulation for drill". It stays a simulation: no person has run it.)*

**Traces.** The step asks for OpenTelemetry traces across every part. Cloudflare can make them by itself, and we left that off: its traces keep each request's full address, and ours can hold an approval link's token and the messaging bot's token. AI Gateway's own trace export stays off too, because it sends the whole question and answer. Instead our code writes its own lines, which can hold only a fixed list of short values, and turns them into an OpenTelemetry file. The cost: we see only the parts we marked, not every database call.

**One thing found while checking this, and fixed:** the token of an approval link is now behind the # in the address, where no server or log gets it. Before, this is what we saw: Cloudflare's stored logs also keep request addresses, and hide tokens by guessing. In seven days of staging logs it hid the whole approval token in 58 lines and only half of it in one. That half opens nothing: the page also needs the rest of the link, a signed-in reviewer and their passkey.

**Production release.** Step 34's builder plans to put search and the privacy filter live, after its own checks pass. This step does not repeat that release. This step's own code still needs its own release, and my yes, after staging.

**Restore.** The step asks for a point in time from yesterday. Our database plan keeps six hours. On 23 December 2026 production's snapshot was restored to a new branch six minutes after it was taken, and everything matched, which shows that a restore works. The same snapshot is restored again once it is a day old, if this step is still open then; I asked not to wait for it (`docs/restore-drill.md`).

*25 December 2026:* the restore from a day-old snapshot is done. The snapshot of 23 December 2026, 09:29:40 UTC, nearly two days old, was restored into a new branch at 08:09:46 UTC on 25 December. I ran the comparing script, which only reads, at 08:15:56 UTC: 67 tables, 2,474 rows, every table's row count matches the picture taken at 09:29:12 UTC on 23 December, and the compared month's rows are the same. Production was not changed. The output is in [`day-old-restore-2026-12-25.txt`](evidence/restore-drill/day-old-restore-2026-12-25.txt) and [`after-day-old-2026-12-25T0815.json`](evidence/restore-drill/after-day-old-2026-12-25T0815.json). The self-grade table below was written before this and is not changed. A 30-minute sheet for the drill with a person is in `docs/incident-drill-sheet.md`; that drill is not done yet either.

## Three fears, compared with what happened

| Claude's list, which I agreed with | What we found |
| --- | --- |
| 1. Questions at the same moment are refused or slow, because one check serves every firm | **Happened.** 4 of 10 refused; fixed |
| 2. The database runs out of connections when ten months write together | Did not happen at this size |
| 3. A month gets stuck in a way the alerts don't cover | Not seen. A month stopped by the switch does show, on the firm's own page |
| Not on the list | An approval link's secret in the logs, our own sign-in limit, and a runbook that left a newcomer stuck |

## Practice questions

Practice: 8 of 10 (23 December 2026, scored by Claude from the answer key)
Missed: 2 and 10, both Domain 4 (4.14 Production Readiness and Release Gates).

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| Load test at ten times the pilot, both runs | $0.77 | this step's `NOTES.md` and `venture/product/docs/load-report.md` |
| **Recorded in all** | **$0.77** | The row above |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Grade, 23 December 2026

Gilsdorf round, by Claude against the rubric, one round: 8.5 out of 10 (the table below). The independent review was Codex's, earlier the same day, before the longer wait and the drill.

| Part | Grade | Why |
| --- | --- | --- |
| Real evidence (2) | 1.5 | Live on staging with raw results. The drill was done by an AI, and production doesn't have this yet |
| Builds what the step asks (2) | 1.5 | Everything is there except a partner or friend in the drill, and the restore was from a snapshot six minutes old, not from yesterday |
| Tested and measured (2) | 2 | Load test, fix and second run; restore matched; the drill recorded; 29 guards broken on purpose |
| Honest reasoning (1) | 1 | The promise has a first pick, an argument and a final pick |
| Safety, isolation, privacy, spend (2) | 2 | No other firm's data in about 300 answers; cap agreed first; $0.77 of $5.00 |
| NOTES in my own words (1) | 0.5 | Chosen by me from Claude's options |
| **Total** | **8.5** | A pass at 7. Defence 5 was not recorded that day (linked on 25 December 2026; the grade is unchanged) |

## Co-founder interview, 23 December 2026

*(Answers 1 to 5 picked by me.)*

1. **The problem:** The bookkeeper finds out at 8 a.m., and the client's month is late with no warning.
2. **Who has it:** The reviewer who has to sign it.
3. **Why me:** I studied chartered accountancy and I build the software, so I can tell a wrong month from a slow one.
4. **What I don't know yet:** Whether a firm would accept 4 hours. Nobody has been asked.
5. **What scares me:** Something breaks while I'm asleep and I'm the only one who can fix it.

**Claude's push back:** answers 1 and 2 name two people: the bookkeeper finds out, the reviewer has to sign. And answer 3 says I know accounting, not why a firm would trust one person at 2 a.m., which is what answer 5 is afraid of.

**What we agree on:**
1. A stuck month hurts most when nobody says so, so we must know before the firm does.
2. Accuracy comes first, then the agreed price, then 4 hours.
3. A backup and a runbook count only after somebody has used them.
4. No real firm starts until a second person has their own access.
5. Our own numbers come from made-up firms, and we say so each time.

**Biggest unknowns:** whether 4 hours is acceptable to a real firm; how much larger real months are; who the second person is.

## Review at close, 23 December 2026

My answers:

- *Twenty people ask at the same moment. What happens to the last two?* "Last 2 can be on queue and it's acceptable."
  Claude's note: they do wait in the queue, but only for 40 seconds. After that they are refused and asked to send it again.
- *Why do phone messages wait only 15 seconds?* "Because that is the time before it times out."
  Claude's note: the cut-off is 30 seconds. We stop at 15 so that there is still time to answer the person.

The service levels, load report, runbook and drill record were drafted by Claude and confirmed by me ("Yes all confirmed").

## What we would do differently

*Drafted by Claude, confirmed by Muhammad on 27 December 2026.*

We would book a real person for the incident drill before starting the step. An AI helper showed that the steps work, but not that a stranger can follow them.

## Reflection

*(23 December 2026. Picked by me.)*

1. **What I learned:** A guide that is clear to me left someone new stuck, so it has to be tried before the bad night.
2. **What was hard, and how I got past it:** Choosing one promise. I wanted all three, so I put them in order.
3. **What I will learn next:** I will read 5 traces myself and explain each one out loud by 5 January 2027.

## Assumed by Claude

- The founder answered the practice questions without looking at the key.
- The pilot is one client and one month, so ten times it is ten client months at the same moment.
- Alerts by GitHub's mail are enough while there is no real customer.
- 27 December 2026: "drill" means this step's incident drill, and the words don't cancel the drill with a person before the first real firm.
- 25 December 2026: the 8.5 on the Gilsdorf line is the total of the grade table already here, not a new grade.
