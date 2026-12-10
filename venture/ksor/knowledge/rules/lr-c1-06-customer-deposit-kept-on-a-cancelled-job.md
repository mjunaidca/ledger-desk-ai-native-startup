---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C1.6 Customer deposit kept on a cancelled job"
description: "Ledger Desk Rulebook v1, section C1.6: Customer deposit kept on a cancelled job."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C1.6 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A job is cancelled and the client keeps all or part of the deposit under the contract.
- Class (A2): TC01 Revenue.
- Posting: Journal entry dated the cancellation date: Dr 22100 Customer deposits (customer and Project) / Cr 40600 Forfeited deposits and cancellation revenue (original Project).
- Evidence: The owner's written confirmation of the cancellation and its date, and the contract terms allowing the deposit to be kept.
- Exceptions and flags: No written confirmation of cancellation: no entry; the deposit stays in 22100 with a Question open to the owner, level information. Costs already incurred on the cancelled Project stay on it.
- Equation effect: Assets 0, Liabilities −, Equity + (revenue).
- Settings used: None.
- Basis: ASC 606 (consideration kept when the contract ends and no further performance is owed) `[VERIFY paragraph]`.
- Tax boundary: When a kept deposit is income for tax is the accountant's question.

---

*Source: Ledger Desk Rulebook v1, section C1.6, line 963, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C1.6 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
