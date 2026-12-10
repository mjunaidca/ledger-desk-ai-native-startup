---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C5.7 1099 tracking and Form W-9 collection"
description: "Ledger Desk Rulebook v1, section C5.7: 1099 tracking and Form W-9 collection."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C5.7 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: Each supplier who performs services for the business (each subcontractor and every other service supplier) and each landlord, whatever the tax classification on its Form W-9; and every calendar year end.
- Class (A2): None (recording mechanics; no entry).
- Posting: None. The supplier record is marked in QBO for 1099 tracking `[VERIFY QBO label]`, with the Form W-9 attached and the tax classification recorded on the record exactly as the Form W-9 states it. The AI never decides from the classification, or from anything else, whether a form is due, and never leaves a supplier off the list because of its classification. Each payment is recorded by its method so that a calendar year total per supplier can be split into direct payments (check, bank transfer, cash) and card or payment app payments. Amounts paid personally by the owner (C3.4) are included and noted. The list of totals for every tracked supplier, showing each supplier's Form W-9 classification, goes to the accountant in December and again in January. S20 is applied to the subcontractor part of the list only as the accountant has set it (blank: every subcontractor listed with totals); every other tracked supplier is listed in full.
- Evidence: Form W-9, payment records, and the year end list.
- Exceptions and flags: Form W-9 missing: Question open to the owner, level needed before a filing. Form 1099-K and other information forms the business receives are passed to the accountant unchanged; no entry.
- Equation effect: Assets 0, Liabilities 0, Equity 0 (no entry).
- Settings used: S20.
- Basis: Bookkeeping convention.
- Tax boundary: Who receives a 1099, any exemption that turns on a supplier's classification, and every filing are the accountant's decisions; marking a record for tracking is not a decision that a form is due.

---

*Source: Ledger Desk Rulebook v1, section C5.7, line 1652, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C5.7 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
