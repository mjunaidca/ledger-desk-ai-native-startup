---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C1.20 Customer balance not collectable"
description: "Ledger Desk Rulebook v1, section C1.20: Customer balance not collectable."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C1.20 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: The owner states in writing that collection of a customer balance has stopped.
- Class (A2): TC01 Revenue for the receivable line; TC03 Overhead expense for the write off line.
- Posting: Credit memo on the Project that holds the receivable, using the write off item the accountant's written direction names; the AI never chooses between the two items (B1.4.2). Where the direction applies the write off against the allowance: "Bad debt written off against allowance" (B1.4, mapped to 11200): Dr 11200 Allowance for credit losses. Where it does not: "Bad debt written off" (B1.4, mapped to 69100): Dr 69100 Credit loss expense. In both cases / Cr 11000 Accounts receivable (customer), for the full balance including any tax share. The 69100 line carries the Project of the receivable under the PT5 exception (A1.3). The Project on that line does not make it a job cost: job profit in the report pack is 4xxxx revenue less 5xxxx job cost, and any 69100 on the Project is shown in a separate column and not deducted (Part D, D4.4 item 3).
- Evidence: The owner's written statement and the accountant's written direction on which item (and so which account) to use.
- Exceptions and flags: The AI never writes off a balance on its own judgment or because of age; receivables past S25 are listed for the accountant's credit loss review (Part D). Until the accountant directs the item: Question open to the accountant, level blocks the close, and no entry. Tax share included in the write off: Question open to the accountant, level needed before a filing. A later payment on the balance: C1.21.
- Equation effect: Allowance: Assets 0 (receivable and contra asset both fall), Liabilities 0, Equity 0. Expense: Assets −, Equity − (expense).
- Settings used: S25.
- Basis: ASC 326 (credit losses; write off against the allowance where one exists).
- Tax boundary: Bad debt deduction and recovery of sales tax on bad debts are the accountant's decisions.

---

*Source: Ledger Desk Rulebook v1, section C1.20, line 1108, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C1.20 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
