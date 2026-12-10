---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C4.6 Customer card chargeback"
description: "Ledger Desk Rulebook v1, section C4.6: Customer card chargeback."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C4.6 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: The processor's report shows a customer dispute that reverses a card payment.
- Class (A2): TC01 Revenue (receivable reopened); TC03 Overhead expense (chargeback fee).
- Posting: Invoice to the customer using the item "Chargeback [processor]" (B1.4, mapped to that processor's 14100): Dr 11000 Accounts receivable (customer, original Project) / Cr 14100 Processor clearing [processor]. Chargeback fee: Dr 60300 Card processing fees / Cr 14100. Dispute won: receive payment into 14100 against the reopened invoice.
- Evidence: The processor's dispute notice and report.
- Exceptions and flags: Revenue does not change. Question open to the owner, level information, on whether to contest. Dispute lost and the owner stops collection: C1.20. No "Chargeback" item exists for that processor: C0.4.
- Equation effect: Reopen: Assets 0. Fee: Assets −, Equity − (expense).
- Settings used: S14.
- Basis: Bookkeeping convention.

---

*Source: Ledger Desk Rulebook v1, section C4.6, line 1477, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C4.6 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
