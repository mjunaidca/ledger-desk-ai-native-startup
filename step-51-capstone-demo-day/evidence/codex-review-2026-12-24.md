*Put in Git on 28 December 2026 (Pakistan time) by Claude. Codex, the second AI, wrote this review on 24 December 2026, reading commit `9458664`. Every score is replaced by "[score removed]", because this repo keeps one score of a step, in its notes. Nothing else was taken out: findings, failures and open points are complete. Links with line numbers are written as plain paths, because the lines have moved since. What was done about each finding is in [the step's notes](../NOTES.md).*

# Step 51: Codex review

*Reviewed on 24 December 2026 by Codex CLI 0.175.0 (gpt-6.2-sol, high effort), read only, on commit 9458664 with the joined patches from `joined-44-50/without-step-44/`. Codex ran no tests and was not told Claude's own grade. Claude then read the code behind the main findings. The first part is Claude's check; the second is Codex's review, unchanged.*

# Claude's check of the findings

Codex's grades: **the step [score removed]** now and [score removed] once the founder's lines are filled in; **the capstone [score removed]** now, with a pass at 14. Most of what is missing is a customer, the week away, the real hard cases and the recording, not writing.

This page says nothing about the gate decision or about the sealed file's content.

| # | Finding | Verdict | What the files show |
| --- | --- | --- | --- |
| 1 | The isolation evidence is weaker than it is told | **Half real** | The wording is wrong: the 84 checks include a firm's normal requests for its own data, so they aren't all "attempts to reach another's data". One control check in `prod-cross-tenant.mjs` would also count a server error as an answer. In the 24 December run each of those answered 200 and no call was a server error, so the result itself stands. It covers production as released then, not steps 43 to 51, and only the web and the connector. **Run it again on the final build** |
| 2 | The checker passes wrong claims | **Real** | It looks for a phrase on the page and a separate pattern in the source, as step 50's does. "$25.84 of $370" still contains "$25.84 of $37". A missing source counts as "waiting", and `--filled` checks only nine lines |
| 3 | The five tests give the AI apps more credit than shown | **Real** | "Shown, with a gap" rests on screenshots, 40 of 40 right tool choices and 17 of 20 right dashboards. No file shows one month taken from start to signature through Claude and through ChatGPT. Signing on our own page is by design, and the page says so |
| 4 | The demo can stop in the middle | **Real** | After the approval, the month still waits for a separate signature, as the staging log shows (approval at 72 seconds, "waiting for signature" at 87). The plan has no signing step, and asks ChatGPT straight afterwards. It also doesn't name one firm, client and environment |
| 5 | Two statements about dates go past their source | **Real** | `evidence-trail.md` says the founder dropped the five talks on 23 December. The log it links doesn't say that, and the page's own assumptions ask the founder to confirm it. `next-90-days.md` calls 27 December a date to speed up the screens; the recorded decision is to look at the speed that day, and to fix it before a firm with more than eight clients starts |
| 6 | "132 firms" mixes two groups | **Real, minor** | 117 owners and 15 practices got different emails. `traction.md` already splits them; `three-questions.md` should too |
| 7 | The gate leaves out the extra price and the file mix | **Real, minor** | Add $0.25 for each transaction above 400, and that 11, 27 and 97 files assume half are bigger ones |
| 8 | The speed test would accept a failed board | **Real, minor** | It writes down the rows and problems, and never checks them |
| – | The sealed file, line 3 | **Not confirmed** | Codex gave no reason, as it was asked not to describe the file. I read it and found no fault on that line |

**Suggested round of fixes:** 1's wording, 2, 4, 5, 6 and 7. For 3, either change the wording or record one month in each app.

**One question for the founder:** did you drop the five talks about proving balances on 23 December?

**Automatic-fail risk:** none shown. Isolation has to be proven again on the build that is graded.

**Assumed by Claude:** I read the files and ran nothing. Codex ran the checker and changed copies in memory.

---

# Codex's review, unchanged

## Findings

1. **Blocker · The evidence does not establish tenant isolation on the capstone build.** The five-tests page calls the 84 results “attempts by one firm to reach another’s data.” The run includes ordinary own-tenant successes and tool-schema checks. One supposed positive control even accepts a 5xx with an empty body because the connector marks it as neither a refusal nor a response mentioning the other firm. The run also predates the assembled capstone build and covers the web API and connector, leaving other channels unproven. Require successful reads of known, distinct data in both firms, assert the exact refusal and absence of foreign data, then run the channel matrix on the commit being graded. **High confidence.** Five tests:38 (`venture/docs/universal-ai-application.md:38`) · Production suite:128 (`venture/product/scripts/prod-cross-tenant.mjs:128`) · Connector checks:149 (`venture/product/scripts/prod-cross-tenant.mjs:149`)

2. **Major · The evidence checker accepts materially wrong claims.** I changed the contribution example from `$25.84 of $37` to `$25.84 of $370`, removed the isolation report, and changed a detailed `HELD` result to `FAILED` while keeping its summary. Each in-memory variant exited `0`. I also changed the outreach source to report replies while the trail still said zero. The checker compares substrings and summary phrases, defers missing sources, and checks only nine founder fields even in `--filled` mode. Bind claims to exact fields in their cited sources, check isolation rows against the summary, and make missing evidence and incomplete required fields fail in submission mode. **High confidence.** check-capstone.mjs:16 (`step-51-capstone-demo-day/evidence/check-capstone.mjs:16`) · Figure and completion checks:71 (`step-51-capstone-demo-day/evidence/check-capstone.mjs:71`)

3. **Major · The five-tests page gives host screenshots more credit than they earn.** Both hosts displayed useful views of a synthetic month. The 40/40 run measured tool choice on one model through the connector, and the 17/20 run measured dashboard intent selection on staging. Neither run shows the core job completed from both hosts. The standalone rehearsal is stronger because it records approval, a separate signature, and the finished month. The shared tool definitions support one core, but the cited architecture guard checks import patterns and cannot establish that every route actually goes through the door. Show the same synthetic job from start to handover through both hosts and independently, link a shared behavioural test, and give the ownership row direct evidence for the accounts and the host-addition or provider-switch test. **High confidence.** Five tests:7 (`venture/docs/universal-ai-application.md:7`) · Connector eval:24 (`step-34-every-client-every-release/evidence/production/connector-eval-2026-12-23.md:24`) · Standalone rehearsal:11 (`step-29-the-worker-platform/evidence/staging/month-2026-12-21.txt:11`) · Architecture guard:54 (`venture/product/scripts/check-architecture.mjs:54`)

4. **Major · The demo stops at approval and depends on an unspecified starting state.** Opening a waiting month in Claude and pressing **Approve** can leave the Workflow posting or waiting for a separate **Sign** action. Asking ChatGPT for status immediately afterwards can therefore show an intermediate state. The plan also leaves room to use a production fixture with a staging passkey. Pin one environment and build, a specific synthetic firm, client, month, and reviewer. Verify the pending action before recording, show the subsequent signature and handover, and keep a completed run from that same build ready as a fallback. Reserve time to show the standalone Worker. **High confidence.** Demo plan:10 (`step-51-capstone-demo-day/evidence/demo-plan.md:10`) · Workflow:100 (`venture/product/src/month/monthly-close.ts:100`) · Signing step:149 (`venture/product/src/month/monthly-close.ts:149`) · Passkey origin:210 (`venture/product/src/app.ts:210`)

5. **Major · The evidence trail can turn an open test into a founder decision.** It says the founder dropped the five tie-out interviews on 23 December. The cited log records the test and its deadline with no interview rows. That establishes zero recorded talks, and leaves cancellation unverified. The next-90-days page also lists 27 December as a binding date to speed up the screens. The recorded decision was to revisit performance on that date and fix it before a firm with more than eight clients starts. Keep both conditions as recorded. The public Scale gate leaves the choice among its five options to the founder. **High confidence in the source mismatch.** Evidence trail:17 (`venture/docs/evidence-trail.md:17`) · Tie-out log:5 (`venture/evidence/tie-out-test-log.md:5`) · Next 90 days:20 (`venture/docs/next-90-days.md:20`) · Decision log:858 (`venture/docs/decision-log.md:858`)

6. **Minor · The market-entry answer describes two outreach cohorts as one experiment.** The 132 first contacts include 117 trades owners and 15 accounting practices. One owner was contacted through a form, and the practices got a different email. The zero replies are supported, as is the traction page’s split. Carry that split into the three-questions page, and limit the late-payment description to the owner outreach. Describe the spreadsheet adapter there as read-only so the demo does not imply it posts back. **High confidence.** Three questions:30 (`venture/docs/three-questions.md:30`) · Traction:20 (`venture/docs/traction.md:20`) · Funnel:15 (`venture/docs/funnel.md:15`) · Spreadsheet adapter:71 (`venture/product/src/dsor/adapters.ts:71`)

7. **Minor · The Scale gate drops material pricing and break-even conditions.** The price row gives `$37` above 200 transactions. A 401-transaction month costs `$37.25` under the implemented offer. The break-even figures of 11, 27, and 97 also assume a 50/50 mix of small and bigger files, which no customer mix supports yet. Add the overage and the scenario mix to the gate so they survive into the pitch. **High confidence.** Scale gate:41 (`venture/docs/scale-gate.md:41`) · Billing rules:7 (`venture/product/src/billing/rules.ts:7`) · Finance scenario:40 (`venture/docs/finance/fleet-and-price.md:40`)

8. **Minor · The status-board benchmark can record a failed board as a performance result.** It collects the row count, row problems, and result text without asserting any of them. A board that returns fewer rows or refuses reads can still emit a faster timing. Assert one successful row per requested client and zero row problems before using the sample. For the proposed reuse, keep the authorization and audit semantics explicit and test a concurrent assignment change before claiming equivalent behaviour. **High confidence in the benchmark gap.** Benchmark:44 (`step-51-capstone-demo-day/evidence/status-board/count-database-trips.node.ts:44`) · Speed plan:43 (`step-51-capstone-demo-day/status-board-speed-plan.md:43`)

Sealed file — problem at line 3 (`step-51-capstone-demo-day/evidence/after-your-first-pick.md:3`).

## Automatic-fail risks

- Fabricated interview, user, letter of intent, pilot or payment — **Clear in the patch.** Rehearsals are labelled synthetic, and the traction page records zero customers and revenue.
- Real person’s details or customer data in Git — **Clear in the patch reviewed.**
- One company can reach another’s data — **Risk remains unverified.** The test can give false assurance, and I did not establish an actual leak. Production suite:149 (`venture/product/scripts/prod-cross-tenant.mjs:149`)
- Side effect can happen twice or without approval — **Clear in the Step 51 changes.** The demo uses the existing approval path, which checks the reviewer and passkey and rejects a used link. Approval page:91 (`venture/product/src/approval/page.ts:91`)
- Unrotated committed secret — **Clear in the patch reviewed.**
- Copied work — **Clear in the reviewed material.**

## Not done yet

- **Founder:** Complete the first and final gate picks, the exit-test answers, decision log, final evidence-trail row, and three measurable 90-day priorities. Finish the founder-authored notes, including Done when, the required-reading paragraph, grades, practice record, and reflections.
- **Submission evidence:** Rehearse and record Defence 7, link it, and record the disposition of this independent review. Capture the full, cross-tenant, and edge-case results on the tagged commit. The real edge-case set is empty. The week away is unbooked and the operating handoffs are open, so the waiting-time exception does not yet apply. Step 51 checklist (`step-51-capstone-demo-day/README.md:231`) · Waiting-time rule (`SUBMITTING.md:142`)

## Grade

| Step rubric | Now | Founder lines filled | Reason |
|---|---:|---:|---|
| Real evidence | [score removed] | [score removed] | Traceable interviews and synthetic runs, with several claims stronger than their sources. |
| Builds what the step asks | [score removed] | [score removed] | All six pages exist. The completed demo and evidence for all five tests remain open. |
| Tested and measured | [score removed] | [score removed] | Existing measurements support some claims. The capstone checker misses verified errors, and tagged-commit results are absent. |
| Honest reasoning | [score removed] | [score removed] | Zero traction and contrary evidence are visible. The unsupported cancellation and overstated deadline still affect the decision context. |
| Safety, isolation, privacy and spend | [score removed] | [score removed] | Synthetic demo data and approval controls are in place. Isolation across channels on the capstone build remains unverified. |
| Founder’s own notes | [score removed] | [score removed] | The required founder-authored account and reflections are pending. |
| **Total** | **[score removed]** | **[score removed]** | **The written founder fields alone leave the step below 7/10.** |

| Capstone rubric | Now | Reason |
|---|---:|---|
| Step rubric | [score removed] | As graded above. |
| Whole product and five tests | [score removed] | The standalone rehearsal and shared tool layer have evidence. The full host flows, ownership demonstration, and channel isolation are partial. |
| Evidence trail across four stages | [score removed] | Earlier choices trace to their gates. The current decision is open and the interview cancellation is unsupported. |
| Contribution, price, CAC, LTV and payback | [score removed] | Price and scenario contribution are traceable. Actual contribution, CAC, LTV, and payback are unknown and labelled as such. |
| Moat and week away | [score removed] | The moat evidence and its gaps are documented. There are zero real hard cases and no completed week away. |
| Demo Day recording | [score removed] | A plan and cues exist. The recording is pending. |
| **Total** | **[score removed]** | **Below 14/20 and below 7/10 on the base rubric.** The required-reading paragraph is also a completion condition. |

I ran the local checker and the in-memory mutations. Product suites, live environments, and the submitted tag remain unverified. Files read: 4 unique in full, 19 changed files reviewed through the patch, plus targeted source excerpts. One file, `AGENTS.md`, was referenced from the supplied instructions.

## Assumed by Claude (28 December 2026)

- A mark, a total and an estimate of how a repair would move a mark all count as a score. The pass marks in the academy's rules are not scores of ours, so they are left in.
