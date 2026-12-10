---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C1.21 Payment received on a balance written off"
description: "Ledger Desk Rulebook v1, section C1.21: Payment received on a balance written off."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C1.21 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A customer pays all or part of a balance written off under C1.20.
- Class (A2): TC01 Revenue for the receivable and payment lines; TC03 Overhead expense for the line crediting 69100 or 11200.
- Posting: Dated the payment date. First, an invoice on the Project the balance was written off from, using the recovery item that must match the write off item used on the C1.20 credit memo (B1.4.2): "Bad debt recovered against allowance" (B1.4, mapped to 11200) where the write off used "Bad debt written off against allowance"; "Bad debt recovered" (B1.4, mapped to 69100) where the write off used "Bad debt written off": Dr 11000 Accounts receivable (customer) / Cr 11200 Allowance for credit losses or Cr 69100 Credit loss expense, for the amount received, never more than the amount written off. The 69100 line carries the Project of the receivable under the PT5 exception (A1.3); as in C1.20, it is shown in the separate credit loss column of the job profit figures and not added to job profit (Part D, D4.4 item 3). Then receive payment against that invoice under C1.2: Dr 14000 Undeposited Funds, 14100 Processor clearing [processor] or the bank account / Cr 11000. Revenue is never credited (B1.4.2).
- Evidence: The payment evidence (A4.7), the C1.20 credit memo, and the customer's remittance or the owner's written confirmation that the payment is for the written off balance.
- Exceptions and flags: Payment above the amount written off: the excess follows C1.2 as a customer credit. Payment that cannot be linked to a written off balance: C1.2. A payment through a collection agency that deducts a fee: no Part B account exists for the fee; C0.7 applies and the receipt goes to 14900 Pending: ask owner. Write off that included a tax share: Question open to the accountant, level needed before a filing; the AI does not change 24100. Write off in a fiscal year the accountant has finalized: posted in the open month as a new event (not a correction under A1.4.4), with a Question open to the accountant, level information.
- Equation effect: Reinstatement against 69100: Assets +, Liabilities 0, Equity + (credit loss expense reduced). Reinstatement against 11200: Assets 0 (receivable up, allowance up), Liabilities 0, Equity 0. Payment: Assets 0.
- Settings used: S14, S23.
- Basis: ASC 326 (recoveries of amounts previously written off) `[VERIFY paragraph]`.
- Tax boundary: The tax treatment of a recovered bad debt, including any sales tax relief claimed earlier, is the accountant's decision.

---

*Source: Ledger Desk Rulebook v1, section C1.21, line 1119, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C1.21 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
