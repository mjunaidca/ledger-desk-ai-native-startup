---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C1.8 Customer retainage released and billed"
description: "Ledger Desk Rulebook v1, section C1.8: Customer retainage released and billed."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C1.8 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: The release condition for retainage held on a Project is met and the client bills it.
- Class (A2): TC01 Revenue.
- Posting: Invoice using the item "Retainage billed" (B1.4, mapped to 11100): Dr 11000 Accounts receivable / Cr 11100 Retainage receivable (customer and Project). No revenue line.
- Evidence: The invoice and evidence the release condition was met (final inspection, completion certificate or the customer's written release).
- Exceptions and flags: Amount billed differs from the retainage held on the Project: Question open to the owner, level blocks the close. Retainage held past its expected release date: listed at the close with a Question open to the owner, level information.
- Equation effect: Assets 0, Liabilities 0, Equity 0.
- Settings used: None.
- Basis: ASC 606 (a conditional right becomes an unconditional receivable).

---

*Source: Ledger Desk Rulebook v1, section C1.8, line 985, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C1.8 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
