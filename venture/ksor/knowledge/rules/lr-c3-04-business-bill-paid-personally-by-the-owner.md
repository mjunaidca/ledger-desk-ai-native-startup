---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C3.4 Business bill paid personally by the owner"
description: "Ledger Desk Rulebook v1, section C3.4: Business bill paid personally by the owner."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C3.4 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: The owner pays a business cost from personal money and gives the receipt.
- Class (A2): The class of what was bought for the cost line (A2.1.4); TC07 Owner for the 25300 line; the 20000 line takes the class of the bill.
- Posting: Journal entry dated the payment date: Dr the account the cost belongs in (job cost on its Project, overhead, or asset) / Cr 25300 Due to owner [name]. Where the supplier is a subcontractor or any supplier tracked under C5.7, or the business has a bill from that supplier: enter the bill under C2.6 or C2.8, then journal entry Dr 20000 Accounts payable (supplier) / Cr 25300 Due to owner [name], so the supplier's payment record is complete.
- Evidence: The receipt, and the owner's written claim listing the items.
- Exceptions and flags: No receipt: No document; the cost is still recorded if the owner's claim states supplier, date, amount and purpose; otherwise Question open to the owner, level blocks the close, and nothing posted. Personal items in the claim are not recorded. Payment to a subcontractor made personally: Question open to the accountant, level needed before a filing (1099 tracking).
- Equation effect: Liabilities +, Equity − (expense) or Assets + (asset).
- Settings used: S02.
- Basis: Bookkeeping convention (the cost belongs to the business; the business owes the owner).

---

*Source: Ledger Desk Rulebook v1, section C3.4, line 1348, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C3.4 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
