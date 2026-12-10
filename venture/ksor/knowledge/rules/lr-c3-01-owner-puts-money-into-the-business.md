---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C3.1 Owner puts money into the business"
description: "Ledger Desk Rulebook v1, section C3.1: Owner puts money into the business."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C3.1 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: Money received from an owner in S02 or from an owner's personal account in S02.
- Class (A2): TC07 Owner (A2.3 step 5; money in to a corporation follows 0.5.8). TC14 Unknown for a line posted to 14900: where S01 is blank (A2.3 step 5, exception (i)), or where the payer is not in S02 and no other step of A2.3 classes the receipt (A2.3 step 15). A TC07 line is never posted to 14900 (A2.3 step 5; A3.2 TC07 range).
- Posting: By S01: sole proprietor: Dr the bank account / Cr 30300 Owner's contributions. Partnership: Cr 31300 Partner contributions [partner]. Corporation, under 0.5.8: Cr 11800 Due from owner up to that owner's debit balance where S03 names 11800; any rest Cr 25300 Due to owner [name] with a Question open to the accountant, level needed before a filing, on whether it is paid in capital (32200 Additional paid in capital), a loan (27400 Loans from owner [name]) or a balance to be repaid (25300). A documented loan from an owner: Cr 27400 Loans from owner [name] only on the accountant's written direction.
- Evidence: The bank line and the owner's written confirmation that the money is the owner's (A4.7).
- Exceptions and flags: S01 blank, or the payer not in S02: Dr the bank account / Cr 14900 Pending: ask owner with a Pending flag (TC14), level blocks the close (A4.1). Owner money in is never revenue (A2.5.4). An owner repaying a specific personal charge: C3.3.
- Equation effect: Assets +, Equity + (owner contribution); or Assets +, Liabilities + (25300 or 27400); or Assets 0 (11800 reduced). Pending: Assets 0 (cash up, 14900 credited), Liabilities 0, Equity 0.
- Settings used: S01, S02, S03.
- Basis: Bookkeeping convention; ASC 505 (equity) `[VERIFY]`.
- Tax boundary: Whether money from a corporation's owner is capital or a loan is the accountant's decision.

---

*Source: Ledger Desk Rulebook v1, section C3.1, line 1316, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C3.1 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
