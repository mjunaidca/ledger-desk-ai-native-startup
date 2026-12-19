# Rehearsal client: Copperleaf Supply, October 2026

> **Rehearsal with an AI-played client, not a pilot.** Copperleaf Supply is a fictional company. Everything in `october-2026/` and `answer-key.md` is **synthetic, made for the Ledger Desk rehearsal**: not Copperleaf's books and not anyone's real records. No real firm, client or person is in this folder.

Rehearsal firm 1 ("CA & CPA practice", played by AI from the founder's claude.ai project "CA & CPA Practice Expert") takes Copperleaf on as a client and closes its October 2026. Asked for in the founder's step 26 brief, item 6 (19 December 2026).

## Where Copperleaf comes from (credit)

`source/` is an unchanged copy of the `copperleaf/` folder of **[Put AI Workers to Work: The CCAO-F Bootcamp](https://github.com/panaversity/learn-ai-at-work/tree/main/copperleaf)** by Panaversity, at commit `25f015bb5c73b049c43e9952ed90ce25fe6c9bc8` (19 December 2026), under the MIT licence (`source/LICENSE`, "Copyright (c) 2026 Panaversity"). Its README says every company, person and figure in it is fictional, and its addresses use the reserved `example.com` and `example.net` domains. The copies were checked byte for byte against the originals (SHA-256) when copied. **Don't edit `source/`**: the originals' own rule. Its README's two pictures point to the bootcamp's `assets/` folder, which was not copied.

## What is made up, and how

`make-october.mjs` builds every file in `october-2026/` and `answer-key.md` from `source/invoices.csv`, `source/payments-week-44.csv` and `source/customers.csv`, plus made-up constants written out in the script. Run `node make-october.mjs --check` to prove the files are what it makes and that everything ties apart from the three planted breaks. Every CSV it writes starts with a `# Synthetic, made for the Ledger Desk rehearsal` line.

| File | What it is | From Copperleaf, or made up |
| --- | --- | --- |
| `chart-of-accounts.csv` | The client's chart, numbered and named from the approved rulebook (Part B) | Made up. Four accounts carry a **Flag** (below) |
| `opening-balances-2026-09-30.csv` | Balances at 30 September 2026 | Receivables from Copperleaf's invoices (assumption A1); the rest made up |
| `trial-balance.csv`, `ledger.csv`, `receivables.csv`, `payables.csv` | The books at 31 October 2026, in Ledger Desk's own simple export layout | Credit sales and customer receipts from Copperleaf's invoices and payments; the rest made up |
| `receivables-aging.csv`, `payables-aging.csv` | The same open items, invoice by invoice | As above |
| `bank-statement.csv`, `card-statement.csv`, `loan-statement.csv`, `processor-statement.csv`, `payroll-liabilities.csv`, `sales-tax-liability.csv`, `undeposited-items.csv` | The outside documents for the twelve reconciliations | Last week's 42 payments are on the bank statement exactly as Copperleaf's file shows them; everything else made up |
| `statements.csv` | One row per reconciliation: account, balance and reconciling items | Totals of the documents above |
| `pending-ask-owner.csv` | What sits in 14900 Pending: ask owner | Six of Copperleaf's own payments |
| `answer-key.md` | What the month should find. **Never upload it or show it to the AI-played client** | Computed |

### Assumptions (Claude's; say if any is wrong)

- **A1.** `invoices.csv` shows what was paid by 25 October, not when. A Paid invoice dated July or August was paid by 30 September; one dated September or October was paid in October, on its due date or 23 October if that is earlier.
- **A2.** The books apply a payment only to open invoices of the same payer that its reference names, never by guesswork (Copperleaf's policy 8.1); what is left goes to 14900 Pending: ask owner (rulebook A2.5.2).
- **A3.** Amounts are US dollars. Copperleaf's files give no currency; Ledger Desk's rulebook is written for QuickBooks Online in the US.
- **A4.** Copperleaf is a corporation (32100 Common stock). Its files don't say.
- **A5.** Most of Copperleaf's 600 customers pay when they order, so the made-up counter and card sales (762,480.00 in October) are far larger than the 30 credit customers' invoices (35,400.26).

### Flags for the expert (found while building, not decided)

The approved rulebook's chart is written for trades contractors. Copperleaf is a distributor. B4.1.6 bars any new base account without a rule change, so these four use the nearest account in the chart and say so in its Note column: 40500 for product sales, 51100 for cost of goods sold, 12100 for stock held for sale, and 61200 for all wages. A distributor client needs the expert's answer before it is a real engagement.

### What the generator's checks catch (broken on purpose, 19 December 2026)

Run in a scratch copy, each restored after:

| Break | Caught by |
| --- | --- |
| The bank transposition removed | "R01 differs by 0.00, expected 45.00" |
| A card line on the statement typed wrong | "the card statement's lines do not add up to its new balance" |
| The loan statement's interest line removed | "the loan statement's lines do not add up to its balance owed" |
| One ledger entry lost | "R01 differs by 190.00, expected 45.00" |
| Payments applied without checking the payer | **Not caught:** in Copperleaf's data every payment's payer is its invoice's customer, so this guard changes nothing here |

The books were also read once through Ledger Desk's existing export reader (`src/dsor/adapters/spreadsheet-export.ts`, simple layout, with the `#` line taken off): its trial balance tied to its own total and all 287 ledger lines read. That was a throwaway test, deleted after the run. The governed import (step 26, not built yet) will load these files.
