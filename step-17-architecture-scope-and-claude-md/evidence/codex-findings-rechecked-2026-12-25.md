# Codex's 12 December findings, checked against the files on 25 December 2026

*Listed by Claude. Codex's report is `codex-review-2026-12-12.md` in this folder and is not changed. "Today" means main at f09aebf. Claude read files; it ran no product test and called no live system.*

## Contradictions Codex listed

| Codex's finding | Today | Where |
| --- | --- | --- |
| Written permission alone ends made-up data in three files; the permission file also needs step 30's deletion path | Settled. The spec and the scope name both gates; the deletion path is built and tested | `venture/product/spec.md` "Who, and on what data"; `venture/docs/data-permission.md` line 40 |
| The 30-day deletion promise against "retention while a customer" | Settled by me on 16 December 2026 (30 days) and 21 December (who approved and signed kept 30 days more) | `venture/docs/data-permission.md` lines 38 and 41 |
| Main descriptions still say QuickBooks only | Partly open. The spec names our own ledger and export files. `venture/product/AGENTS.md` line 7 and `venture/docs/scope.md` item 1 still say the worker works in the client's QuickBooks; the scope now has a dated note. `AGENTS.md` is shared, so it is not changed here | Those lines |
| Reviewer rule weaker than rulebook 0.3.1 | Settled in the spec (12 December) and kept for a one-person firm (18 December). Question A for the expert is still unanswered | `venture/product/spec.md` "Approvals"; decision log, 18 December 2026 |
| Signing lacked "no open exception" in the spec | Settled; from 20 December the month also needs a written outcome for each open item | `venture/product/spec.md`, `sign_workpaper` row |
| "Slice" rows cite steps after 24 | Settled: the architecture says a later step hardens a slice row and does not ship it first | `venture/product/docs/architecture.md`, "The four layers" |
| Tenant IDs from input against a client ID in the spec; signed links and schedules | Partly open. The spec says a client ID is checked against the caller's assignments. Where authority comes from for a signed link and a scheduled run is still not written in the spec (architecture, open question 0) | `venture/product/spec.md` "Still open" |
| "`npm test` must pass" against a known failing test | Settled: the failing test belonged to the Agents SDK worker, removed in step 20 | Decision log, 14 December 2026 |
| Eleven practice questions against the checklist's ten | Unchanged; the notes say so | `NOTES.md`, "Practice questions" |
| Session log: 12 cases, six questions, order | Fixed on 12 December (13 cases, 7 questions). The order of entries was not rechecked | `venture/product/docs/sessions/log.md` |
| GitHub Desktop and the terminal both named for commits | Settled: I commit from my own terminal | `venture/product/AGENTS.md` line 86 |
| Old assumptions about missing tags and unseen interviews | Marked out of date on 12 December; kept as a record | `NOTES.md`, "Assumed by Claude" |
| Support access and client consent in the permission request | Still open: support access is Claude's design, and client consent is a question for a local adviser | `venture/docs/data-permission.md` lines 26 and 45 |

## Claims Codex said lacked support

| Claim | Today |
| --- | --- |
| A firm wants or will pay for the slice; spreadsheets widen reach | Not done yet. No real firm supports it |
| The twelve reconciliations, and which work from a spreadsheet export | Not done yet: question G is unanswered |
| Rulebook approval covers the batch, the limit, the sample and the extra workpaper fields | Not done yet: five cases and the questions wait for the expert |
| "61 of 143" rule documents name QuickBooks | Recounted on 12 December as "QBO" (`NOTES.md`); not recounted today |
| Version 3 guards: two walls, exact approval, one post | Tested on 12 December in plain Postgres (`v3-guards-*` here) and on Neon in step 18 ([step 18 NOTES](../../step-18-build-the-durable-worker/NOTES.md), row U3) |
| QuickBooks exposes the reads and writes; timed-out calls never post twice there | Not done yet: no QuickBooks adapter exists (`venture/product/src/dsor/adapters/`) |
| The pilot's deletion, consent and support access are ready | Deletion is built (step 30). No request is sent and no reply exists |
| Final scan, spend limit, independent practice attempt | The scan result is in the session log (12 December). The other two were not rechecked |

## Two of these closed on 27 December 2026

*Added by Claude. The rows above and below are kept as they stood on 25 December.*

- **Where authority comes from for a signed link and a scheduled run:** now a section of `venture/product/spec.md`, for all seven doors, with the tests that show each. This also closes the open half of fix 2.
- **Main descriptions that said QuickBooks only:** `venture/product/AGENTS.md`, "The slice", now says our own ledger, an export, or the QuickBooks adapter, which is switched off.

Still open: a spec worked out with the expert, evidence from firms for the spreadsheet decision, client consent, and support access.

## Codex's five fixes

1. Spec rewritten with the expert: not done yet.
2. Data and authority rules consistent: mostly settled above; the authority section is still missing from the spec.
3. Evidence for the current design: done for our own ledger and the spreadsheet export in step 18; not for QuickBooks.
4. Evidence rule applied to spreadsheets: not done yet; the three interviews are due by 31 December 2026.
5. Close the submission: grades, reflection and deviations are in `NOTES.md`.

## Assumed by Claude

- That each "settled" line is settled because the file named says so today; no test was run and no live system was called.
- That the removed Agents SDK worker took the one known failing test with it; Claude did not run `npm test`.
