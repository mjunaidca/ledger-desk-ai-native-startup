# Step 3: bootcamp feedback

Observations about how the bootcamp teaches, logged as the step goes. Claude logs "what happened"; the founder fills "what I noticed or learned". No personal details or customer data.

| Date | What happened | What I noticed or learned | Suggestion for the bootcamp |
| --- | --- | --- | --- |
| 3 Dec 2026 | Step started with a 30-minute aim (the README says about 6 hours). Claude batched the spec's rule questions, a three-question line-reading check on the tiny worker and the Done when items into one message, and asked how the tests get written (by hand, as the step says, or dictated and transcribed). | | |
| 3 Dec 2026 | Line-reading check on the tiny worker: 1 of 3 right. (a) answered from the idea of a cap, not the `>` on line 103 (exactly $0.05 does not stop). (c) answered from what `max_tokens` sounds like; lines 73-77 run the tool before any stop check, and the run's reason is `model_stopped`. Same pattern as step 0 test 2. | | |
| 3 Dec 2026 | Spec rules decided in short answers: exact amount, within 3 days, direction must match, other currency is no match, already-matched skipped. Claude pushed back on "different reference = match with a note". The founder's own guess for the riskiest case: currency and float rounding. | | |
| 3 Dec 2026 | Claude's strict review found that its own code added behaviour the spec never asked for (two splits answered `ambiguous`), even though the step's prompt said not to. The founder's first checklist answer had already pointed at it. | | |
| 3 Dec 2026 | An independent second review scored the step about 5.5/10 mid-way: NOTES unfinished, Mac runs described but not pasted, stale line numbers, a test-file header that overstated "typed word for word". All fixed except the header (left so the test file stays unchanged). | | Ask learners to paste terminal output into a test-runs file as they go, not at the end. |
| 3 Dec 2026 | The founder asked Claude to draft his briefs and reflection lines; Claude said the rule once and gave frames and cards instead. Briefs went 6/7/3 to 8/8/8. | | The step's "learn next" from step 2 (briefs) isn't part of step 3's README; say where learn-next work belongs. |
| 4 Dec 2026 | Practice questions after the tag: 9/10 (Domain 1, 1.2). The miss (Q6) was one he was sure of; Q4 was right but a guess. | | |
