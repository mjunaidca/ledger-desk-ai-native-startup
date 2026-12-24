## The seven prior findings

This was a read-only review of the uncommitted Step 37 work. I changed no files and ran no test suites. The test evidence below comes from the saved report.

| # | Verdict | Evidence |
|---|---|---|
| 1 | **Partly fixed** | The page sends the full price schedule, the API compares it, and the database saves it. The owner now agrees to both prices, the volume threshold, the included quantity, the overage rate and the currency. The acceptance record still omits the governing terms version, and the page shows the billing cadence and late-payment rule only after acceptance. `web/src/pages/billing.tsx:51–55`, `src/api/billing.ts:44–49`, `src/billing/rules.ts:14–24`, `src/billing/store.ts:37–42` |
| 2 | **Fixed** | A firm can reserve only one free start. Two different client months racing to insert the reservation cannot both own it, and checking eligibility alone consumes nothing. `src/billing/gate.ts:14–19`, `src/billing/store.ts:138–143`, `test/billing/paid-check.node.ts:42–51` |
| 3 | **Fixed** | Each item names its invoice, draft creation excludes pending items, and the local bill is closed to new charges before assembly. A late signature for a closed period rolls onto the current period. `src/billing/store.ts:65–74,95–103`, `src/billing/run.ts:40–55`, `src/billing/stripe.ts:78–86` |
| 4 | **Fixed in the adapter and fake Stripe** | The request splits the credit using the invoice’s remaining balance and uses one stable key per charge. The partial-payment regression test exercises the split. `src/billing/run.ts:63–68`, `src/billing/stripe.ts:90–95`, `test/billing/paid-check.node.ts:109–118` |
| 5 | **Partly fixed** | A typo throws, and `on` with a missing key or database blocks starts. An absent `BILLING` still means `off`. A present but invalid key can also leave starts open while invoicing fails. Require an explicit mode in customer environments and make new paid starts depend on validated, sufficiently fresh billing configuration. `src/billing/in-worker.ts:15–39`, `src/billing/stripe.ts:41–55`, `test/billing/paid-check.node.ts:53–58` |
| 6 | **Partly fixed** | The page says bills appear there without email, and the CLI list distinguishes a pending credit from an issued one. The `uphold` command still promises credit at the next daily run, even when the invoice does not yet exist or the run fails. Say “upheld, credit pending” immediately after saving the decision. `web/src/pages/billing.tsx:51–55,77–80`, `scripts/billing-dispute-run.ts:26–35`, `src/billing/run.ts:60–68` |
| 7 | **Partly fixed** | The saved mutation report catches removal of the shared gate and of the MCP refusal branch. The wiring check counts matching **files**, so removing the session/API start binding can leave `app.ts` on the list through its other binding. The shared-start test calls the helper directly, and the MCP tests inject a billing decision. Exercise each production entry point with overdue state and assert zero Workflow creations. `src/app.ts:216,339–340`, `test/billing/paid-check.node.ts:60–80`, `test/api/billing.test.ts:65–76`, `step-37-get-paid/evidence/break-guards.txt:72–88` |

## New findings, most severe first

1. **Turning billing back on can produce charges for work done while it was off.** The page says “Nothing is charged.” If a firm already has a plan, signs a $37 month during the pause, and billing is later re-enabled, the runner picks up that signature because it filters only by the plan’s acceptance date. Record whether each signature is billable when it happens, or persist effective billing intervals and apply them during metering. `web/src/pages/billing.tsx:45`, `src/billing/in-worker.ts:33–35`, `src/billing/store.ts:44–52`

2. **Late recovery can charge for the firm’s actual first signed month.** If Monday’s $37 signature is recovered only after Tuesday’s $25 signature has been metered, Tuesday keeps the free slot and Monday is charged. The paperwork promises the first **signed** month free. Reconcile signature history before assigning or finalizing the free charge, and correct the difference if an earlier signature is recovered after invoicing. `src/billing/store.ts:48–74`, `venture/docs/order-form.md:17–23`

3. **A voided invoice can silently write off every charge on it.** If an operator voids an invoice to correct it, the runner treats the period as already billed, issues no replacement, and skips any upheld credits on it. Add an explicit distinction between a write-off and a void awaiting replacement. Reconcile the original charges and disputes against the replacement before marking the period settled. `src/billing/store.ts:95–103,114–119`, `src/billing/run.ts:60–68`

4. **The dispute workflow cannot deliver the explanation the terms promise.** The founder’s list omits the customer’s submitted reason. The decision stores only a boolean, so a refusal can show “the charge stands” but cannot say why. Expose the submitted reason in the founder-only review and store a customer-facing explanation with the refusal. `scripts/billing-dispute-run.ts:25–35`, `src/billing/decide.ts:8–19`, `web/src/pages/billing.tsx:77–80`, `venture/docs/terms.md:25–29`

Files read: 32 unique in the requested review set and rubric, 0 referenced from prior-session memory. I also inspected changed-file diffs and traced the relevant call sites.

## Score

**3/10 now.** Under `SUBMITTING.md` §9, in rubric order, that is **0/2** real evidence, **1/2** build, **1/2** tested and measured, **0/1** honest reasoning, **1/2** safety and isolation, and **0/1** notes.

**7/10 once the three missing items exist**, assuming the Stripe test-mode run demonstrates the required flow through payment and credit, the founder’s reasons address the trade-offs, and `NOTES.md` meets the checklist. That projection leaves the build, testing and safety deductions above in place. [SUBMITTING.md §9](../../SUBMITTING.md#9-how-each-step-is-graded)