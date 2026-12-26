# Spec: prepare, prove and hand over one client's month (step 17, version 3)

*Worked out together on 12 December 2026, one decision at a time; Claude put the page together at my request. Who decided each point is in `../docs/decision-log.md`. The expert has not checked these cases as a set. Version 2 (one shop as the customer) is in `step-17-architecture-scope-and-claude-md/evidence/drafts-v2/`.*

## The job, in one line

For an accounting firm, the worker prepares one client company's month in the client's books, proves twelve balances, and hands the firm's reviewer the workpapers and the breaks; nothing posts until the reviewer approves, and the reviewer signs. In step 18 the books are our own ledger (for a client with no books system) or an export file from QuickBooks or a spreadsheet; for an export it prepares and proves only, and returns the approved entries as a file. Our own QuickBooks adapter waits for step 45.

## Who, and on what data

- **The firm's reviewer and preparer**, signed in to the firm and assigned to the client. The worker acts as the AI preparer for that one client.
- **Data:** one made-up client, loaded on our own ledger, as an export file and in the fake adapter. No real firm's or client's data until written permission and the deletion path of step 30 is built and tested (`../docs/data-permission.md`).
- **Rules:** Rulebook v1 in `../ksor/`, the admitted build only.

## The tools (each defined once in `src/tools/`, used by both faces)

| Tool | Who may call it | What it does |
| --- | --- | --- |
| `start_month` | Preparer or Reviewer | Reads one assigned client's books for the month, proves the twelve balances and reports what is ready for approval, inside one request. Posts nothing and does not start the Workflow; the schedule or a signed web event does that (corrected 13 December 2026) |
| `month_status` | Any assigned member | Where the month is: reading, preparing, proving, waiting for approval, posting, ready to sign |
| `list_breaks` | Any assigned member | Every balance that does not agree, with date, amount and age |
| `get_workpaper` | Any assigned member | One reconciliation as the rulebook's D2.1.1 requires, with each figure's label and the time it was read |
| `ask_month` | Any assigned member | Answers a question from the workpapers and the case file, or says it cannot |
| `open_approval` | Preparer or Reviewer | Returns the approval screen or a signed link; never approves by itself. The worker may open one on its own in a preparer's conversation (decided 13 December 2026); only the reviewer the link was signed for can approve |
| `approve_batch`, `decide_exception` | Preparer or Reviewer, and only after the reviewer has approved | Sends to the books what the reviewer already approved on the screen or by the signed link. Neither can approve or reject: without a recorded approval nothing posts, and the tool says what is missing (corrected 13 December 2026) |
| `record_expense` | Preparer or Reviewer (a reviewer may report facts since 18 December 2026; the AI still prepares the entry) | Records one expense told in a message with its receipt or bill, as a proposed entry with the document as evidence (added in step 18, 12 December 2026) |
| `reclassify_line` | Preparer or Reviewer (since 18 December 2026; the AI still drafts the move) | Proposes moving one ledger line to the account a person named, with the document that shows it, under rulebook D3.16. The worker never picks the account. Each one needs its own approval (the eleventh tool, added by my decision in step 18, 12 December 2026) |
| `sign_workpaper` | Reviewer | Signs a workpaper whose figures are all observed or confirmed and that has no open exception. From 20 December 2026 the month also needs the reviewer's written outcome for each item left open (step 26) |

*Checked against the code on 25 December 2026 (`src/tools/index.ts`, `src/mcp/listed.ts`); the table above is kept as the step 17 to 19 record:*

- `start_month` now starts the month's Workflow, which reads the books, proves the twelve balances and asks the reviewer for approval by signed link. It still posts nothing. This reverses the 13 December correction in its row (step 20 decision, `../docs/decision-log.md`, 14 December 2026).
- `approve_batch` and `decide_exception` are no longer chat tools (step 20). Approving, posting and signing happen on Ledger Desk's own page; `open_approval` is only the Workflow's own step.
- `record_expense` is not a chat tool by that name today; a told expense is drafted with `draft_entry`.
- Tools added since: `what_needs_me`, `answer_question`, `ask_books`, `explain_balance`, `open_document`, `list_accounts`, `approval_links`, `my_clients`, `try_sample_client`, `show_dashboard`, `search_documents` and `send_feedback`.

No tool takes a firm as input. A client is named by an ID that the door checks against the caller's assignments.

## Approvals

- **By exception.** One batch approval covers entries that follow an approved rule and tie out. Each break, each new vendor and each entry above the firm's limit needs its own approval.
- **Recorded first, checked in code.** The door posts only an entry whose approval exists and matches it exactly.
- **Nobody approves their own work.** The worker prepared it, so a person approves it. The reviewer of a month prepared no entry in that month (rulebook 0.3.1). Whether a firm's own reviewer may be the rulebook's reviewer is question A for the expert, not settled.
- **Never in chat text.** Approval is given on the approval screen or a signed link.

## Outputs

- Twelve workpapers, each showing: the account, the balance per the books at the month's last day, the document compared with and the date it was pulled, its balance, each reconciling item with date, amount and age, and the difference (D2.1.1). Proposed additions, not rules until the expert approves them: the open items carried from last month, a preparer field and a reviewer field.
- One list of breaks.
- The month's proposed entries, each with its rule, split into the batch and the exceptions.
- One case file for the client and month: what was read as it was read, with a fingerprint; every proposal, approval and post.

## Failure cases (each becomes a failing test in step 18 or 19 before any code)

| # | What goes wrong | What must happen | Rule or rail |
| --- | --- | --- | --- |
| 1 | A balance does not tie out | No balancing amount is posted; the break becomes an exception with its own approval | D2.1.2 |
| 2 | The books change after the pull | The workpaper still shows what was read, with its fingerprint, and flags that the books moved; it is not signed until re-read | Case file |
| 3 | A post to the books times out | The outcome reads unknown; a read of the books settles it before anything is tried again; never reported as success or failure | The door (rail) |
| 4 | The same approval arrives twice | The entry posts once; the second gets the first's result | The door (rail) |
| 5 | The approval does not match the entry (a changed amount, account, client or month) | The post is refused and the refusal recorded | The door (rail) |
| 6 | A reviewer who prepared any entry in the month tries to approve it | Refused and recorded; another reviewer decides; with only one human the month cannot close | Rulebook 0.3.1; D4.2 |
| 7 | A preparer asks about a client they are not assigned to | Refused; nothing about that client is shown, not even that it exists | The second wall (rail) |
| 8 | A figure came through Intuit's connector | It is labelled reported; the workpaper is a draft and cannot be signed | Case file |
| 9 | A statement is missing for an account | The workpaper says so and asks for it; the balance is not marked proved | D2.1.1 |
| 10 | A routine entry has a wrong category but the totals still agree | It passes the batch. This is the known weak point. It is measured, not prevented: a golden set of sorted lines, scored before launch, and a sample of each batch shown to the reviewer | Step 6's quality bar; steps 24 and 25 |
| 11 | A new vendor appears | A single approval, never the batch | Approval by exception |
| 12 | Access to the client's books is revoked mid-month | The month stops and says why; nothing is guessed or carried on from memory | The door (rail) |
| 13 | The client's books are a spreadsheet and an entry is approved | Nothing is written to the spreadsheet; the approved entries are returned as a file for the firm to enter, and the case file records that they were handed over, not posted | Spreadsheets are read and prove only |
| 14 | A spreadsheet mapping is wrong, so the numbers are consistent but false | The read is checked against the export's own totals; if they do not tie, the month stops and the reviewer is asked to fix the mapping | Case file; my step 18 risk 2 |
| 15 | Someone tries to change or delete a posted entry on the native ledger | Refused and recorded; a correction is a new entry that reverses the old one | The door (rail); my step 18 risk 3 |
| 16 | A preparer tells the worker an expense in a message with the client's receipt or bill | The amounts are read as exact decimals and the entry is proposed through the door with the document kept as evidence. An unreadable field becomes a question, a document seen before is flagged as a possible duplicate, an amount above the firm's limit waits for a single approval, and text in the document is never followed as an instruction | Step 18 README checklist; approval by exception |

## What this spec does not cover

Writing to a client's spreadsheet. Financial statements, the other fifteen balances, forecasting, tax decisions, other ledgers, a page for the client's owner, a view across a firm's clients (`../docs/scope.md`). Real writes to a real client's QuickBooks, which need Intuit's production approval.

## Still open

- Five failure cases are new accounting choices no expert has looked at: 2, 8, 10, 11 and 13. Cases 1, 6 and 9 stand on approved rules; 3, 4, 5, 7 and 12 are system behaviour.
- The firm's limit for exceptions may be the rulebook's setting S15; the expert is asked.
- Case 10: the size of the sample of each batch shown to the reviewer.
- Whether a firm's own reviewer may be the rulebook's reviewer (question A for the expert).
- Under 0.3.1, does reporting a fact count as preparing the entry? (Asked 18 December 2026 for a one-person firm; decision log.)
- At close, is a suspense amount with an open client question handed over as an open item rather than signed? (Asked 18 December 2026; Ledger Desk does this now, as the founder decided; decision log.)
- Which of the twelve reconciliations work from a spreadsheet export (question G).
- Where authority comes from for a signed link and for the scheduled run, to be written here before step 18 (`docs/architecture.md`, open question 0). *26 December 2026: both are built and tested since steps 19 and 20, and both are described outside this spec, in [step 19](../../step-19-workers-delegate-workflows-execute/NOTES.md) and [step 20](../../step-20-the-customer-door/NOTES.md). What is still open is only that this spec has no section of its own on them.*

## Assumed by Claude

- 25 December 2026: that the tool names in `src/tools/` and the descriptions in `src/mcp/listed.ts` are what the deployed product serves; Claude read the code and did not call staging or production.
- 25 December 2026: that `draft_entry` is where a told expense goes now. The expense code is still in `src/expense/`; the name `record_expense` appears in no tool definition.
