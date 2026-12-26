# Ledger Desk: data permission

*Version 3, 12 December 2026, worked out together for the slice I chose that day. The retention choice is mine ("B, while a customer"); the wording is Claude's draft, confirmed by me, 26 December 2026. No firm has agreed to anything, so no permission has been asked for or given, and every test uses made-up data. Version 2 is in `step-17-architecture-scope-and-claude-md/evidence/drafts-v2/`.*

## What data the slice touches, and why

| Data | Why we need it | Where it is stored | Who can see it | How long we keep it |
| --- | --- | --- | --- | --- |
| The client's books for one month: balances, the month's lines, and lists such as receivables and payables aging. They come as an export the firm sends us, from QuickBooks, another books system or a spreadsheet *(we can't take a firm's export yet)*, or are kept on Ledger Desk's own ledger for a client with no books system | To prepare the month and prove twelve balances | An exported client's books stay where they are, and we never write to them. On our own ledger, the books are in Neon. We keep a copy of each figure as it was read, with the time and a fingerprint, in Neon, walled by firm and by client | The firm's members assigned to that client. Ledger Desk's founder only when the firm asks for help; nothing records that automatically yet | While the firm is a customer, then deleted within 30 days of it leaving, confirmed in writing |
| The export file itself | We read it and never write to it. Approved entries come back to the firm as a file, for the firm to enter | Cloudflare R2, keyed by firm and client | As above | As above |
| Source documents: bank, card, lender, processor, payroll and sales tax statements | The outside document each balance is proved against | Cloudflare R2, keyed by firm and client | As above | As above |
| Proposals, approvals and what was posted | The record of who decided what, and why | Neon, in the client's case file for the month | The firm's members assigned to that client | As above, but the record of who approved and signed what stays for at least another 30 days, with its private parts erased. The firm can take a copy first |
| The firm's staff: names, emails and roles | Sign-in and assignments | Neon (Better Auth's tables) | The person, the firm's admin, Ledger Desk | Until the account is closed |

**Who else sees it:** the AI model provider that reads a line or a document to sort or match it (Anthropic's Claude, through Cloudflare AI Gateway since step 29, which is told to keep no copy; corrected 22 December 2026), under that provider's commercial terms. Cloudflare's own models, through the same AI Gateway when the service asks them: one turns a voice note into words, and one turns text into numbers so that documents, rules and a client's lessons can be searched by meaning (added 25 December 2026). The second reads a document's words, a typed search question, and a bank line's words when the client has lessons in use, with personal details looked for and hidden first; a name in a typed question stays. Our own approved rules go to it without the gateway when we publish them; they hold nothing from a firm. A third model, which looks for personal details to hide, runs inside our own service on Cloudflare and not through the gateway. The providers' terms are opened and linked when the privacy notice is written (step 24), not assumed here. From step 31 (in the live service since 23 December 2026), phone numbers, emails, addresses, account numbers and passwords are looked for and hidden in what a person types or says, and in text receipts, before Claude reads it. Names are not hidden there, and nothing is hidden in photos, PDFs or the books. It is a measured layer that misses some (`venture/product/docs/privacy-filter-eval.md`). **Ledger Desk does not connect to a client's QuickBooks**: no sign-in is asked for or kept, and nothing is read from or posted to it (corrected 26 December 2026; the code for such a connection exists and is switched off).

**What the worker learns (added 25 December 2026):** this is off until we switch it on for the firm, and until then nothing is collected for it. Once it is on, Ledger Desk keeps the reviewer's answer when they correct a line, also from months that ended before. From several such answers it can propose a short lesson for that client, which is used only after a person at the firm approves it, only for that client, and never for another firm. Names and personal details are looked for and hidden first; some can be missed. The privacy notice says what is live.

**What never happens:** a client's data in Git, in a test, in a demo or in a slide; one firm's or one client's data reaching another; a client's data used as shared knowledge (only expert-approved, de-identified rules go into the rulebook); an entry handed back to the firm, or posted on Ledger Desk's own ledger, without the reviewer's recorded approval.

**A limit to say plainly:** the case file cannot be edited or deleted record by record, by design. Deleting a client's data when a firm leaves is its own path, built in step 30. It has run on staging and on production for a made-up firm, on 22 December 2026, and the check found nothing left ([record](../../step-30-tenant-walls-and-deletion/evidence/production/delete-test-30-content-3.txt)). Its last stage deletes the kept record of who approved what, 30 days later, and it has not run on a live database yet. Copies at our suppliers run out by themselves ([which, and how long](../product/docs/deletion.md)). **No real client's data is taken before there is written permission.**

## The request to send to a firm

> We would like to try Ledger Desk on one month of one of your clients' books. It would read an export of that client's books for the month, which you send us and we never write to, and the statements for its bank, card and other accounts, prepare the month's entries as proposals, and show your reviewer which balances agree with the statements and which do not. The entries your reviewer approves come back to you as a file, and you enter them; we never write to the client's books. We keep a copy of what we read so each workpaper can be reproduced, visible only to the staff you assign, and to us only when you ask us for help; nothing records that automatically yet. We keep it while you use Ledger Desk and delete it within 30 days of you leaving, confirmed in writing, except the record of who approved and signed what: that we keep for at least another 30 days, with its private parts erased, and then delete. You can take an export first. The AI model we use reads the data to do this work; before you agree we send you its provider's terms. We ask for no sign-in to your client's QuickBooks. Because these are your client's books, we ask that your client agrees as well, and that you confirm that to us in writing.

*Mine to edit before sending. Whether the client must consent as well as the firm, and what the firm's professional rules require, are questions for the firm and a qualified local adviser, not settled here.*

## Requests sent and replies (redacted)

| ID | Customer type | Month | Sent | Reply | Redacted copy |
| --- | --- | --- | --- | --- | --- |
| (none yet) | | | | | |

No firm's or client's name, and no detail that identifies them, goes in this table: IDs only, as in `venture/evidence/discovery-tracker.csv`.

## Assumed by Claude

- The 30 days after a firm leaves was a draft figure until 16 December 2026, when I set it: "its 30 days to data del".
- The request asks for the client's agreement as well as the firm's. That is the stricter default until a local adviser says what is required.
- Two gates stand before any real data: written permission, and the deletion path of step 30 built and tested. (22 December 2026: built, tested, and run on staging and production for a made-up firm; the stage that comes 30 days later has not run yet. Whether that is enough to open the gate is the founder's decision.)
- (22 December 2026) The founder's retention choice of 21 December keeps the record of who approved and signed for 30 days more, with private content erased; the table and the request say so since 26 December 2026, in Claude's words, which the founder confirmed on 26 December 2026.
- A firm's own duty to keep working papers may be longer than our retention; the export is how it keeps them. That duty differs by country and professional body and is not stated here.
- The provider's terms are not read here.
- (25 December 2026) The lines on Cloudflare's models and on what the worker learns were added by Claude from the privacy notice and `venture/product/docs/personal-data-flows.md`. "Only after a person at the firm approves it" is how step 44 builds it. It is on production since 25 December 2026, and no real firm has learning switched on.
- The rulebook's D5.5 (audit trail and document retention) may set periods; they are not read into this page yet.
- Support access by invitation is Claude's design; the logged support feature is built later (step 47).
- (26 December 2026) The table, the request and the list below it said that Ledger Desk signs in to a client's QuickBooks and posts there. It doesn't: it reads an export, or keeps the books on its own ledger. Corrected by Claude after Codex's last look at the release. Nothing had been sent to any firm.
- (26 December 2026) They also said that the founder's support access is logged. Nothing logs it yet, as the privacy notice already says.
