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

## Where authority comes from

*Added 27 December 2026 by Claude, from the code as it stands that day. The parts were built in steps 18 to 29; this section puts them in one place. `test/spec-authority.test.ts` fails when a test named here is renamed or gone.*

**Four rules hold at every door:**

1. **The firm is never taken from input.** It comes from the sign-in, a link we signed, a key we made, or our own records. A web event names a firm only so that we know whose secret must have signed it.
2. **A client is only ever named, never granted.** Its ID is checked against that person's assignments in the database on each call. "Not yours" and "does not exist" get the same answer.
3. **The role is read from the database on each call**, not from the message, the token or the model.
4. **Only a person decides.** Approving, rejecting and signing need a reviewer of the firm, on Ledger Desk's own page. The AI can do none of them.

| Door | Who is acting, and what proves it | What it can reach | The most it can do | The test that shows it |
| --- | --- | --- | --- | --- |
| **Our own chat and pages** | The signed-in person. In a chat the worker runs as the client's AI preparer, and both are checked | The session's active firm, and the clients assigned to that person | Read, draft, answer a question, start a month | `test/tenant/speaker.test.ts`: "a speaker not assigned to the client named is refused" |
| **The connector** (Claude, ChatGPT) | The person who pressed Allow, by a token for one firm | The firm on the Allow screen, also after they change firm elsewhere, and the clients assigned to them | As our chat, but it can't move a booked entry | `test/mcp/sign-in.test.ts`: "changing firm afterwards does not move a connection; connecting again asks again". `test/mcp/server.test.ts`: "no tool for anyone takes a firm or a user, or approves, posts or signs" |
| **WhatsApp or Telegram** | A number linked to one member by a one-time code typed in while signed in | That member's firm, and their one client. With several clients they are sent to the web chat | As the chat. A reply never approves | `test/channels/channels.test.ts`: "a message that names another firm still runs only as the member, in the member's own firm" and "a chat reply can never give an approval or a signature" |
| **A signed link** | The reviewer it was made for. The link alone is not enough: they must be signed in and touch their own passkey | One firm, client and month, and one item: a batch, an exception or the workpapers, by the fingerprint of what was shown | Approve, reject or sign that item, once, before it runs out | `test/approval/page.test.ts`: "no touch, or a touch the key did not make, decides nothing" and "another reviewer of the same firm cannot use a link made for Ana". `test/dsor/door.test.ts`: "a signed link approves only for the reviewer it names" |
| **The scheduled run** | Nobody is signed in. The month runs as the client's AI preparer, found in the assignment records. With none, or with two, it doesn't start | The one firm, client and month on our own queue's message, checked again in the database | Read, prepare, prove, ask for approval, and post what a reviewer already approved | `test/native/real-firm.node.ts`: "cannot reach another firm's client: the wall hides it" and "refuses a client with two AI preparers, rather than pick one" |
| **A web event** ("a new export arrived") | The firm's own secret, over the exact text | A client of that firm | Record that it arrived, and start the month as the scheduled run does | `test/month/web-event.test.ts`: "firm A's secret cannot sign an event that names firm B" |
| **A company key** (the firm's own software) | The key, made by the firm's owner. Only its hash is kept | The key's firm, and the clients named when it was made | As its scope, viewer or preparer. It gets no approval link and can't answer as a person | `test/platform/public-api.test.ts`: "the same key gets nothing of another firm, whatever the call names" and "no key reaches a tool that approves, signs, hands out approval links or answers as a person" |

**Every approval is checked against four things in the door, whatever page it came from:**

- The link names this reviewer, firm, client, month and item, and has not run out.
- The fingerprint is that of the entry as stored. A changed amount or account is another entry: `test/dsor/door.test.ts`: "DSOR-APR-09: an approval whose hash differs from the stored proposal's is refused with APPROVAL_MISMATCH".
- The reviewer prepared no entry in the whole month, not only not this one (rulebook 0.3.1): `test/failure-cases.test.ts`, case 6.
- The rule it stands on is still admitted, and is checked again just before the entry is posted.

The door also has a name for an approval given on a screen without a link (`kind: "screen"`). No page or tool of ours sends one today, and the last three checks would still hold for it.

**When a person is removed or a role changes, it counts on their next call.** A link already sent stops working too: `test/approval/page.test.ts`: "a reviewer whose role changed since the link was made is refused". Work the worker has begun is checked again before its next tool: `test/platform/governed-worker.test.ts`: "removed from the firm while the AI works on it: the AI's next tool is refused, and the refusal is kept".

**One name belongs to nobody:** `system:reconciliation` settles a post whose outcome is unknown, by reading the books. It can do nothing else, and no member can have it.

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

## Assumed by Claude

- 25 December 2026: that the tool names in `src/tools/` and the descriptions in `src/mcp/listed.ts` are what the deployed product serves; Claude read the code and did not call staging or production.
- 25 December 2026: that `draft_entry` is where a told expense goes now. The expense code is still in `src/expense/`; the name `record_expense` appears in no tool definition.
- 27 December 2026: that the section "Where authority comes from" describes every door that can reach a client's month. Claude read the code and its tests and tried none of it on staging or production that day. Our own support page and public contact form reach no client's books and are left out.
