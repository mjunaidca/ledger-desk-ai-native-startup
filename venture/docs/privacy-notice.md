# Ledger Desk: privacy notice (draft)

*Draft by Claude, 16 December 2026, from `venture/docs/data-permission.md` (version 3) and the step 24 security review. Not confirmed by the founder. Not legal advice. **A lawyer should read this notice before any real customer's data arrives.** Until then, and until the deletion path of step 30 is built and tested, Ledger Desk takes no real client data.*

## Who this is for

Accounting firms that try Ledger Desk on their clients' books, the people at those firms who sign in, and the firms' clients whose books we read.

## What we collect, and why

| What | Why | Where it is stored |
| --- | --- | --- |
| The client's books for the months we work on: balances, the month's lines, aging lists. For a client on a spreadsheet, the export the firm sends | To prepare the month and prove balances against statements | The books stay in the client's QuickBooks. We keep a copy of each figure as read, with the time and a fingerprint, in our database (Neon), walled by firm and by client |
| Source documents: statements, receipts, invoices, photos, PDFs and voice notes sent to us, and the words of a voice note | The outside evidence each figure is proved against | Cloudflare R2, under the firm and the client; a voice note's words beside it |
| Proposals, approvals, signatures and what was posted | The record of who decided what | The client's case file for the month, in Neon |
| The firm's people: name, email, role, passkeys, sessions, linked WhatsApp number or Telegram account | Sign-in, assignments, and knowing who sent a message | Neon |
| Messages sent to us on WhatsApp or Telegram | To do what the person asked | Handled in our Worker; the platform keeps its own copy under its own terms |
| Short technical logs (which tool, which firm, outcome, time) | To run and fix the service | Cloudflare's logs |

We do not sell data, show ads, or use one firm's or one client's data for another firm. Only rules an accountant approved, with nothing that identifies a client, go into our shared rulebook.

## Who else sees it

- **Anthropic** (the Claude model), which reads lines and documents to do the work, through its API. Anthropic's privacy pages, read on 16 December 2026, say it does not use API inputs or outputs to train models by default, and deletes them within 30 days, with exceptions such as usage-policy enforcement, feedback and legal duties ([training](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training), [retention](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data)). We do not send feedback on customer data.
- **Cloudflare**, which hosts the service, stores documents (R2) and turns voice notes into words (Workers AI). Its Workers AI page, read the same day, says it does not train on that content and does not keep it after the request ([data usage](https://developers.cloudflare.com/workers-ai/platform/data-usage/)).
- **Neon**, which hosts the database.
- **Meta (WhatsApp) and Telegram**, only for messages a person chooses to send us there.
- **Intuit**, as the keeper of the client's books in QuickBooks.
- **Claude or ChatGPT**, when a person at the firm uses Ledger Desk inside them: what our tools return is shown in that app, under the person's own account with that company.
- **The founder of Ledger Desk**, only when the firm invites us for support; that access is logged.

## How long we keep it

While the firm is a customer. When the firm leaves, we delete its data within **30 days**, and confirm in writing. The firm can take an export first. The case file can't be edited record by record, by design; deleting a whole firm's or client's data is its own path, built and tested in step 30 before real data arrives.

## Your choices

- A firm can ask for an export or for deletion at any time, by writing to **[our contact address: filled in on the copy we send]**.
- A client can withdraw our access in QuickBooks at any time.
- A person can unlink their phone number from their account page.

## What we don't promise

No security is perfect. Our review (`venture/docs/security-review.md`) lists what we found and what is still open. We will tell a firm without undue delay if we learn its data was exposed.

## Assumed by Claude

- The founder chose the contact address on 16 December 2026. It is kept out of this file because the repo holds no personal contact details; it goes on the copy sent to a firm. The 30 days are the founder's (16 December 2026).
- The 30 days are a promise the product can't keep yet: deletion is built and tested in step 30, and no real data is taken before that. Whether backups also clear within 30 days is to be checked there.
- Whether the client must agree as well as the firm, and which data-protection laws apply, depend on where the firm and its clients are; a local lawyer decides. Nothing here names a law.
- WhatsApp's and Telegram's own terms were not opened today, so nothing is said about how long they keep messages.
- The "tell a firm without undue delay" line is a draft promise the founder may change.
- The founder's support access being logged is a design (step 47), not built yet.
