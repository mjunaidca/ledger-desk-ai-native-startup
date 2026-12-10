---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C4.7 Loan or line of credit proceeds"
description: "Ledger Desk Rulebook v1, section C4.7: Loan or line of credit proceeds."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C4.7 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: Money received from, or paid to a seller by, a lender or line of credit in S10 (including processor loans, insurance premium financing and government backed loans).
- Class (A2): TC06 Financing (TC04 for an asset line; TC03 for a prepaid premium line).
- Posting: Dr the bank account, or Dr the asset account (C2.4) where the lender pays the seller, or Dr 13100 Prepaid insurance for financed premiums / Cr 27100 Vehicle loan, 27200 Equipment loan, 27300 Other notes payable or 26100 Line of credit, for the full principal. A lender fee deducted from the proceeds: Dr 71200 Late fees and finance charges, as incurred, with the accountant free to reclassify.
- Evidence: The loan agreement and the lender's statement or funding notice.
- Exceptions and flags: Lender not in S10: Dr the bank account / Cr 14900 Pending: ask owner, with a Question open to the owner, level blocks the close, until S10 is updated. Loan proceeds are never revenue (A2.5.4). An owner loan: C3.1. Loan forgiveness or a government grant: Question open to the accountant, level blocks the close; the loan stays in full until the accountant directs. A financed premium is added to the prepaid register (C2.16).
- Equation effect: Assets +, Liabilities +, Equity 0 (Equity − for any fee).
- Settings used: S10.
- Basis: ASC 470 (debt at principal); the lender's fee is expensed as incurred for these management books `[VERIFY]` ASC 835-30, which presents debt issuance costs as a reduction of the debt; the accountant may reclassify at year end.

---

*Source: Ledger Desk Rulebook v1, section C4.7, line 1487, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C4.7 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
