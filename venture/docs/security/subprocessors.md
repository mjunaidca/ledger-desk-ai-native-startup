# Companies that handle customer data for Ledger Desk

*Drafted by Claude, confirmed by the founder on 23 December 2026; the learning lines (step 43) were added by Claude on 24 December 2026. No firm is a customer yet. Each company's claims are its own, read on 23 December 2026 and not checked by us; the notes are in `step-33-security-and-compliance-as-product/evidence/supplier-pages-2026-12-23.md`. Not legal advice.*

## Used for every firm

All of Cloudflare's jobs below run on the live service. The numbers behind search and the privacy filter's container joined it on 23 December 2026, with made-up firms only.

| Company | What it does for us | What it sees | Terms and security pages |
| --- | --- | --- | --- |
| **Cloudflare** | Runs the service; keeps documents and conversations; turns voice notes into words; makes the numbers behind search; runs the container our privacy filter works in; passes model calls on through its AI Gateway | Everything that passes through the service. Its gateway is told to keep no copy of questions and answers | [Trust page](https://www.cloudflare.com/trust-hub/), [data processing terms](https://www.cloudflare.com/cloudflare-customer-dpa/), [Workers AI data use](https://developers.cloudflare.com/workers-ai/platform/data-usage/) |
| **Neon** (its parent is Databricks) | Runs the database | Books as we read them, case files, approvals, people's names and emails | [Compliance page](https://neon.com/docs/security/compliance), [data processing terms](https://neon.com/pdf/DPA.pdf) (opened, **not read**: the file's text could not be extracted) |
| **Anthropic** | The Claude models that read, match and draft | The lines, documents and messages needed for one piece of work | [Trust page](https://trust.anthropic.com/), [commercial terms](https://www.anthropic.com/legal/commercial-terms), [data processing terms](https://www.anthropic.com/legal/data-processing-addendum), [how long it keeps data](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data) |

**Learning from finished months (step 43, in the live service since 25 December 2026) adds no new company.** It adds this to what three of them see:

| Company | What it sees for learning |
| --- | --- |
| **Neon** | Keeps the words of the lines a reviewer placed, with personal details looked for and hidden first, the accounts chosen, the proposed and approved lessons, and the client's test cases as a person typed them |
| **Anthropic** | Once a week, for a client with three finished months: those words, with the details hidden, and the accounts. Claude Haiku 5.5 proposes lessons from at most the last 24 finished months. Claude Sonnet 5.5 checks each one against up to 30 lines from any finished month. It never gets the client's test cases |
| **Cloudflare** | Runs the weekly job, and keeps its IDs and counts, no line's words, for a few days. Its privacy filter container reads the words before they are hidden. Its model makes the numbers that match a line to an approved lesson, from words with the details hidden, and only for a client that has one |

## Only when a person chooses to use them

| Company | When | What it sees | Pages |
| --- | --- | --- | --- |
| **Meta (WhatsApp)** | A person links their number and writes to us there | The messages and files they send, and our answers | [Processing terms](https://www.whatsapp.com/legal/business-data-processing-terms) |
| **Telegram** | The same, on Telegram | The same | [Privacy page](https://telegram.org/privacy) |
| **Anthropic (Claude)** or **OpenAI (ChatGPT)** | A person connects Ledger Desk to their own account there | What our tools show in that chat, a suggestion from an approved lesson included. It is kept under that person's own account and settings, not ours | [Anthropic](https://trust.anthropic.com/), [OpenAI](https://trust.openai.com/) |

## Not on this list, and why

- **An address the firm's owner gives us** to be told when a month is ready, or one an AI app gives to follow a month. We send it which month changed and how. The firm or the app chooses who runs it, so we can't name them here.
- **The privacy filter (OpenAI's open model).** We run it ourselves in a container on Cloudflare, so nothing goes to OpenAI. Cloudflare, which hosts the container, is listed above.
- **Stripe (bills and payments), not used for any firm yet.** Step 37 built billing and it is switched off on the live service. Stripe has only seen made-up firms, in its test mode. Once billing is on, Stripe moves into the first table: it would see the firm's billing email, our code for the firm, the months charged and the amounts, and the card details the firm types on Stripe's own page. It would not see a client's name or books. Its [data processing terms](https://stripe.com/legal/dpa) are not read yet. *(Added by Claude on 23 December 2026, step 37.)*
- **Intuit (QuickBooks).** Ledger Desk does not connect to a client's QuickBooks today. If that changes, this page changes first.

## Not known yet

- Which country each company keeps our data in. We ask Cloudflare to run near the eastern United States, which does not say where files are kept.
- Whether we have accepted each company's data processing terms in the form a customer may ask for.
- Telegram's processing terms: none found on the pages opened.

## Assumed by Claude

- "Handles customer data" includes Cloudflare for everything, because all traffic passes through it.
- Learning needs no new reading of the companies' terms: the same companies do the same kind of work on the same kind of data.
- The pages were read by a helper agent. Each is opened again before this page is shown to a customer.
