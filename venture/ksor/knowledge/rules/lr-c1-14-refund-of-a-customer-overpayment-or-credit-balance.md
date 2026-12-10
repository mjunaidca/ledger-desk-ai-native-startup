---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C1.14 Refund of a customer overpayment or credit balance"
description: "Ledger Desk Rulebook v1, section C1.14: Refund of a customer overpayment or credit balance."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C1.14 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: The client returns money a customer paid in excess of invoices (a credit balance on the customer).
- Class (A2): TC12 Refund or credit.
- Posting: A QBO check (from the bank account) or expense (paid from 21100 card) whose payee is the customer, with one line Dr 11000 Accounts receivable (customer) / Cr the bank account or 21100 card, then a receive payment of zero that applies the customer's credit (the unapplied payment or credit memo) against that check or expense (A1.2.4 item 1) `[VERIFY]` the linking in the client's edition. Refund to the customer's card through a processor: as C1.13 (expense paid from 14100 Processor clearing [processor], or the journal entry naming the customer where the edition does not accept 14100). A refund receipt is not used.
- Evidence: The refund payment evidence and the owner's written instruction.
- Exceptions and flags: Refund above the customer's credit balance: Question open to the owner, level blocks the close. No revenue changes. A deposit refund follows C1.5.
- Equation effect: Assets − (cash down), Liabilities 0, Equity 0; the customer's credit balance on 11000 is cleared.
- Settings used: None.
- Basis: Bookkeeping convention (return of money not owed to the business).

---

*Source: Ledger Desk Rulebook v1, section C1.14, line 1047, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C1.14 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
