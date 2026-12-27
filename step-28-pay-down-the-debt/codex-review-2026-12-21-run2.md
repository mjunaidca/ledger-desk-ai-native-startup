Codex review, second run, headless and read-only, finished Mon Dec 21 06:59:11 UTC 2026. Diff cd79884..4d10e0c. Codex was told not to read the first review (codex-review-2026-12-21.md). Its full answer follows, unedited except that the home folder is shown as ~.

**Step 28 grade: [score removed].** The audit, triage, workflow, and recorded eval are in place. The saved logs show 1,452 Workers tests and 657 ledger tests passing, and the live eval scored 19/20 at $0.2401 for the recorded run. I reviewed the saved outputs without rerunning the suites. The pending merge-block evidence and reflection lines are excluded from the grade as requested.

1. **High — Queue retry logs can expose sensitive error text.** `venture/product/src/month/events.ts:125` logs `causeOf(e)`, and `:140` takes the first 160 characters of the exception message or stringified thrown value. Whitespace normalization and truncation leave sensitive values in that prefix. `venture/product/test/month/events-retry.test.ts:13` exercises a harmless synthetic message, so it proves the message reaches the log but gives no evidence that sensitive content stays out. **Costs safety/privacy points.** This is a potential disclosure path. The reviewed evidence shows no actual disclosure.

2. **High — A8 rejects oversized bodies after allocating them.** `venture/product/src/mcp/server.ts:623–626` rejects a declared oversized request early, then calls `await request.arrayBuffer()` before checking the actual byte count. A request without a declared size is buffered in full. `venture/product/test/mcp/server.test.ts:741` checks the eventual `413`, while `venture/product/docs/debt-plan.md:18` promises rejection before the oversized body is read. **Costs build and testing points.**

3. **Medium — The migration lock checks agreement with the current checkout.** `venture/product/scripts/check-architecture.mjs:160–173` compares SQL files against the lockfile from the same checkout. A change to an applied SQL file can pass if the corresponding lock entry changes in the same PR. The B8 test at `venture/product/scripts/check-architecture-breaks.mjs:160` exercises an edited file against an unchanged lock. The product rules claim a stronger guarantee at `venture/product/AGENTS.md:29`. **Costs build points.**

4. **Medium — The recorded eval can score old choices against changed prompts.** `venture/product/test/tool-selection-recorded.test.ts:15–22` checks the tool fingerprint and case IDs. `venture/product/test/tool-selection-kit.ts:26–30` fingerprints the instructions and tools, then matches recorded choices to requests by ID. Editing a request’s wording while retaining its ID leaves the old choice eligible for scoring. **Costs testing points.**

5. **Medium — The sprint evidence leaves CI execution and final sign-off open.** `step-28-pay-down-the-debt/NOTES.md:20` says the workflow had yet to run on GitHub, and `:31` cites the local `npm test` short-circuit as A12’s red result. That reproduces the original problem. A12’s planned proof at `venture/product/docs/debt-plan.md:23` calls for a CI run, and the checklist at `step-28-pay-down-the-debt/README.md:238` specifically requires the cross-tenant suite to pass in CI. The local green logs do not establish that result. The local `step-28-done` tag was also absent, leaving `README.md:243` open. **Costs testing and submission credit within the deductions above.**

6. **Low — Required NOTES entries are still placeholders.** `step-28-pay-down-the-debt/NOTES.md:48–54` leaves the Gilsdorf grades and supporting evidence pending and the “What I would do differently” entry unwritten. **Costs the NOTES point independently of the excluded reflection.**

Files read: 53 unique, 2 referenced from memory.

| Rubric line | Points | Reason |
| --- | ---: | --- |
| Real evidence | [score removed] | Saved red and green outputs and the paid live eval give traceable evidence. |
| Builds what the step asks | [score removed] | The audit, plan, and workflow are present, with incomplete body-limit and migration-lock guarantees. |
| Tested and measured | [score removed] | Local runs and the live score are recorded, with gaps in guard coverage and hosted cross-tenant verification. |
| Honest reasoning | [score removed] | The decision log records the founder’s initial and final choice, the alternatives, and the co-founder’s challenge. |
| Safety, isolation, privacy and spend | [score removed] | The spend was measured and within the recorded cap, while queue logging can expose exception content. |
| NOTES | [score removed] | The Gilsdorf grades and evidence and the retrospective entry remain pending. |
| **Total** | **[score removed]** | Below the academy’s 7/10 pass mark. |