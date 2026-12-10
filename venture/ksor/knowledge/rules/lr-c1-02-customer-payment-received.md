---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C1.2 Customer payment received"
description: "Ledger Desk Rulebook v1, section C1.2: Customer payment received."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C1.2 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A customer pays an invoice by check, cash, card, bank transfer or a payment app.
- Class (A2): TC01 Revenue.
- Posting: QBO receive payment applied to the invoice it pays: Dr 14000 Undeposited Funds (check or cash, C4.1), Dr 14100 Processor clearing [processor] (card or processor app, C4.4), or Dr the bank account (bank transfer received directly) / Cr 11000 Accounts receivable (customer).
- Evidence: Check image, remittance, processor report line or cash receipt (A4.7).
- Exceptions and flags: Payment that names no invoice and matches no single open invoice of that customer by amount: post the receive payment as an unapplied credit to the customer (Cr 11000) and open a Question open to the owner, level blocks the close; never apply it to an invoice by guess. Payment above the invoice: apply to the invoice; the excess stays as a customer credit with a Question open to the owner, level information (refund under C1.14 or apply to a later invoice on the owner's word). Payment below the invoice: apply as paid; the remainder stays open; Question open to the owner, level information, if the customer's remittance says the shortfall is disputed. QBO "Unapplied Cash Payment Income" must show nothing (B2.4.1). Payment from a customer financing company or a rebate payer: C1.19. Payment on a balance written off: C1.21.
- Equation effect: Assets 0 (cash side up, receivable down), Liabilities 0, Equity 0.
- Settings used: S14, S23.
- Basis: ASC 606 (settlement of a receivable); bookkeeping convention for the QBO form.

---

*Source: Ledger Desk Rulebook v1, section C1.2, line 921, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C1.2 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
