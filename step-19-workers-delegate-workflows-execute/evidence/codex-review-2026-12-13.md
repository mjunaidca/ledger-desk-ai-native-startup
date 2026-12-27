<!-- Independent review by Codex (the other company's tool), 13 December 2026, read-only, before the fixes of Stage 12. Its words are unchanged; its scores are removed and local folder paths are shortened. -->

**Step 19 earns [score removed].** The saved run shows a full local Workflow with 15 completed steps, Neon dev records and simulated books. The most serious fault is in recovery after an interrupted post. The Workflow can record a failure while the original write is still in flight. I reviewed the working tree and saved evidence without running tests, opening a network connection or changing files. [Workflow history](step-19-workers-delegate-workflows-execute/workflow.png) · [Neon run record](step-19-workers-delegate-workflows-execute/evidence/month-on-neon-dev.txt:1)

## 1. Submission checklist

Source for the checklist wording and line numbers. [Step 19 README](step-19-workers-delegate-workflows-execute/README.md:251)

| README line | Status | Evidence |
|---|---|---|
| 255 · Fork synced with the academy | Not met | Local Git shows `HEAD` is missing two commits in the locally recorded `upstream/main`. The current remote state was outside this review. |
| 256 · Work and notes committed | Not met | Local Git shows the Step 19 product changes and notes in the working tree. `NOTES.md:17` records the founder’s instruction to hold the commit. |
| 257 · No secrets, personal details or customer data committed | Partly | The run evidence identifies a made-up firm and client. `test/live/month-run/worker.ts:24` generates the run secrets at setup. The final commit and its contents are pending. |
| 258 · Main process runs as a Workflow with a stable company-period ID | Met | `src/month/monthly-close.ts:25–36` validates the stable ID. `src/month/ids.ts:24–28` includes firm, client and month. The saved history shows the completed run. The normal start path is the queue consumer in `src/month/events.ts:114–145`. |
| 259 · Append-only case file, server-assigned origin, two times, superseding corrections and decisions before actions | Partly | `src/ssor/schema.sql:55–84, 153–181` protects existing rows, records both times and constrains corrections. `src/month/work.ts:275` records the posting decision before execution. The insert interface still trusts the supplied source when assigning origin. |
| 260 · Fresh worker resumes from the case file and treats email text as reported data | Partly | `test/month/case-file.test.ts:55–86` checks how instruction-like document text is classified and presented. The recovery test at `:211–223` builds a brief and inspects it. It never starts a fresh worker or carries out the next action. |
| 261 · Restart between starting and recording starts only one Workflow | Met | `test/month/start.test.ts:67` exercises the requested crash window. `test/month/workflow-edges.test.ts:73` covers the Workflow recording its own start. |
| 262 · Signed web events accepted once, with tests | Partly | `test/month/web-event.test.ts:35, 142–168` covers duplicates, signatures and scope. `src/month/events.ts:74–86, 114–120` leaves a gap between recording receipt and completing the start. |
| 263 · Coordinator has a budget, locks and a tested stop switch | Partly | `src/month/coordinator.ts:55–62, 147–175` stores the controls, and `test/month/workflow.test.ts:177` exercises the stop switch. The monthly worker uses recorded answers, and the normal preparation path makes no charge. `NOTES.md:165` acknowledges this. |
| 264 · Tenant isolation in IDs, locks and events, with a cross-company test | Met | `src/month/ids.ts:24`, `src/month/coordinator.ts:58, 219–238` and `test/month/web-event.test.ts:142–168` cover the identifier, firm-scoped lock, signed event and rejection tests. `test/native/cross-client-ledger.node.ts:35` covers where an approved entry lands. |
| 265 · Done when, work, evidence-backed Gilsdorf grades and what the founder would do differently | Partly | `NOTES.md:3–17` contains the Done when and `:34` begins the work record. `:345` leaves the grades and what the founder would do differently open. |
| 266 · Independent practice score and domains missed | Met | `NOTES.md:375–383` records 9 of 12, missed objectives and the founder’s account of answering independently. The checklist says ten, while the practice section at `README.md:125` specifies twelve. |
| 267 · Founder made and logged the main decision before the AI argued the alternative | Met | `start-review.md:61–87` and `venture/docs/decision-log.md:505–506` record the choices, their order and the alternative for job 9. The log explicitly identifies whose reasons were recorded. |
| 268 · Three founder-written reflection lines | Not met | `NOTES.md:345` marks reflection unfinished. The file ends with the practice results at `:375–383`. |
| 269 · Tagged `step-19-done` and pushed | Not met | Local Git has no `step-19-done` tag. The reviewed work is uncommitted. |

## 2. Findings, most serious first

1. **An interrupted post can be declared failed while the write is still in flight. High confidence in the race.** The adapter starts a write and the proposal becomes `EXECUTING`. The Workflow posting step times out while the coordinator’s request is still running. It starts settlement, which bypasses the coordinator’s in-flight posting guard. Settlement presents the same attempt ID, moving the proposal to `OUTCOME_UNKNOWN`, then queries the ledger. If the query runs before the original write lands, the code records `FAILED` and tells the reviewer to propose and approve the entry again. If the original write lands afterward, a replacement proposal can carry a different posting key and duplicate the business entry. There is a second route to the same false failure if the client’s adapter changes before settlement. The original adapter is saved on the intent, but the code looks in the currently configured books before loading that intent. The saved run did not reproduce either sequence. `src/month/monthly-close.ts:105–116`, `src/month/coordinator.ts:390–403`, `src/month/work.ts:289–313`, `src/dsor/door.ts:428–433, 468–475, 496–514`.

2. **Automatic reconciliation is recorded as a human reviewer’s action. High confidence.** When a post is uncertain, the Workflow supplies its configured reviewer identity to the human-only reconciliation operation. The reviewer does not interact with this path. The door then records the transition under that reviewer’s user ID. The audit trail attributes a decision to someone who never made it. `NOTES.md:163` already acknowledges the attribution. `src/month/coordinator.ts:367–369`, `src/month/work.ts:297–308`, `src/dsor/door.ts:496–514`.

3. **A webhook can be on record while the start it requested is lost. An entire scheduled month can also be skipped. High confidence.** The consumer first records the arrival, then tries to start the Workflow. If the start keeps failing through the queue’s retries, a later delivery of the same webhook sees the arrival record and returns “duplicate” without requeuing the start. The lost-event check also treats the arrival record as sufficient. Cron may recover the start while that period is still due. Once the calendar rolls over, scheduling asks only about the new previous month. A period that never opened a case file is also absent from the agreement check’s list of matters. `src/month/coordinator.ts:227–232, 269–280`, `src/month/events.ts:74–86, 101–120`, `src/month/schedule.ts:27–41`, `src/ssor/postgres-case-file.ts:118–133`.

4. **Review expiry can look like successful completion from outside the case file. High confidence.** Let a reviewer stay silent. The Workflow records expiry and returns normally. `endMonth` writes the expired state and closes the links, but emits no expiry notice. The outbox supports started, finished and mismatch topics. The daily check raises no mismatch for an expired matter whose Workflow has ended. Someone inspecting the case file can find the expiry, while someone relying on Workflow status or announcements hears nothing about it. A separate fault makes expiry premature when `waitForEvent` throws for another reason. Every exception is treated as a timeout, and the link is marked expired even if the door refuses because the deadline has yet to pass. `src/month/monthly-close.ts:38–50, 145–159`, `src/month/work.ts:230–255, 376–384`, `src/month/check.ts:41–57`, `src/ssor/schema.sql:103–108`.

5. **A trusted case-file writer can choose the effective origin. High confidence at the write boundary.** The append function rejects an explicit `origin` field, then derives origin directly from the supplied `source`. An internal writer can submit `reviewer_link` and get `confirmed` without presenting a signed decision. The database checks the source/origin pair, and the app role can insert both columns. I found no public route that exposes this generic writer. The database protections against editing or deleting existing records are present. `src/ssor/case-file.ts:20–31`, `src/month/coordinator.ts:189–198`, `src/ssor/schema.sql:79–84, 153–181`.

6. **The checked-in product cannot run the demonstrated Neon close through its normal configuration. High confidence.** Its config omits `RECORDS_DB`, so the scheduled entry point returns without starting a month. Adding the binding gets scheduling to the database, but the Workflow desk still requires a loaded fixture. The live runner supplies a separate setup endpoint and a separate approval page. The normal product entry point exposes the webhook and foundation live-test routes. This explains why the live evidence is valid for the harness while the main product path remains incomplete. `cloudflare.config.ts:39–42`, `src/month/schedule.ts:55–59`, `src/month/coordinator.ts:324–327, 355–371`, `src/index.ts:26–62`, `test/live/month-run/worker.ts:23–30, 54–86`.

7. **Some valid-looking webhook IDs can be accepted for work that cannot start. High confidence.** The webhook allows firm and client IDs up to 80 characters. The month ID builder accepts at most 64 each and also rejects the assembled Workflow ID above 100 characters. Even two individually valid 50-character IDs exceed that limit. If a real client passes the membership lookup with such IDs, the route can claim and queue the event before the consumer fails to build the matter ID. `src/month/events.ts:18–27, 74–86`, `src/month/ids.ts:4–9, 24–28`.

I found no direct cross-firm read through the public webhook, no execution path that skips the door’s matching-approval check, and no ordinary duplicate start in the reviewed start paths. The main posting defect is the false failure after an interrupted write. `src/dsor/door.ts:434–447`, `src/month/start.ts:17–42`, `test/month/web-event.test.ts:142–168`.

## 3. Claims in NOTES.md that the files do not support

| Claim | What the evidence shows |
|---|---|
| `:181–185` · An event is never lost | The event ID and arrival record are deduplicated. They do not guarantee the separate start completes. Finding 3 gives the failure sequence. |
| `:337` · Case-file origin and decision ordering are fully met | The database protects existing rows and the normal posting path records its decision first. The generic writer still trusts the source label, and automatic settlement is attributed to a reviewer. |
| `:338` · A new worker resumes from its case file | The test builds a brief and asserts its contents. The product does not call `briefFor`, and the test does not execute a resumed action. |
| `:354–355` · The fixed key settles the double-post concern and a timeout did not go silent | The crash tests support their tested sequences. They leave an in-flight write that lands after reconciliation unproven. The expiry test verifies the saved state, while the implementation sends no expiry announcement. |
| `:328` · Nine architecture checks passed after the live run | The saved Stage 10 transcript supports 490 Workers tests, 187 Postgres tests and a successful architecture command. It lists eight named architecture break tests. The separate Stage 11 transcript supports eleven break tests at that stage. Neither verifies the specific post-live count or a fresh pass on this exact working tree. |

The Neon run itself is supported. The screenshots and record export agree on the completed Workflow, three posted entries, eleven signed checks, one open payable difference and two sent announcements. The notes already disclose the stand-in books, recorded model answers and missing deployed Cloudflare run. [Month summary](step-19-workers-delegate-workflows-execute/evidence/month-on-neon-dev.png) · [Stage 10 test transcript](step-19-workers-delegate-workflows-execute/evidence/stage-10-adapter-choice/npm-test.txt:1)

## 4. Grade against SUBMITTING.md section 9

[Grading rubric](SUBMITTING.md:119)

| Criterion | Score | Reason |
|---|---:|---|
| Real evidence | [score removed] | Traceable full local Workflow with Neon dev records, synthetic books and a saved step history. |
| Builds what the step asks | [score removed] | The core process runs in the harness. Fresh-worker recovery, owner-answer handling and the normal product path are incomplete. |
| Tested and measured | [score removed] | Saved passing runs and measured step times. The current tree was not rerun, and the highest-risk failure paths remain uncovered. |
| Honest reasoning | [score removed] | The founder’s choices and the AI’s alternative are recorded. The founder’s own reasons for the main choice and the final loss walkthrough are still open. |
| Safety, isolation, privacy and spend | [score removed] | Firm and client isolation tests and exact-payload approval checks earn credit. Posting recovery can resolve prematurely, reviewer attribution is wrong, and model spending is unmetered in this path. |
| NOTES.md | [score removed] | The notes trace the build and live evidence. The founder’s grades, what they would do differently and their reflection are missing. |
| **Total** | **[score removed]** | |

**The founder’s alone to finish:** Defend the mechanism choices and decide how an uncertain post may be settled and who should hear about an expired review. Complete the loss walkthrough, write the Gilsdorf grades and reflection in their own words, review the final diff, sync the fork, and personally commit, tag and push when the work is ready.

Files read: 83 unique, 0 referenced from prior-session memory.