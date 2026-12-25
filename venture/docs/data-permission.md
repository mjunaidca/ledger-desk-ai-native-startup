# Ledger Desk: data permission

*Version 3, 12 December 2026, worked out together for the slice I chose that day. The retention choice is mine ("B, while a customer"); the wording is Claude's draft, not confirmed by me yet. No firm has agreed to anything, so no permission has been asked for or given, and every test uses made-up data. Version 2 is in `step-17-architecture-scope-and-claude-md/evidence/drafts-v2/`.*

## What data the slice touches, and why

| Data | Why we need it | Where it is stored | Who can see it | How long we keep it |
| --- | --- | --- | --- | --- |
| The client's books for one month, read from QuickBooks: balances, the month's lines, and lists such as receivables and payables aging | To prepare the month and prove twelve balances | The books stay in the client's QuickBooks. We keep a copy of each figure as it was read, with the time and a fingerprint, in Neon, walled by firm and by client | The firm's members assigned to that client. Ledger Desk's founder only when invited for support, and that is logged | While the firm is a customer, then deleted within 30 days of it leaving, confirmed in writing |
| For a client on a spreadsheet: an export of the books for the month | The same, where the books are not in QuickBooks. We read it and never write to it | Cloudflare R2, keyed by firm and client | As above | As above |
| Source documents: bank, card, lender, processor, payroll and sales tax statements | The outside document each balance is proved against | Cloudflare R2, keyed by firm and client | As above | As above |
| The QuickBooks sign-in for each client | So the worker can read, and post what the reviewer approved | Our Worker's secret store, one per client | Nobody; it is used by the worker only. The client can revoke it in QuickBooks at any time | Until revoked or the firm leaves |
| Proposals, approvals and what was posted | The record of who decided what, and why | Neon, in the client's case file for the month | The firm's members assigned to that client | As above. The firm can export it first |
| The firm's staff: names, emails and roles | Sign-in and assignments | Neon (Better Auth's tables) | The person, the firm's admin, Ledger Desk | Until the account is closed |

**Who else sees it:** the AI model provider that reads a line or a document to sort or match it (Anthropic's Claude, through Cloudflare AI Gateway since step 29, which is told to keep no copy; corrected 22 December 2026), under that provider's commercial terms. Cloudflare's own models, through the same AI Gateway: one turns a voice note into words, and one turns text into numbers so that documents, rules and a client's lessons can be searched by meaning (added 25 December 2026). The second reads a document's words, a typed search question, and a bank line's words when the client has lessons in use, with personal details looked for and hidden first; a name in a typed question stays. A third model, which looks for personal details to hide, runs inside our own service on Cloudflare and not through the gateway. The providers' terms are opened and linked when the privacy notice is written (step 24), not assumed here. From step 31 (22 December 2026; built, not live yet), phone numbers, emails, addresses, account numbers and passwords are looked for and hidden in what a person types or says, and in text receipts, before Claude reads it. Names are not hidden there, and nothing is hidden in photos, PDFs or the books. It is a measured layer that misses some (`venture/product/docs/privacy-filter-eval.md`). Intuit, as the keeper of the client's books.

**What the worker learns (added 25 December 2026):** when the firm's reviewer corrects a line, Ledger Desk keeps the answer. From several such answers it can propose a short lesson for that client, which is used only after a person at the firm approves it, only for that client, and never for another firm. Names and personal details are looked for and hidden first; some can be missed. The privacy notice says what is live.

**What never happens:** a client's data in Git, in a test, in a demo or in a slide; one firm's or one client's data reaching another; a client's data used as shared knowledge (only expert-approved, de-identified rules go into the rulebook); a post to the client's books without the reviewer's recorded approval.

**A limit to say plainly:** the case file cannot be edited or deleted record by record, by design. Deleting a client's data when a firm leaves is its own path, built in step 30. Until it is built and tested, no real client's data is taken.

## The request to send to a firm

> We would like to try Ledger Desk on one month of one of your clients' books. It would read that client's QuickBooks for the month (or, if the books are a spreadsheet, an export you send us, which we never write to) and the statements for its bank, card and other accounts, prepare the month's entries as proposals, and show your reviewer which balances agree with the statements and which do not. Nothing is written to the client's books unless your reviewer approves it first. We keep a copy of what we read so each workpaper can be reproduced, visible only to the staff you assign, and to us only if you invite us for support, which is logged. We keep it while you use Ledger Desk and delete it within 30 days of you leaving, confirmed in writing; you can take an export first. The AI model we use reads the data to do this work; before you agree we send you its provider's terms. Your client can withdraw our access in QuickBooks at any time. Because these are your client's books, we ask that your client agrees as well, and that you confirm that to us in writing.

*Mine to edit before sending. Whether the client must consent as well as the firm, and what the firm's professional rules require, are questions for the firm and a qualified local adviser, not settled here.*

## Requests sent and replies (redacted)

| ID | Customer type | Month | Sent | Reply | Redacted copy |
| --- | --- | --- | --- | --- | --- |
| (none yet) | | | | | |

No firm's or client's name, and no detail that identifies them, goes in this table: IDs only, as in `venture/evidence/discovery-tracker.csv`.

## Assumed by Claude

- The 30 days after a firm leaves was a draft figure until 16 December 2026, when I set it: "its 30 days to data del".
- The request asks for the client's agreement as well as the firm's. That is the stricter default until a local adviser says what is required.
- Two gates stand before any real data: written permission, and the deletion path of step 30 built and tested. (22 December 2026: built and tested in the code, `venture/product/docs/deletion.md`; not yet run on staging or production, so the gate is not passed yet.)
- (22 December 2026) The founder's retention choice of 21 December keeps the record of who approved and signed for 30 days more, with private content erased; the table's "How long we keep it" still says the shorter promise and waits for the founder to confirm the new wording in `deletion.md`.
- A firm's own duty to keep working papers may be longer than our retention; the export is how it keeps them. That duty differs by country and professional body and is not stated here.
- The provider's terms are not read here.
- (25 December 2026) The lines on Cloudflare's models and on what the worker learns were added by Claude from the privacy notice and `venture/product/docs/personal-data-flows.md`. "Only after a person at the firm approves it" is how step 44 builds it. It is on production since 25 December 2026, and no real firm has learning switched on.
- The rulebook's D5.5 (audit trail and document retention) may set periods; they are not read into this page yet.
- Support access by invitation is Claude's design; the logged support feature is built later (step 47).
