---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C2.16 Overhead costs, prepaid items and security deposits"
description: "Ledger Desk Rulebook v1, section C2.16: Overhead costs, prepaid items and security deposits."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C2.16 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A bill, receipt or bank or card line for a cost of running the business not tied to a job, or a security deposit paid or returned.
- Class (A2): TC03 Overhead expense; TC12 Refund or credit for a security deposit returned (18100 is in the TC12 range, A3.2).
- Posting: Dr the 6xxxx account for the nature of the cost (60100 to 69400) / Cr 20000 Accounts payable, 21100 card or the bank account. A single cost covering future months at or above S17: Dr 13100 Prepaid insurance, 13200 Prepaid licenses and permits, 13300 Prepaid software and subscriptions or 13900 Other prepaid expenses (item named in the memo) instead, and the item is added to the prepaid register; Part D releases it month by month. Rent or utility deposit paid: Dr 18100 Security deposits paid. Deposit returned: Dr the bank account / Cr 18100. Deposit kept by the landlord or utility to settle charges: Dr the 6xxxx account for the charge / Cr 18100, from the landlord's or utility's statement.
- Evidence: The bill or receipt (A4.7); for a deposit, the lease or utility agreement and the statement or refund notice.
- Exceptions and flags: A charge that might be personal (A2.4): A2.3 step 5 and C3.3. Penalties and fines (69400): Question open to the accountant, level information. Business taxes billed to the business (69300) never include income, sales or payroll tax. No receipt: A4.8. Deposit returned for less than 18100 holds with no statement explaining the difference: Question open to the owner, level blocks the close.
- Equation effect: Liabilities + or Assets −, Equity − (expense); prepaid or deposit paid: Assets + with Liabilities + or Assets 0, Equity 0; deposit returned: Assets 0.
- Settings used: S11, S17.
- Basis: Bookkeeping convention under the accrual basis (prepaid expenses deferred and released over the period covered).
- Tax boundary: Deductibility of any cost (meals, penalties, mixed use) is the accountant's decision.

---

*Source: Ledger Desk Rulebook v1, section C2.16, line 1291, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C2.16 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
