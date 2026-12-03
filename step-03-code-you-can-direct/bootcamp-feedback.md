# Step 3: bootcamp feedback

Observations about how the bootcamp teaches, logged as the step goes. Claude logs "what happened"; Muhammad fills "what I noticed or learned". No personal details or customer data.

| Date | What happened | What I noticed or learned | Suggestion for the bootcamp |
| --- | --- | --- | --- |
| 3 Dec 2026 | Step started with a 30-minute aim (the README says about 6 hours). Claude batched the spec's rule questions, a three-question line-reading check on the tiny worker and the Done when items into one message, and asked how the tests get written (by hand, as the step says, or dictated and transcribed). | | |
| 3 Dec 2026 | Line-reading check on the tiny worker: 1 of 3 right. (a) answered from the idea of a cap, not the `>` on line 103 (exactly $0.05 does not stop). (c) answered from what `max_tokens` sounds like; lines 73-77 run the tool before any stop check, and the run's reason is `model_stopped`. Same pattern as step 0 test 2. | | |
| 3 Dec 2026 | Spec rules decided in short answers: exact amount, within 3 days, direction must match, other currency is no match, already-matched skipped. Claude pushed back on "different reference = match with a note". Muhammad's own guess for the riskiest case: currency and float rounding. | | |
