---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C3.2 Owner takes money out"
description: "Ledger Desk Rulebook v1, section C3.2: Owner takes money out."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C3.2 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: Money paid to an owner or an owner's personal account in S02, or an owner's personal income tax paid from the business.
- Class (A2): TC07 Owner (A2.3 step 5). A payment to a corporation owner in S02 who is also on the payroll, made outside the provider, is not classed at A2.3 step 4 and reaches step 5 like any other owner payment. TC14 Unknown for a line posted to 14900: where S01 is blank (A2.3 step 5, exception (i)), or where S01 is corporation, the amount would be posted to the S03 account and S03 is blank (A2.3 step 5, exception (ii)). A TC07 line is never posted to 14900 (A2.3 step 5; A3.2 TC07 range).
- Posting: By S01: sole proprietor: Dr 30200 Owner's draw / Cr the bank account. Partnership: Dr 31200 Partner draws [partner]. A partner's fixed payment for work: Dr 31200 with a Question open to the accountant, level needed before a filing, until the accountant directs. Corporation: wages only through the payroll report (C3.7, 61300 Owner wages); any other amount: Dr the S03 account (32300 Distributions to shareholders or 11800 Due from owner); S03 blank: Dr 14900 Pending: ask owner with a Pending flag (TC14, A2.3 step 5, exception (ii)) and a Question open to the accountant, level blocks the close, asking for S03 to be set.
- Evidence: The bank line, and the owner's written confirmation where A2.3 step 5 required a question.
- Exceptions and flags: S01 blank: Dr 14900 Pending: ask owner with a Pending flag (TC14, A2.3 step 5, exception (i)), level blocks the close (A4.1). Repayment of Due to owner is not a draw (C3.5). A corporation owner paid what the payment record itself calls wages outside the payroll provider (A2.3 step 4): Question open to the accountant, level blocks the close; posted to the S03 account meanwhile, or, where S03 is blank, to 14900 Pending: ask owner with a Pending flag (TC14, A2.3 step 5, exception (ii)).
- Equation effect: Assets −, Equity − (owner withdrawal); or Assets 0 (11800 or 14900 up, cash down).
- Settings used: S01, S02, S03.
- Basis: Bookkeeping convention; ASC 505 `[VERIFY]`.
- Tax boundary: A corporation owner's pay and other money taken out, and payments to partners for their work, are the accountant's decisions.

---

*Source: Ledger Desk Rulebook v1, section C3.2, line 1327, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C3.2 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
