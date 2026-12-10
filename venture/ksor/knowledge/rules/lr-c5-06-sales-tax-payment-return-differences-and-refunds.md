---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C5.6 Sales tax payment, return differences and refunds"
description: "Ledger Desk Rulebook v1, section C5.6: Sales tax payment, return differences and refunds."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C5.6 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A payment to a sales tax agency, or a refund or notice from one.
- Class (A2): TC11 Tax paid (including the 24100 line of a penalty or interest adjustment, and both lines of an entry clearing a 24100 difference: the 24100 line, and the accountant directed line opposite it, which the A3.2 TC11 range admits under A3.2.2 item 3); TC03 Overhead expense for a penalty line; TC06 Financing for an interest line.
- Posting: Payment: QBO sales tax center record payment for the agency and the return period, for the amount on the return filed (by the accountant or owner): Dr 24100 Sales tax payable [agency] / Cr the bank account `[VERIFY]` the form name in the client's edition. Penalty or interest charged with the return: a sales tax adjustment in the sales tax center for that agency and period that increases the liability, with 69400 Penalties and fines (penalty) or 71200 Late fees and finance charges (interest) as the adjustment account: Dr 69400 or 71200 / Cr 24100, paid within the same record payment. Penalty or interest the agency bills separately from a return: check or expense Dr 69400 or 71200 / Cr the bank account, with no 24100 line. Timely filing allowance kept, and any other difference between the return filed and the 24100 balance for the period: no entry; the difference stays in 24100 until the accountant's written direction, then a sales tax adjustment for that agency and period with the account the direction names as the adjustment account, as an accountant directed line under A3.2.2 item 3: Dr 24100 / Cr the directed account (allowance kept, or 24100 above the return), or Dr the directed account / Cr 24100 (24100 below the return). The 24100 line may not exceed the difference recorded in the Question open to the accountant for that agency and period. A direction that names no account, or names one for a different agency, period or amount, is not applied and the Question stays open at its level (A3.2.2); a direction naming an account not in Part B or the extension log follows C0.7 (B4.1.1). Refund: C4.13 (25500). Where the client's edition has no sales tax center form for the event: C5.0.
- Evidence: The return filed and the bank line, or the agency's notice; for a difference cleared, the accountant's written direction attached to the adjustment (A3.2.2; A4.7).
- Exceptions and flags: Ledger Desk never files a return (C5.0). Payment differs from the 24100 balance for the period: the difference stays in 24100 with a Question open to the accountant, level needed before a filing, recording the agency, period and amount; never moved to an expense or revenue account without the accountant's written direction. A timely filing allowance kept: same. The AI never chooses the directed account. Penalty or interest: Question open to the accountant, level information. Agency not identifiable: TC14 (A2.3 step 7).
- Equation effect: Payment: Assets −, Liabilities −, Equity 0. Penalty or interest: Liabilities + (adjustment) then Assets −, Liabilities − (payment), Equity −; or Assets −, Equity − (billed separately). Difference cleared: Liabilities + or −, Equity − or + (or, where the direction names a balance sheet account, Assets or Liabilities by the same amount, Equity 0).
- Settings used: S32.
- Basis: Bookkeeping convention.
- Tax boundary: The return and any difference are the accountant's; the AI records the cleared difference only to the account the accountant's written direction names.

---

*Source: Ledger Desk Rulebook v1, section C5.6, line 1641, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C5.6 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
