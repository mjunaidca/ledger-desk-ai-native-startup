# Claude listing package

*Drafted by Claude, confirmed by me on 24 December 2026. Rules and gaps: [rules.md](rules.md). Submitted on 25 December 2026, now in review ([screenshot](../../../../step-40-plugins-and-the-directories/evidence/claude-submission-2026-12-25.png)).*

## What goes in the form

| Field | Text |
| --- | --- |
| Name | Ledger Desk |
| One line (200 at most) | Prepare a client's month-end close with Claude. A reviewer at your firm approves and signs. |
| Description (2,000 at most) | See below |
| Categories | Financial Services; Productivity |
| Server address | `https://ledger-desk-prod.mr-junaid-ca.workers.dev/mcp` |
| Instructions | `https://ledger-desk-prod.mr-junaid-ca.workers.dev/how-it-works` |
| Privacy | `https://ledger-desk-prod.mr-junaid-ca.workers.dev/privacy` |
| Terms | `https://ledger-desk-prod.mr-junaid-ca.workers.dev/terms` |
| Support | `https://ledger-desk-prod.mr-junaid-ca.workers.dev/support`, which has a contact form |
| Icon | [`../../../plugin/.claude-plugin/icon.png`](../../../plugin/.claude-plugin/icon.png) |

**Description**

> Ledger Desk prepares a client's month-end close for an accounting firm. It compares the books with outside statements, drafts the entries that are missing and asks about what it can't settle.
>
> In Claude you can ask where each client's month stands, see what is waiting for a person, answer open questions and ask why a balance doesn't agree. Figures come from Ledger Desk's records, not from the chat.
>
> A person stays in charge. Ledger Desk never approves, posts or signs from the chat. A reviewer at the firm does that on Ledger Desk's own page, with a passkey.
>
> A new firm starts with a made-up client, so you can see a whole month without real books. Real books open after Ledger Desk has approved the firm.
>
> It doesn't give tax or legal advice, and it doesn't connect to QuickBooks today.

## Example prompts

1. "Add the second sample client."
2. "Which clients do I have, and what needs me?"
3. "Why don't the bank and the books agree?"
4. "How much was spent on fuel?"

## Screenshots to take (PNG, 1000 px wide or more, the answer only)

| | Prompt | What it shows |
| --- | --- | --- |
| 1 | "What needs me?" | The month screen with open items |
| 2 | "Show me the dashboard" | The dashboard for the made-up client |
| 3 | "Why don't the bank and the books agree?" | The explanation with its figures |

Take them on production, in a made-up firm, after the release.

## Privacy and data use, in short

From the [privacy page](../../../product/web/public/privacy.html) and the [list of companies that handle data](../../security/subprocessors.md): sign-in details, what is typed and answered, approvals and a record of who did what. Handled by Cloudflare, Neon and Anthropic. Not sold, no ads, not shared between firms.

## Test account

Only asked for by email, for "Verified" review. Use the reviewer account described in [the ChatGPT package](../chatgpt/listing.md#reviewer-account).

## Assumed by Claude

- The form was filled in on 24 December 2026 with this text, and again on 25 December, when it was submitted. "Ledger Desk" was given as the author and company name, because no company name was chosen.
- "No" to personal health data and to sponsored content, "We own the API", and "Read and write".
- "Doesn't connect to QuickBooks today" is worth saying in the listing, because a visitor may expect it.
