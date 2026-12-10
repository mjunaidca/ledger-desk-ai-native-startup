---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C2.10 Payment to a supplier with no bill in the books"
description: "Ledger Desk Rulebook v1, section C2.10: Payment to a supplier with no bill in the books."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C2.10 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A bank or card payment to a supplier for which no matching bill has been entered.
- Class (A2): TC14 Unknown where the supplier bills the business on account; otherwise the class of what was bought. On clearance, the 14900 line is TC14 and the 20000 line takes the class of the bill.
- Posting: Supplier that bills on account (a bill from them entered within S39 before the payment date, or account terms known): Dr 14900 Pending: ask owner / Cr the bank account or 21100 card, with a Pending flag asking for the bill. When the bill arrives, it is entered under C2.8 and cleared by journal entry: Dr 20000 Accounts payable (supplier) / Cr 14900. Counter or card purchase from a supplier with no account: recorded from the receipt under C2.1, C2.2, C2.4 or C2.16, or under A4.8 if there is no receipt.
- Evidence: The bank or card line; then the bill.
- Exceptions and flags: Pending flag, level blocks the close (A4.1).
- Equation effect: Pending: Assets 0 (pending up, cash down), or Assets + and Liabilities + (card). Clearance: Assets −, Liabilities −.
- Settings used: S21, S27, S39.
- Basis: Bookkeeping convention.

---

*Source: Ledger Desk Rulebook v1, section C2.10, line 1228, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C2.10 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
