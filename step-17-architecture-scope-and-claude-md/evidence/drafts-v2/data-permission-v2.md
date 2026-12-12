# Ledger Desk: data permission

*Drafted by Claude on 10 December 2026 (version 2: who can see it now matches the roles in `venture/product/docs/architecture.md`). Not confirmed by me yet. No pilot customer exists yet, so no permission has been asked for or given, and every test uses made-up data.*

## What data the slice touches, and why

| Data | Why we need it | Where it is stored | Who can see it | How long we keep it |
| --- | --- | --- | --- | --- |
| Bank and card lines for one month (date, description, amount, account) | To sort, reconcile and close the month | Neon (`ledger-desk` project), walled by company with row-level security; the uploaded file in Cloudflare R2 under the company's key | The company's members only: its owner, its reviewer (for a firm customer, the firm's accountant), the owner's accountant as a viewer; Ledger Desk's founder only when invited for support, logged | While the customer uses Ledger Desk, then deleted within 30 days of a written request, except what the law or the reviewer's records rule (D5.5) requires us to keep |
| Receipts and bills (images) | Evidence for an entry | R2, under the company's key | As above | As above |
| The owner's messages about expenses | To record what they told us | Neon, in the case file | As above | As above |
| The owner's and staff's names, emails and phone numbers | Sign-in, and to link a WhatsApp number to one person | Neon (Better Auth's tables) | The person, their company's owner, Ledger Desk | Until the account is closed |
| The accountant's schedules (depreciation, leases) | Close journals D3.04, D3.05 | Neon and R2 | As above | As above |

**Who else sees it:** the AI model provider that reads a line or a receipt to sort it (Anthropic's Claude, through Cloudflare AI Gateway), under that provider's commercial terms, which `privacy-notice.md` will link (step 24); whether those terms allow training on it is checked that day, not assumed here. Personal data is filtered before the model from step 31.

**What never happens:** a customer's data in Git, in a test, in a demo or in a slide; one company's data reaching another's; a customer's data used as shared knowledge (only expert-approved, de-identified rules go into the KSoR).

## A short permission request to send to a pilot customer

> We would like to use one month of your business's bank and card lines, receipts and your accountant's schedules to close that month with Ledger Desk while we test it. Only the people you invite (you, your accountant and the reviewer named for your books) can see them; Ledger Desk's founder sees them only if you invite them for support, and that is logged. Claude, the AI model we use, reads them to sort each line; before you agree, we send you the link to its provider's terms on how it uses data. We delete them within 30 days if you ask, except what we must keep by law. You can say no, or stop at any time. Do you agree to this, in writing, for the month of ______?

*Mine to edit before sending. For an accounting firm, the request goes to the firm and names the client, who must agree too, and the firm confirms that in writing.*

## Requests sent and replies (redacted)

| ID | Customer type | Month | Sent | Reply | Redacted copy |
| --- | --- | --- | --- | --- | --- |
| (none yet) | | | | | |

No customer's name, and no detail that identifies them, goes in this table: IDs only, as in `venture/evidence/discovery-tracker.csv`.

## Assumed by Claude

- The deletion period (30 days) is a draft; the provider's terms are not read here; step 24 writes the privacy notice and links the terms opened that day.
- The firm-and-client permission chain (firm asks the client, then confirms in writing) is a draft; the firm's own professional rules may say more, and that is for the firm to tell us.
- D5.5 (audit trail and document retention) sets how long the reviewer's records are kept; I have not read its periods into this page yet.
- Ledger Desk is not a member of a customer's company by default, and support access by invitation is Claude's design; the logged support feature is built later (step 47).
