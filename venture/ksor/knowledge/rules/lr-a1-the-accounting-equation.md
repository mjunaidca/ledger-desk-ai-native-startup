---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "A1 The accounting equation"
description: "Ledger Desk Rulebook v1, section A1: The accounting equation."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section A1 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
#### A1.1 The equation

A1.1.1 At every moment, for every client:

**Assets = Liabilities + Equity**

A1.1.2 Equity is made up of: owner contributions (capital, contributions or stock, by entity type), plus retained earnings at the start of the fiscal year, plus revenue for the period, minus expenses for the period, minus owner withdrawals (draws or distributions). Revenue increases equity; expenses decrease it. Revenue and expense accounts (4xxxx to 7xxxx) are therefore equity accounts measured for the period, and QBO moves their net total into 33000 Retained Earnings at each fiscal year end.

A1.1.3 Every event changes at least two accounts so that the equation still holds. An entry that would leave the equation out of balance is never saved.

#### A1.2 Double entry

A1.2.1 Every entry has total debits equal to total credits.

A1.2.2 Debits increase assets and expenses and decrease liabilities, equity and revenue. Credits do the opposite. Each Part B account states its normal balance.

A1.2.3 A QBO form posts a double entry automatically. The forms are: invoice, bill, supplier credit, expense, check, bank deposit, credit card credit, receive payment, bill payment, sales receipt, credit memo, refund receipt, transfer, journal entry, and, in the QBO sales tax center, the sales tax payment (record payment) and the sales tax adjustment `[VERIFY]` the sales tax center form names in the client's edition. The posting test applies to the double entry the form will create, not only to what is typed on the form.

A1.2.4 **Control accounts are posted only through their forms.**
1. 11000 Accounts receivable is changed only by: invoices; credit memos; receive payment; a check or expense whose payee is the customer, with one line to 11000, used only to pay out money owed to a customer from a credit memo or credit balance and linked to that credit by receive payment `[VERIFY]` that the client's QBO edition links a check or expense to a customer credit this way; or a journal entry line that names the customer. A refund receipt posts through items to the item's account and never changes 11000.
2. 20000 Accounts payable is changed only by: bills; supplier credits; bill payments; a bank deposit (into a bank account) or a credit card credit (on a 21100 card) whose line to 20000 names the supplier, used only to receive money a supplier pays out against a supplier credit already recorded, and linked to that supplier credit by a bill payment of zero that applies the one against the other `[VERIFY]` that the client's QBO edition accepts a 20000 line naming the supplier on a bank deposit and on a credit card credit, and links it to a supplier credit this way; or a journal entry line that names the supplier. A supplier refund that does not pay out a supplier credit already recorded never changes 20000; it is credited to the account of the original purchase line (C2.13). Where the link cannot be made, the Part C supplier refund rule (C2.13) states the path.
3. 14000 Undeposited Funds is changed only by receive payment, sales receipts and bank deposits.
This keeps the customer and supplier lists equal to the ledger.

A1.2.5 **QBO items.** A line on an invoice, sales receipt, credit memo or refund receipt posts to the single account its QBO product or service item is mapped to. The AI preparer uses only the items in the standard item list (B1.4) and the client's sales items mapped under B1.4, and never creates, edits or remaps an item. The posting test (A1.3) is applied to the account the item is mapped to.

#### A1.3 Posting test

Every entry must pass all of these tests before it is saved. If any test fails, the entry is not saved and the action in the last column applies.

| Test | Pass condition | If it fails |
|---|---|---|
| PT1 Balances | Total debits equal total credits to the cent | Do not save; correct the entry |
| PT2 Account exists | Every line uses an active account that is in Part B or in the client's approved extension log (B4) | Do not save; open a Question open to the reviewer, level blocks the close; never create an account |
| PT3 One class per line | Every line carries exactly one class from A2.2, assigned by the decision order (A2.3) | Do not save; run the decision order again; if no class fits, class TC14 Unknown |
| PT4 Account matches class | Every line's account is in a range A3 allows for that line's class, or the line is an accountant directed line under A3.2.2 | Do not save; reclassify within the allowed range or treat as TC14 Unknown |
| PT5 Job or overhead | Every 4xxxx and 5xxxx line names a QBO Project (B1.2), except accounts Part B marks "no job required"; every 6xxxx and 7xxxx line names no Project, with one exception: a 69100 Credit loss expense line created by a B1.4 bad debt item ("Bad debt written off" or "Bad debt recovered") on a customer credit memo or invoice may carry the Project that holds the receivable, so that the form applies to that Project's invoices. Overhead reports ignore Projects on 6xxxx lines `[VERIFY]` that QBO tags the item's 69100 line with the form's Project | Do not save; if the job is not known, use the holding project "Job not identified" (B1.2.5) and open a Question open to the owner, level blocks the close; never guess a job |
| PT6 Party | Every line on 11000, 20000, 22100, 11100 or 20100 names the customer or supplier; every line on 25300 or B2.3 equity accounts names the owner | Do not save; identify the party or treat as TC14 Unknown |
| PT7 Evidence | Evidence required by A4.7 is attached or linked, or a No document flag is opened | Save only with the flag opened |
| PT8 Period | The entry date is in an open month (A1.4) | Apply A1.4 |
| PT9 Not a duplicate | The match test (A2.3 step 1) found no existing entry for the same event | Do not save; match to the existing entry instead |
| PT10 Confidence | The AI's confidence (A2.6) is at or above S18 | Apply A2.6 |
| PT11 Equation effect stated | The entry record states its equation effect under 0.8.3, and the increase in Assets equals the increase in Liabilities plus the increase in Equity (each taken with its sign) | Do not save; restate the effect |

#### A1.4 Periods, dates and corrections

A1.4.1 Every entry is dated on the date of the event it records (document date for bills and invoices, transaction date for bank and card lines).

A1.4.2 If that date falls in a locked month, the entry is posted on the first day of the earliest open month with a memo note stating the original date and the locked month it belongs to. A locked month is never reopened by the AI preparer. The only reopening allowed is the reviewer controlled procedure in A1.4.6.

A1.4.3 A correction of an entry in a locked month is a new entry in the earliest open month that reverses the wrong lines and posts the right ones, with the note required by A1.4.2 and a reference to the entry corrected. The original entry is never edited or deleted.

A1.4.4 If the correction belongs to a fiscal year the accountant has finalized, it is posted only on the accountant's written direction, with a Question open to the accountant, level needed before a filing, meanwhile. Basis: ASC 250 governs error corrections in issued financial statements; monthly management books follow A1.4.3 and the accountant decides the year end treatment.

A1.4.5 Only the reviewer locks a month and only the reviewer moves the QBO closing date (set with a password), under Part D and A1.4.6.

A1.4.6 **Accountant's fiscal year end entries after the year end month is locked.** The accountant's written year end adjusting entries are posted dated the fiscal year end date (S04), not in the earliest open month, by this procedure and no other:
1. The reviewer records in the close file the reason and the accountant's document.
2. The reviewer moves the QBO closing date back to the day before the fiscal year end date.
3. The AI preparer posts only the accountant's entries, each dated the fiscal year end date, as given (0.4.4).
4. The reviewer checks each entry against the accountant's document.
5. The reviewer restores the closing date the same day.
6. Any other entry found posted while the closing date was moved back is reversed under A1.4.3.
Every step is logged in the close file with time and person (Part D). This procedure is used only for entries the accountant supplies in writing for a fiscal year end; every other late entry follows A1.4.2.

---

*Source: Ledger Desk Rulebook v1, section A1, line 206, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section A1 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
