---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C1.15 Bounced customer check"
description: "Ledger Desk Rulebook v1, section C1.15: Bounced customer check."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C1.15 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: The bank returns a customer check unpaid.
- Class (A2): TC01 Revenue for the reopened receivable; TC03 Overhead expense for the bank's charge.
- Posting: On the bank's return date, in the open month: a new invoice to the customer using the item "Returned check [bank, last four]" (B1.4) for the bank account the check was deposited to `[VERIFY QBO bounced check function as an alternative]`: Dr 11000 Accounts receivable (customer, original Project) / Cr the bank account. Bank's charge: Dr 60200 Bank charges / Cr the bank account. Fee charged to the customer, only under a standing instruction (0.6) from the owner that such fees are charged: Dr 11000 / Cr 40700 Fees charged to customers (original Project).
- Evidence: The bank's returned item notice and the bank statement line.
- Exceptions and flags: The original receive payment and deposit are never deleted or edited. Revenue does not change. Question open to the owner, level information, to collect. A check returned after its month is locked is recorded in the open month (A1.4.2). No "Returned check" item exists for that bank account: C0.4.
- Equation effect: Reopen: Assets 0 (receivable up, cash down), Liabilities 0, Equity 0. Bank charge: Assets −, Equity − (expense). Customer fee: Assets +, Equity + (revenue).
- Settings used: S10 (customer fee by standing instruction under 0.6).
- Basis: Bookkeeping convention; ASC 606 (revenue already earned is unaffected by failed collection).

---

*Source: Ledger Desk Rulebook v1, section C1.15, line 1057, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C1.15 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
