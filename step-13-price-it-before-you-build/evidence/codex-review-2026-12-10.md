# Codex review of step 13 (10 December 2026)

Run by Claude from the shell at my request, read-only (`codex exec -s read-only`), on the working tree including uncommitted changes. Codex's report is below, unchanged except that its scores are removed and local file paths are shortened. Fixes made after it are listed in this step's `NOTES.md`.

---

**[score removed] — fails the 7/10 pass mark.** The arithmetic works. The submission still lacks the buyer evidence the step requires, leaves customer-caused costs outside the model, and has incomplete founder-written reasoning.

I ran the working-tree model: **50 tests passed**, TypeScript checking passed, and the report ran. No files were edited. `decision-log.md` and `founder-journey.md` have uncommitted changes; **no deduction** for that. The local `step-13-done` tag exists; I did not verify remote push or upstream sync.

| Rubric part | Score | Reason |
|---|---:|---|
| Real evidence | [score removed] | Traceable token measurements and public figures; no interviews establishing buyers’ actual spending. |
| Builds what the step asks | [score removed] | Model, tests and price document exist. Interview-based pricing, complete current-plan sensitivity and founder-authored specification are missing. |
| Tested and measured | [score removed] | Tests pass and arithmetic matches. Important costs remain unmeasured or omitted; some tests establish less than their descriptions suggest. |
| Honest reasoning | [score removed] | Guesses are disclosed, but several decision reasons are blank and some conclusions overstate the evidence. |
| Safety, privacy and spend | [score removed] | This is a local calculation with no paid calls or customer-facing actions. No secrets or customer personal data found in the reviewed material. |
| NOTES | [score removed] | Founder reflection exists. What would be done differently is not supplied in the founder’s words; some completion statements are inaccurate. |
| **Total** | **[score removed]** | **Fail** |

**Arithmetic check**

Using the stated inputs, model calls cost:

`$2.65 categorizing + $0.80 matching + $0.42 receipts + $0.175 questions + $0.0875 close + $0.13 cash notes = $4.2625`.

| Plan, 400 transactions | Recalculated cost | Recalculated contribution |
|---|---:|---:|
| Books | $38.1335 | $110.8665 → **$110.87** |
| Books checked | $74.0835 | $174.9165 → **$174.92** |
| Practice file | $10.0675 | $14.9325 → **$14.93** |

The 100- and 800-transaction results also match. The measured Sonnet averages are **1,653.4667 input tokens and 199.3 output tokens**, supporting the rounded inputs. I found **no substantive addition error in the current contribution tables**. The sensitivity “swing” is the largest movement from the baseline, not the difference between the half and double columns.

**Problems and what each needs**

1. **The required interviews and interview-based price are missing.**

   [README.md:61](step-13-price-it-before-you-build/README.md:61): “**at least five interviews in** (you may start this step while waiting for the rest).”

   [README.md:232](step-13-price-it-before-you-build/README.md:232): “sets a price per result from what interviewees spend today, **with interview IDs**.”

   [NOTES.md:105](step-13-price-it-before-you-build/NOTES.md:105) says “it allows starting while waiting,” but omits the five-interview minimum. Zero interviews does not meet the prerequisite. Public list prices and job budgets cannot complete this checklist item.

   **Fix: founder action and new evidence.** Conduct the interviews, record anonymized IDs and actual spending, then make the price decision. Editing cannot substitute for this. This is missing evidence, not fabricated evidence.

2. **Redoing faulty work is omitted, despite wording that says it is covered.**

   [SPEC.md:30](venture/toolkit/cost-model/SPEC.md:30): “**Refunds and free redos when a month is wrong | 5% of revenue**.”

   [first-price.md:112](venture/docs/first-price.md:112): “Redoing a wrong month: the second review, the extra support and the processing (**only the refunded fee is counted**).”

   The formula deducts lost revenue only. It contains no additional processing, support or review for a redo. Illustratively, repeating the existing model work, review and support for 5% of months adds **$1.23 per Books month** or **$2.63 per checked month**, before any extra runtime or storage. Those are scenarios, not measurements.

   **Fix: editing can reconcile the wording; the founder must choose the remedy and rework assumptions.** Add those costs and tests. Fixed company insurance is legitimately separate from Contribution I; its exclusion is not the same problem.

3. **Onboarding is asserted to be included without a calculation showing how.**

   [first-price.md:111](venture/docs/first-price.md:111): “Onboarding a new customer as a one-off cost (**the 20 support minutes spread it over the months, a guess**).”

   There is no onboarding duration, amortization period or separate ongoing-support allowance. Consequently, neither the first customer-month cost nor the claimed allocation can be checked.

   **Fix: founder decision.** Specify onboarding time and how it is recovered; distinguish first-month contribution from recurring contribution.

4. **The sensitivity deliverable is incomplete for the chosen prices.**

   [first-price.md:67](venture/docs/first-price.md:67): “**Halving and doubling every input in turn, Books plan**.”

   Only six rows follow. [report.ts:41](venture/toolkit/cost-model/report.ts:41) explicitly uses `sensitivity(plan("books")).slice(0, 6)`. The complete table at line 96 uses `DEFAULTS`, the abandoned **$1-per-transaction** scenario.

   [SPEC.md:45](venture/toolkit/cost-model/SPEC.md:45) also says model-price changes are covered by Haiku and Opus. Haiku is **0.05×** Sonnet’s stated rates, not **0.5×**. Switching models does not perform the requested independent half/double rate tests.

   **Fix: editing existing code and documents.** Print complete sensitivity for the selected plans and vary input/output token prices directly.

5. **The volume results hide a strong fixed-labour assumption.**

   [model.ts:174](venture/toolkit/cost-model/model.ts:174): `const review = (v("reviewMinutes") / 60) * v("reviewerHourly");`

   Review and support stay unchanged when transactions double. Receipts, accounts and report workload also remain fixed. Moving Books from 400 to 800 transactions therefore adds **$100 revenue**, but only **$11.525 cost**, producing the reported **$88.475 contribution increase**.

   That is correct arithmetic for the assumptions, not evidence that twice the work needs no additional human time.

   **Fix: founder decision**, followed by editing. Add a scenario linking volume to review/support effort; measure it later. Do not present the current volume scenario as operational validation.

6. **Some quoted anchors cannot be traced back to the claimed individual evidence.**

   [price-sources.md:22](venture/evidence/research/step-13-price-sources.md:22) cites S16 through a changing search page, “**result 4**.” S14 and S17 likewise cite search results rather than durable individual evidence.

   [price-sources.md:18](venture/evidence/research/step-13-price-sources.md:18) labels S12 “**Stored copy, date unknown**.” I could not retrieve S12 or the S16 search page with the web tool. That does **not** prove fabrication, but their figures remain unverified in this review.

   The source file’s required founder-opening column is also blank.

   **Fix: web sources must be opened**, with dated, privacy-safe evidence retained or the claims removed. The founder must personally complete any verification attributed to them.

   Conversely, the stated model prices and BLS wage figures are supported by the pages I opened: [Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing), [bookkeeping-clerk wages](https://www.bls.gov/ooh/office-and-administrative-support/bookkeeping-accounting-and-auditing-clerks.htm), [accountant wages](https://www.bls.gov/ooh/business-and-financial/accountants-and-auditors.htm). They are not unsupported prices.

7. **The source tests check wording, not whether evidence supports a number.**

   [model.test.ts:117](venture/toolkit/cost-model/model.test.ts:117): `toMatch(/\bS\d+\b|step \d+|founder/)`.

   A nonexistent `S999` passes this check. A URL and date-shaped string also pass the model-price checks without establishing that the page contains the price.

   I found **no literally unconditional passing test**. The corrected practice-file test now checks the independent **$14.9325** expectation. But these provenance tests cannot catch false attribution.

   **Fix: editing can strengthen reference checks; web verification is needed for factual support.** Describe these tests as label/reference-format checks, not source validation.

8. **Required founder reasoning is blank or AI-written.**

   [decision-log.md:374](venture/docs/decision-log.md:374): “**Mine to add**.” The same missing reason appears at lines **376, 377 and 379**.

   [SPEC.md:3](venture/toolkit/cost-model/SPEC.md:3): “**Drafted by Claude, confirmed by me**.” The step explicitly tells the learner to write the specification and desired tests first.

   [NOTES.md:103](step-13-price-it-before-you-build/NOTES.md:103): “**Deviation (drafted by Claude at my request … confirmed by me)**.” It explains changes but does not supply the founder’s own “what I would do differently.”

   **Fix: founder’s own words.** Confirmation is not authorship. Preserve the actual history; do not relabel AI text as founder-written. The three reflection lines and founder-journey “In my words” line are present, so I am not calling them empty.

9. **Several notes and conclusions are stale or overstated.**

   - [NOTES.md:41](step-13-price-it-before-you-build/NOTES.md:41): “**20 sources**”; the register has **21**.
   - [NOTES.md:101](step-13-price-it-before-you-build/NOTES.md:101): “**‘refunds and free redos’ renamed**”; that wording remains in SPEC line 30.
   - [founder-journey.md:259](venture/docs/founder-journey.md:259): “**The model is the smallest real cost**.” Model calls are $4.26; runtime is $0.50 and data is $1.
   - [founder-journey.md:267](venture/docs/founder-journey.md:267): a job post “**showed what the work is worth on the open market**.” It showed an offered budget, not a completed transaction or accepted price.

   **Fix: editing from existing evidence.** The old $1 price and 30-test “Done when” are explicitly explained as historical in the deviation; I would not count those alone as unexplained contradictions.

10. **The current practice set has an unanswered question, but the academy itself is inconsistent.**

    [NOTES.md:37](step-13-price-it-before-you-build/NOTES.md:37): “**Score: 9 of 10**.”

    The current README instructs the learner to answer **eleven** questions at line 108, while its checklist still says ten at line 236. No answer to question 11 is recorded.

    **Fix: founder’s own answer**, or document that the ten-question attempt predates the changed set. Do not invent an eleventh answer or retrospectively change the historical score. I have not deducted for the academy’s conflicting wording.

**The three most valuable fixes, in order**

1. **Complete five interviews and reprice from actual spending and workload**, citing interview IDs. This closes the central missing requirement.
2. **Model the cost of delivering and correcting the promised result**: onboarding, rework, and review/support under higher volume. Publish full sensitivity for the actual plans.
3. **Finish the founder’s reasoning and repair the evidence trail**: fill the four blank reasons, write what you would do differently, verify unstable sources, and correct the stale claims.

Files read: **25 unique**, including test-evidence logs; **15 referenced from memory**.
