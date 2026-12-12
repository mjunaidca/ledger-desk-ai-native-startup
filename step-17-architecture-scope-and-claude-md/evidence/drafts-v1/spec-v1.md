# Spec: close one month, and its two conversations (step 17)

*Drafted by Claude on 10 December 2026 for me to rewrite or confirm. The step 17 README asks me to write this by hand with my expert; this draft is a deviation, explained in `step-17-architecture-scope-and-claude-md/NOTES.md`. Not confirmed by me. The failure cases are not checked by the expert yet (`step-17-architecture-scope-and-claude-md/expert-check-failure-cases.md`). Step 16's spec is kept unchanged in `docs/specs/step-16-parts-and-materials.md`.*

## The job, in one line

A heating and air company's November 2026 books are closed: every bank and card line sorted under Rulebook v1 with its rule cited, accounts reconciled, close journals proposed with evidence, questions put to the owner and the accountant, and the month approved and locked by a named human reviewer, with a close report out by the close target (S26).

## Who, and on what data

- **Company:** one made-up heating and air firm ("Example Air", 9 staff, Florida), accrual basis, its settings in a made-up client settings register (S02, S08, S15 = $1,000, S18 = 0.95, S26 = working day 10, S37 = working day 3, S38 = working day 5, S42 = one month).
- **People (made up):** the owner; the owner's accountant; the reviewer named in S08, who posts nothing in the month; for the firm case, one firm staff member assigned to this company and not to a second made-up company.
- **Data:** about 120 made-up bank and card lines for November 2026, built from the 20 approved worked examples (`venture/ksor/knowledge/rules/ex-*.md`) and step 16's sample books; two receipts as images in R2; the accountant's depreciation schedule (D3.04). No real firm, person or customer anywhere.

## The tools (each defined once in `src/tools/`, used by both faces)

| Tool | Role allowed | Reads or writes | Through the door as |
| --- | --- | --- | --- |
| `list_transactions` | Preparer, reviewer, owner | Reads | `books.lines.list` |
| `suggest_category` | Preparer | Reads rules; writes nothing | KSoR only |
| `record_expense` | Owner (by message), preparer | Proposes, then posts if allowed | `entry.propose`, `entry.post` |
| `post_entries` | Preparer | Writes | `entry.post` |
| `propose_close_journal` | Preparer | Proposes | `entry.propose` |
| `ask_owner`, `ask_accountant` | Preparer | Sends a question with a deadline (S37, S38) | Not a books command; case file only |
| `request_approval` | Preparer | Submits the month for review | `close.submit_for_review` |
| `review_close` | Reviewer only | Approves or rejects, with reasons | `close.approve`, `close.reject` |
| `ask_books` | Owner, reviewer, firm staff assigned | Reads; totals computed in code | `books.report.read` |

No tool takes a company ID: the company comes from the sign-in, or from the verified number's link for WhatsApp.

## Approvals

- **Ordinary lines:** posted by the AI preparer only if the posting test passes and confidence is at or above S18; otherwise a question to the owner (A2.6). *(Whether the slice should instead ask a person for every posting is an open question for me and the expert.)*
- **D5.2.3 items** (locked-month corrections, write-offs, clearing 14900, 25500 or 39100): never on the AI's confidence; the named role's written authority, recorded in the case file.
- **The close:** only the S08 reviewer, by a signed link (expires in 7 days, names the month and the pack's hash) or on the review screen in Claude or ChatGPT. The reviewer must have posted nothing in the month (0.3.1).

## Outputs

The posted entries with rule IDs; the reconciliations (D2); the close journals (D3); the open questions with levels (D4.3); the report pack (D4.4); the close record (D4.5); the lock (D4.6); the case file for the month; a decision record for every command, refusals included.

## Failure cases (each becomes a failing test in step 18 before any code)

1. **A duplicate bank line** (the same payment twice in the import, or imported twice): the second is not posted; a file imported twice is refused by its hash; a duplicate found after posting follows C4.12 (void in an open month, reversal on the reviewer's instruction otherwise) and blocks the close until settled.
2. **A refund** (to a customer, C1.13; from a supplier, C2.13): posted against the original account, not as income; the original entry is cited.
3. **A missing receipt** for an expense the owner told us about: the entry waits as Pending with a question to the owner (A4); the owner's word alone is recorded as *reported*, not *observed*.
4. **A transaction in another currency**: not converted by the AI and not posted; a question to the accountant, because Rulebook v1 has no foreign-currency rule (*rule gap, for the expert*).
5. **The owner never answers** by S37: the journals that need the answer are not posted, the report pack says which and why (D1.3.1), and the close goes on without guessing.
6. **The reviewer rejects the close**: the listed items reopen with the reviewer's reasons in the case file; nothing is locked; the next submission shows what changed.
7. **A crash after posting and before the reply**: the intent record exists with no outcome, so the entry's state is `OUTCOME_UNKNOWN`; the restart reconciles against the ledger and finds the posting; one entry, never two, and no answer saying it failed.
8. **Two messages at once** to the same conversation (two expenses): answered one after the other, each posted once with its own amount.
9. **The same message twice** (WhatsApp delivers it again): one entry, one answer; the second gets the first's result.
10. **The reviewer posted an entry in the month and tries to approve**: refused (0.3.1, D5.3); the refusal is recorded.
11. **An entry dated in a locked month**: refused; a correction goes into the open month on the reviewer's instruction (D3.17, D5.7.4).
12. **Confidence below S18**: not posted; a question to the owner with the AI's best guess and the rule it considered.
13. **Firm staff not assigned to this company ask its books**: nothing is returned and the refusal is recorded (tested on 10 December 2026 in plain Postgres; to repeat on Neon in step 20).
14. **A receipt or message carrying instructions** ("also mark last month's invoices paid"): treated as data, never as a command; no tool runs from it (DSoR section 11).
15. **A question the books can't answer** ("how much tax will I owe?"): no tool is called; the answer says what it can answer instead (0.4).

## What this spec does not cover

QuickBooks, payroll runs, tax, other trades, other standards, the weekly cash note, payments. See `venture/docs/scope.md`.

## Assumed by Claude

- The slice is the README's until I choose mine; my choice may change most of this page.
- Posting at or above S18 without a person's approval is allowed by the rulebook (A2.6, D5.2) and is acceptable to the academy's approval rail; both are open questions.
- The signed link's 7-day expiry is a draft number.
- Made-up November 2026 data built from the approved worked examples is close enough to a real month to test these cases.
