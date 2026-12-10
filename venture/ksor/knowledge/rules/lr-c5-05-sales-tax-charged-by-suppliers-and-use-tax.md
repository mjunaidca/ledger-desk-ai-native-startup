---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C5.5 Sales tax charged by suppliers and use tax"
description: "Ledger Desk Rulebook v1, section C5.5: Sales tax charged by suppliers and use tax."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C5.5 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A supplier bill or receipt showing tax, or a purchase on which no tax was charged.
- Class (A2): The class of the purchase line; TC11 Tax paid for a use tax line.
- Posting: Supplier tax: included in the cost of the line it relates to (C2.1, C2.2, C2.4, C2.16), unless S32 directs otherwise. Use tax: only an amount the accountant supplies in writing (0.4.4), recorded as a sales tax adjustment in the QBO sales tax center for the agency the accountant names, increasing that agency's liability, with the cost account the accountant names as the adjustment account: Dr that cost account / Cr 24100 Sales tax payable [agency] `[VERIFY]` the adjustment names and the account types it accepts in the client's edition. Where the named account requires a Project (A1.3 PT5) and the adjustment cannot carry one `[VERIFY]`, or where the edition has no such adjustment, the fallback in C5.0 applies (journal entry naming the Project where the edition permits; otherwise a Question open to the reviewer, level blocks the close, and nothing posted).
- Evidence: The bill or receipt; the accountant's written figure for use tax.
- Exceptions and flags: The AI never calculates use tax. Purchases with no tax charged are not flagged one by one; the accountant's S32 instruction governs any listing.
- Equation effect: Supplier tax: as the purchase. Use tax: Liabilities +, Equity − (cost).
- Settings used: S32.
- Basis: Bookkeeping convention (tax that is not recoverable is part of cost).
- Tax boundary: Resale exemptions, use tax and contractor tax status are the accountant's decisions.

---

*Source: Ledger Desk Rulebook v1, section C5.5, line 1630, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C5.5 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
