---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C2.8 Supplier bill entered"
description: "Ledger Desk Rulebook v1, section C2.8: Supplier bill entered."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C2.8 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A supplier's bill is received.
- Class (A2): Each line by the decision order: TC02, TC03 or TC04; TC06 for a finance charge or late fee line (A2.3 step 6). The 20000 line takes the class of the line it pays.
- Posting: QBO bill, entered once, when received, dated the bill date: Dr the account for each line (C2.1, C2.2, C2.4, C2.16; a finance charge or late fee on 71200 Late fees and finance charges) / Cr 20000 Accounts payable (supplier). Each job line on its Project.
- Evidence: The supplier's bill.
- Exceptions and flags: The match test (A2.3 step 1) runs on the bill number and supplier before entry; a bill already in the books is not entered again. Bill date in a locked month: entered in the open month with the note under A1.4.2. Goods or services received, or work done by a supplier or subcontractor, with no bill at month end: listed, never estimated by the AI; Part D (D3.1) accrues to 25100 Accrued expenses, where at or above S17, only from a document showing the amount (delivery ticket, purchase order, quote, signed subcontract progress claim or supplier statement) or from the owner's written estimate stating supplier, work, Project and amount. This includes an item the business keeps delivered before its bill (TC04). When the bill arrives it is entered here in full; the Part D reversal removes the accrual.
- Equation effect: Liabilities +, Equity − (expense) or Assets + (stock, asset, prepaid).
- Settings used: S17, S22.
- Basis: Bookkeeping convention (accrual basis: costs recorded when incurred).

---

*Source: Ledger Desk Rulebook v1, section C2.8, line 1208, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C2.8 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
