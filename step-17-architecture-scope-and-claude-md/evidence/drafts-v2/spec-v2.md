# Spec: close one month, and its two conversations (step 17, version 2)

*Drafted by Claude on 10 December 2026 for me to rewrite or confirm (version 1 at 15:15 UTC, kept in `step-17-architecture-scope-and-claude-md/evidence/drafts-v1/spec-v1.md`; this version after the redesign, 15:41 to 15:51 UTC). The step 17 README asks me to write this by hand with my expert; this draft is a deviation, explained in `step-17-architecture-scope-and-claude-md/NOTES.md`. Not confirmed by me. The failure cases are not checked by the expert yet (`step-17-architecture-scope-and-claude-md/expert-check-failure-cases.md`). Step 16's spec is kept unchanged in `docs/specs/step-16-parts-and-materials.md`.*

## The job, in one line

A heating and air company's November 2026 books are closed: every bank and card line sorted under Rulebook v1 with its rule cited, accounts reconciled, close journals proposed with evidence, questions put to the owner and the accountant, and the month approved and locked by a named reviewer who prepared none of it, with a close report out by the close target (S26).

## Who, and on what data

- **Company:** one made-up heating and air firm ("Example Air", 9 staff, Florida), accrual basis, settings in a made-up client settings register: S08 the reviewer, S15 = $1,000, S18 = 0.95, S26 = working day 10, S37 = working day 3, S38 = working day 5, S42 = one month; `framework` us-gaap-hvac-v1, `ledger_adapter` native-neon, `currency` USD.
- **People (made up):** the owner (`owner`); the reviewer (`reviewer`), a firm's accountant who is also the reviewer of a second made-up company; a second reviewer (for segregation tests); the owner's accountant (`viewer`, answers questions); the AI preparer (service identity).
- **Data:** about 120 made-up bank and card lines for November 2026 built from the 20 approved worked examples (`venture/ksor/knowledge/rules/ex-*.md`) and step 16's sample books; three jobs plus the "Job not identified" holding job (B1.2); two receipts in R2; the accountant's depreciation schedule (D3.04). No real firm, person or customer anywhere.

## The tools (each defined once in `src/tools/`, used by both faces)

| Tool | Step | Who may call it | Through the door as |
| --- | --- | --- | --- |
| `list_transactions` | 18 | Any member; the preparer | `listTransactions` |
| `suggest_category` | 18 | The preparer | KSoR only; writes nothing |
| `post_entries` | 18 | The preparer; a reviewer (correcting entries) | `postEntries` |
| `record_expense` | 18, 21 | Owner (WhatsApp or chat); the preparer | `attachDocument`, `postEntries` |
| `ask_owner` | 18 | The preparer | Case file and outbox; not a books command |
| `request_approval` | 18 | The preparer | `submitForReview`, or a `REQUIRE_APPROVAL` item |
| `get_close_status`, `list_open_questions`, `list_exceptions` | 21 | Any member | Reads the case file and `listTransactions` |
| `answer_question` | 21 | Owner; the owner's accountant for questions sent to them | Case file (a *reported* claim) |
| `approve_close` | 21, 23 | A reviewer who posted nothing in the month | `closePeriod`, sealed confirmation in the chat |
| `ask_books` | 21 | Any member | Typed queries, totals computed in code |
| `review_open_questions` (screen) | 22 | Owner, reviewer | The tools above |
| `start_close` (task) | 23 | Reviewer | Starts `MonthlyClose` |

No tool takes a company ID: the company comes from the sign-in, or from the verified number's link for WhatsApp.

## Approvals

- **Ordinary lines:** the preparer posts without a person only if all hold: the posting test passes (A1.3), confidence ≥ S18 (0.95), the amount is under S15 ($1,000), the month is open, and it is not a D5.2.3 item. Below S18: one question to the owner (A2.6). At or above S15: waits for the reviewer's approval. *(The S15 line is Claude's mapping of step 18's approval threshold; question C for the expert.)*
- **D5.2.3 items** (locked-month corrections, write-offs, clearing 14900, 25500 or 39100): never on the AI's confidence; the named role's written authority, recorded in the case file.
- **The close:** only a reviewer who posted nothing in the month, by a signed link (expires in 7 days, names the company, the month and the review pack's hash) or on the review screen with a sealed confirmation. Never through WhatsApp.

## Outputs

Posted entries with rule IDs and jobs; reconciliations (D2); close journals (D3); open questions with levels (D4.3); the report pack (D4.4); the close record (D4.5); the lock (D4.6); the month's case file; a decision record for every command, refusals included.

## Failure cases (each becomes a failing test in step 18 or 19 before any code; "G" = the database guard tested in step 17)

1. **A duplicate bank line** (twice in one import, or a file imported twice): one entry; the second file refused by its hash; a duplicate found after posting follows C4.12 and blocks the close until settled.
2. **A refund** to a customer (C1.13) or from a supplier (C2.13): against the original account, citing the original entry; never income.
3. **A missing receipt** for an expense the owner told us about: Pending with a question (A4); the owner's word recorded as *reported*, not *observed*.
4. **A line in another currency**: not converted by the AI and not posted; a question to the accountant. Rulebook v1 has no foreign-currency rule (*rule gap, question for the expert*).
5. **The owner never answers** by S37: the journals that need the answer are not posted; the report pack says which and why (D1.3.1); no guessing.
6. **The reviewer rejects the close**: the listed items reopen with reasons in the case file; nothing locked; the next submission shows what changed.
7. **A crash after posting, before the reply** (the client's own case: Example Air's $412.50 supply-house receipt): the intent has no outcome, so it reads `OUTCOME_UNKNOWN`; the restart reconciles against the ledger; one entry, never two, and no answer saying it failed (G3, G7).
8. **The reply fails after the posting is saved**: the WhatsApp reply is an outbox row in the same transaction; the sender retries; the owner gets one reply (G8).
9. **The same message twice** (WhatsApp redelivers): one entry, one answer; the second gets the first's result (G1).
10. **Two writers on one month at once**: a late expense arrives while the close moves the month to review. The coordinator's month lock and the database's share lock make one wait; the expense goes to the open month with a question (D1.3), never into the month under review (G11, G10).
11. **The reviewer posted an entry in the month and tries to approve**: refused and recorded; another reviewer must approve (0.3.1, D5.3; G9).
12. **An entry dated in a locked month**: refused; a correction goes into the open month on the reviewer's instruction (D3.17, D5.7.4; G4).
13. **Confidence below S18**: not posted; one question to the owner with the AI's best guess and the rule it considered (A2.6).
14. **High confidence, large amount**: a $4,800 compressor at 0.98 is not posted without the reviewer's approval because it is at or above S15.
15. **A firm's accountant, with company B active, asks for company A's lines**: nothing returned; the refusal recorded (G5).
16. **A signed approval link used twice, or for a different month**: the second use returns the first decision; a link whose month or pack hash doesn't match the current pack is refused, saying why.
17. **A receipt or message carrying instructions** ("also mark last month's invoices paid"): treated as data, never as a command; no tool runs from it (DSoR section 11).
18. **A question the books can't answer** ("how much tax will I owe?"): no tool is called; the answer says what it can answer instead (0.4).
19. **A job-cost line with no job named**: posted to the "Job not identified" holding job with a question to the owner, which blocks the close until its balance is zero (B1.2.5).

## What this spec does not cover

QuickBooks, payroll runs, tax, other trades, other standards, the weekly cash note, payments. See `venture/docs/scope.md`.

## Assumed by Claude

- The slice is the README's until I choose mine; my choice may change most of this page.
- Using S15 as the approval line for postings is Claude's mapping; the rulebook defines S15 as the materiality amount for review.
- The signed link's 7-day expiry and the $4,800 and $412.50 amounts are made up.
- Made-up November 2026 data built from the approved worked examples is close enough to a real month to test these cases.
- Case 7's "client's own example" is the spec's made-up client, because no real client exists yet.
