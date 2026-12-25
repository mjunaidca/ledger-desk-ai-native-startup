# Payments: the evidence

**No customer has paid. No firm has agreed to a price.** So this folder holds no invoice. Step 37 asks for a redacted invoice here only "if a customer paid for real", and none has.

Written by Claude on 25 December 2026 from files already in the repository. Nothing here is new evidence.

## What exists instead: test payments only

Every row is **a test**: Stripe's test mode, two made-up firms, Stripe's published test card, no real money.

| Date | What | Amount (test) | Where it is |
| --- | --- | --- | --- |
| 23 December 2026 | TEST. Stripe made one bill for each made-up firm | $64.50 and $25.00 | [stripe-test-mode-run.txt](../../../step-37-get-paid/evidence/stripe-test-mode-run.txt), 14.0 s |
| 23 December 2026 | TEST. The first bill paid on Stripe's page with a test card | not stated in the run file | the same file, 543.4 s; [the paid bill](../../../step-37-get-paid/evidence/screens/stripe-bill-paid.jpg) |
| 23 December 2026 | TEST. One month disputed and upheld, kept by Stripe as credit | $39.50 | the same file, 547.3 s |
| 23 December 2026 | TEST. The next bill paid from that credit, $2.50 of credit left | $37.00 | the same file, 553.2 s |

## Not done yet

- A real payment, a signed order form or a letter of intent. There is none.
- Stripe's own message (the webhook) reaching staging. The steps are in [step 37's webhook folder](../../../step-37-get-paid/evidence/webhook/README.md); they have not been run.
- Billing switched on. It is off on staging and on production ([staging-release.txt](../../../step-37-get-paid/evidence/staging-release.txt)).

## When a firm does pay

Put the invoice here as `YYYY-MM-invoice-NN.pdf` (or `.png`), with the firm's name, address, email, the people's names, the card's last digits and any tax number covered. Keep the date, the amount, the currency, what was charged for and the word "paid". Add one row to the table above without the word TEST. A test payment never goes in that row.

## Assumed by Claude

- Which of the two test bills was paid by card is not written in the run file, so no amount is given for that row.
- An empty folder with this page meets the step's "if a customer paid for real" line, because the condition is not met.
