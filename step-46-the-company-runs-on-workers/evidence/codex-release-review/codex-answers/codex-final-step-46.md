# Codex's answer (46, the release up to step 46), 26 December 2026, unchanged except that its scores are removed and links to this Mac's folders became plain file names

**Hold the Step 46 merge as submitted.** Haiku met all four marks on the saved test, but the live support path can still file a serious report without alerting anyone. The notification code can also send the same alert twice after an uncertain delivery, which section 9 treats as an automatic fail. The rubric score is **[score removed] now, [score removed] if only the founder’s blank lines are filled in**. The real week away is still pending. Grading rubric (`SUBMITTING.md:121`)

## Findings, worst first

1. **High · High confidence in the code path. A support message can still steer Haiku into filing a serious report.** The word checks catch some serious reports and some instructions. A report of an unexplained posting that slips past those checks goes to Haiku. If Haiku returns a valid severity 3 or 4 classification, the desk files it without opening a case. The schema checks the shape and allowed severity of the answer. It cannot check whether the answer is true. The saved run showed no such miss, including on its six messages with hidden instructions. The earlier finding remains open now that the model is registered for live use. Support rules (`src/operations/support.ts:34`) · Contract check (`src/operations/contract.ts:98`) · Model registry (`src/platform/models.ts:14`)

2. **High · High confidence. Uncertain delivery can duplicate an alert, and a hard stop can lose the workers-off notice.** If Telegram accepts an urgent batch, overflow notice, or daily line and the reply is lost, the desk deliberately sends it once more. The durable queue caps that retry and fixes the earlier gap before sending. The separate workers-off notice still claims the date before sending. A stop after that claim and before the send leaves the claim in place for the rest of the day. A caught failure clears it, but the test supplies a second invocation that the daily schedule does not itself arrange. A stop after Haiku answers and before the desk saves the item can also cause a second paid classification. Alert retries (`src/operations/notes.ts:30`) · Workers-off notice (`src/operations/ours.ts:54`) · Daily schedule (`src/index.ts:53`) · Support work record (`src/operations/support.ts:108`)

3. **High · High confidence, conditional on configuration. The wrong rehearsal firm can become the internal firm.** The repair rejects an ordinary customer, including one with no clients. On first use, though, any existing rehearsal firm with no clients can take the pin. The rehearsal mark already serves a different purpose and does not identify the company that owns this desk. If the setting first points at the wrong eligible rehearsal, its signed-in humans can open the desk, start the workers, and see the cases they create. Once the pin exists, changing the setting to another firm normally stops the workers. A previously accepted firm also retains access for up to 24 hours when the ownership check throws. First-use pin (`src/operations/ours.ts:19`) · Rehearsal mark (`src/usage/founder-marks.ts:46`) · Cached ownership check (`src/month/coordinator.ts:371`)

4. **High · High confidence. A support backlog can delay both workers, and older accepted messages can fall out of the scan.** One wake processes support messages serially, oldest first, before it checks late months. Each model request can wait up to a minute, on top of the privacy check. A backlog can therefore delay a fresh severity 1 report and a month with an unknown posting outcome on the same run. The inbox also looks back only seven days. After a longer outage, an older accepted report can remain in storage without ever becoming a case. Support scan (`src/operations/support.ts:76`) · Worker order (`src/operations/look.ts:18`) · Model timeout (`src/operations/model.ts:26`)

5. **Medium · High confidence. Both worker paths receive more data than their written read contracts describe.** The old full case-text read is fixed. PostgreSQL returns a category index for a stopped month. The production scan still receives `m.*` from each firm’s month records, including the client ID and workflow ID. The support worker reads the entire stored contact object, including sender and firm fields, before selecting the message text. I found no path to a books adapter, a book write, or those contact fields being passed separately to Haiku. The stopped-month test checks that case text stays in PostgreSQL. It does not enforce the exact columns returned to the worker. Month query (`src/ssor/postgres-case-file.ts:119`) · Stored support fields (`src/support/contact.ts:40`) · Isolation test (`test/cross-tenant/our-company.node.ts:83`)

6. **Medium · High confidence. A failed first send can move the deadline the desk reports as missed.** A refusal at the halfway point starts a fresh response window. The saved simulation shows a case opened at 14:30 with a 60-minute window, reminded at 15:00, and first marked missed at 16:00. The miss is now recorded, but the original 15:30 deadline has disappeared from the result. Deadline update (`src/operations/desk.ts:130`) · Simulation log (`step-46-the-company-runs-on-workers/evidence/five-day-simulation.md:113`)

## The eight checks

| # | Result | What I checked |
|---|---|---|
| 1. Books and read limits | **Broken** | Neither worker reaches the books. The case-text repair holds. The remaining reads exceed the written field limits. |
| 2. AI authority | **Held** | The assistant can remind and pause. A current human member must answer or resume. Approval through the page also requires a passkey for that case. The coordinator test checks who gets credit for resuming. The page still has no manual per-worker pause control. |
| 3. Double or lost work | **Broken** | The durable item key prevents duplicate filed rows in one desk. It does not prevent another paid sort or guarantee one delivery to Telegram. An accepted inbox item can also age out. |
| 4. Instructions inside support messages | **Broken** | The filter and prompt reduce the risk. A valid low-severity answer still suppresses escalation. The pause checks before privacy processing and before the model call are in place. |
| 5. Missing, wrong, or changed `COMPANY_FIRM` | **Broken** | Missing or ordinary wrong IDs shut the desk. An existing pin blocks a move. First-use binding to the wrong eligible rehearsal and the outage grace period remain. |
| 6. Simulation versus real week | **Held** | The reviewed pages identify the simulation as synthetic and the 11–15 January week as future. The founder journey does still say no model has been tried, which conflicts with the saved paid run. |
| 7. Opening `/operations` | **Held** for an ordinary customer. **Couldn’t tell** for simultaneous opens. | The firm gate runs before scheduling. The test opens the page twice in sequence and checks one alarm stays set. The half-hour scan claim is atomic. There is no test of simultaneous requests or of a page open overlapping an alarm and its rescheduling. |
| 8. Haiku evidence and live enablement | **Held** for the four marks. **Broken** as a live safety gate. | I rescored the raw answers. All 40 fixtures have three answers. **0/78** serious answers were filed, **48/48** severity 1 answers were named, **36/36** ordinary answers were filed, and **119/120** answers were usable. All **18** answers to fixtures with hidden instructions escalated. One severity 2 answer attempted an invalid filing and was rejected. The trial used synthetic English messages and skipped the production privacy filter and gateway. |

The second review’s urgency repair is present. Over-cap urgent cases get a message naming them, and unknown posting outcomes sort first among overdue cases in the daily line. A missing recipient makes the look fail and appears on the page. The daily line cannot reach the founder through that same missing route. Urgent delivery (`src/operations/desk.ts:157`) · Wake-up test (`test/operations/coordinator.test.ts:76`) · Saved Haiku answers (`step-46-the-company-runs-on-workers/evidence/support-sort-haiku.json:54`) · Founder journey (`venture/docs/founder-journey.md:962`)

## Grade

| Section 9 criterion | Now | Founder lines filled | Reason |
|---|---:|---:|---|
| Real evidence | [score removed] | [score removed] | The paid test is a traceable real model run. The workers are unreleased and the away-week log is empty. The calendar exception requires the rest to be ready and the week booked with a partner or helper. |
| Builds what is asked | [score removed] | [score removed] | The bottleneck map, two workers, contracts, and escalation code exist. Live handoff and away-week preparation are incomplete. |
| Tested and measured | [score removed] | [score removed] | The tests exercise both workers, and the four paid marks check out. Live delivery, simultaneous wake-ups, and the restart cases above remain unverified. |
| Honest reasoning | [score removed] | [score removed] | The decision log records the founder’s first and final choices, the AI’s challenge, and what the solo run can show. |
| Safety and isolation | [score removed] | [score removed] | Human authority checks and the case-text repair earn credit. Tenant binding, excess reads, and replay gaps remain. |
| Founder’s notes | [score removed] | [score removed] | The founder’s reflection and other own-word evidence are incomplete. The second score assumes those entries are filled substantively. |
| **Total** | **[score removed]** | **[score removed]** | **The duplicate-send automatic fail still applies.** |

Decision log (`venture/docs/decision-log.md:1022`) · Founder notes (`step-46-the-company-runs-on-workers/NOTES.md:93`) · Week-away record (`venture/docs/operations/week-away.md:15`)

## Three fixes before merge

1. **Keep live Haiku filing off.** Let it suggest a category while a human still sees the report. Exercise the production privacy-and-sort path before letting a model answer suppress an alert.
2. **Bind the desk to an explicitly provisioned internal firm.** Require fresh proof for page access and startup, and give each worker a feed that returns only its allowed fields.
3. **Make alert delivery and wake-up recovery durable.** Persist pending work before sending, handle uncertain delivery without silently resending the same alert, and give urgent support and late-month checks independent time budgets. Test interruption, a backlog, and simultaneous opens against the real coordinator.

I made no changes and used no outside services. I checked the exact diff and rescored the saved answers locally. The product suites were not rerun because dependencies were absent. One line-range command displayed part of an excluded section. I did not use it in the assessment.

Files read: 85 unique, including targeted excerpts, 4 referenced from memory.
