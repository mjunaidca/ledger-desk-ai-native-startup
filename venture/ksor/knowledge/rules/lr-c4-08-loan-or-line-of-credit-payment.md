---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C4.8 Loan or line of credit payment"
description: "Ledger Desk Rulebook v1, section C4.8: Loan or line of credit payment."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C4.8 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A payment to a lender or line of credit in S10.
- Class (A2): TC06 Financing.
- Posting: Split from the lender's statement or the accountant's schedule: Dr the loan or line account (principal), Dr 71100 Interest expense (interest), Dr 71200 Late fees and finance charges (each late fee on its own line) / Cr the bank account.
- Evidence: The lender's statement or the accountant's schedule (A4.7).
- Exceptions and flags: Never one expense. No statement or schedule: the whole payment is posted to the loan account with a Question open to the owner, level blocks the close, for the statement; the interest is reclassified when it arrives. At each close the balance agrees with the lender's statement (Part D). A payoff from asset sale proceeds: same split.
- Equation effect: Assets −, Liabilities − (principal), Equity − (interest and fees).
- Settings used: S10.
- Basis: ASC 470 (debt); ASC 835 (interest) `[VERIFY]`.

---

*Source: Ledger Desk Rulebook v1, section C4.8, line 1497, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C4.8 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
