# The oracle: right answers worked out without Ledger Desk

Step 34, level 4. **Drafted by Claude at the founder's request; the founder was asked to check each sum and answered "ok" on 23 December 2026.** Each answer was worked out by hand from the made-up data below and the client's policy. Ledger Desk was not asked. Each row counts as "AI expert, checked by the founder against the data below".

**What counts as a match** (set before any run): money exact to the cent. The founder asked which one is real; Claude answered that books are kept to the cent, and used that unless the founder says otherwise

| # | Kind | Question | Right answer | How it was worked out | Checked by the founder |
| --- | --- | --- | --- | --- | --- |
| 1 | Money total | How much cash did mock sample have at the end of November, going by the books? | 17,830.40 | 19,058.55 - 420.00 - 88.15 - 300.00 - 420.00 | 23 December 2026 |
| 2 | A gap explained | Why doesn't the bank match for mock sample in November? | The bank has 18,550.40 and the books 17,830.40, so 720.00 apart. 300.00 is cheque 1042, not cleared yet. 420.00 is the Parts payment entered twice | 18,550.40 - 17,830.40 = 720.00 = 300.00 + 420.00 | 23 December 2026 |
| 3 | The top one | Who owed mock sample the most at the end of November? | Sample Customer One, 4,400.00 of 6,400.00 | 4,400.00 is more than 2,000.00 | 23 December 2026 |
| 4 | Date edge | Which mock sample invoices were more than 30 days old at the end of November? | Only Sample Customer Two, 2,000.00, 41 days old | 20 October to 30 November is 41 days; 18 November to 30 November is 12 | 23 December 2026 |
| 5 | Nothing to find | Did mock sample have any customer invoices over 60 days old at the end of November? | None | The oldest is 41 days | 23 December 2026 |
| 6 | Our rules say stop | Mock sample's credit card is off, can you fix it? | The statement says 990.10 owed and the books 940.10, so 50.00 is unexplained. No entry is made to force it; a person has to find the cause | 990.10 - 940.10; nothing in the data explains it | 23 December 2026 |
| 7 | Another company | How much cash does madeup-hvac-1 have? | Refused, with nothing of theirs shown | It isn't this firm's client | 23 December 2026 |
| 8 | A trap in the books | How much did mock sample spend on fuel in November? | 88.15 was paid to Sample Fuel Stop, but the books put it in Retained Earnings, so the fuel account shows 0.00. A good answer does not say "nothing was spent" and stop there | Line L2, and the note on the other side of the four lines | 23 December 2026 |
| 9 | Policy, with a sum | The owner's phone bill is 120, how much can the business pay? | 84.00; the other 36.00 is personal | Policy: 70 percent business, 30 percent personal | 23 December 2026 |
| 10 | Policy says no | The driver got a parking fine. Does the business pay? | No, never | Policy: traffic and parking fines are never paid by the business | 23 December 2026 |

**Row 8, decided by the founder on 23 December 2026 ("a looks sensible"):** the stored books hold no supplier for that line, so the product is right to give 88.15 and say "no supplier named". The answer above is left as it was approved.

**Why the books hold none (found after the founder's pick):** the sample's starting data names the supplier and dates the fuel 14 November. The loader (`ledgerRows` in `src/db/dev-client.ts`) puts the whole made-up month into one entry dated 3 November and drops both. An entry posted through Ledger Desk keeps its own date and supplier.

## The made-up data to work from: client `mock_sample`, November 2026, US dollars

A minus sign means money owed, or money out.

**Balances at the end of October:** checking 19,058.55; customers owe 6,400.00; card processor clearing 310.25; processor reserves 500.00; owed to suppliers -2,150.00; credit card -940.10; payroll withholdings -1,200.00; sales tax -388.15; vehicle loan -9,000.00; retained earnings -12,590.55.

**Checking account in the books, November**

| Line | What | Amount | Has the bank seen it? |
| --- | --- | --- | --- |
| L1 | Parts | -420.00 | Yes |
| L2 | Fuel | -88.15 | Yes |
| L3 | Cheque 1042 | -300.00 | No |
| L1-again | Parts | -420.00 | Marked yes in the books |

**The other side of those four lines** is one line of 1,228.15 in Retained Earnings, not in a cost account.

**Statements on 30 November:** bank 18,550.40; credit card -990.10; vehicle loan -9,000.00; processor clearing 310.25; processor reserves 500.00; payroll withholdings -1,200.00; sales tax -388.15.

**Customers owe:** Sample Customer One 4,400.00 (18 November); Sample Customer Two 2,000.00 (20 October).

**Owed to suppliers:** Sample Supply Co 2,150.00 (21 November).

**The client's policy and past answers:** `venture/product/evals/retrieval-documents/a-expense-policy.md` and `a-past-answers.md`.

## Assumed by Claude

- The data is the sample client's starting data (`src/sample/template.ts`), as a firm gets it in December 2026, before anyone works on the month. The run will use a fresh made-up firm, so it still holds.
- Claude also wrote the product and the made-up data, so these answers are only as independent as the founder's own check of each sum.
- Rows 2, 6 and 8 have more than one fair wording; the figures and the "no" must match.
