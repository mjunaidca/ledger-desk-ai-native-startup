# Data protection: personal details and the AI

*For a buyer's security lead. Drafted by Claude, 24 December 2026, from [our measurements](../../product/docs/privacy-filter-eval.md).*

## What happens

Before words that a person types reach the AI model, two checks look for personal details and replace them with a mark:

1. **Plain rules** for fixed shapes: phones, emails, account and card numbers.
2. **OpenAI's Privacy Filter**, an open model that **runs beside our own service**, so your text is not sent to OpenAI for this. It looks for addresses, passwords and similar.

If the check doesn't answer, the message is refused. Nothing goes round it.

## How well it works

| Test, made-up texts | Found |
| --- | --- |
| Texts the settings were tuned on | 40 of 43 (93%) |
| **30 new texts** | **15 of 19 (79%)**. Our own target is 90% |

On the new texts every phone, email and account number was found. **Three of five addresses were missed.**

## What it does not do

- **Names of people are not hidden.** In testing it missed too many, and bookkeeping needs to know who was paid.
- **Photos, PDFs and the books themselves are not covered.** The AI sees what is in them.
- It is one measured layer. **It is not anonymization and not a guarantee.** Two dozen details in a test is a small number.

So plan as if the AI provider may see any detail in your client's records.

## What protects the rest

- Anthropic's own pages say it doesn't train on what is sent through its business API by default, and deletes it within 30 days, with exceptions. We rely on those pages; our contract with them is their standard one.
- One firm's data is never used for another firm.
- Our own logs hold IDs, not questions or answers.
- Ask your people to leave out details the books don't need, such as Social Security numbers.

## Assumed by Claude

- "Not sent to OpenAI" rests on the filter running in our own container (step 31's design).
- Whether personal details in photos and PDFs need more for your profession is a question for your adviser.
