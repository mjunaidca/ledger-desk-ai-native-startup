---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C1.7 Customer invoice with retainage held back"
description: "Ledger Desk Rulebook v1, section C1.7: Customer invoice with retainage held back."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C1.7 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A stage or progress invoice on a contract where the customer holds back part of each payment until a release condition is met.
- Class (A2): TC01 Revenue (TC10 for any tax line).
- Posting: On the invoice: Cr the revenue account for the full stage value (40100 or 40400, Project); a negative line using the item "Retainage held" (B1.4, mapped to 11100): Dr 11100 Retainage receivable (customer and Project) for the part held back; Dr 11000 Accounts receivable for the part due now.
- Evidence: The invoice and the contract clause stating the retainage percentage, release condition and expected release date.
- Exceptions and flags: Retainage percentage on the invoice differs from the contract: Question open to the owner, level blocks the close. The release condition and expected date are recorded on the Project; retainage receivable is listed by job with its condition and date at each month end (Part D). No non current account exists: any part due after twelve months is presented by the accountant at year end and recorded as a figure in the year end pack, with no entry (B2.1 note on 11100).
- Equation effect: Assets +, Liabilities + (only where there is a tax line), Equity + (revenue).
- Settings used: None.
- Basis: ASC 606 (the full stage is revenue when the work is performed; retainage conditional on completion may be presented as a contract asset, a presentation decision left to the accountant at year end) `[VERIFY]`.
- Tax boundary: When retainage is income for tax is the accountant's question.

---

*Source: Ledger Desk Rulebook v1, section C1.7, line 974, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C1.7 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
