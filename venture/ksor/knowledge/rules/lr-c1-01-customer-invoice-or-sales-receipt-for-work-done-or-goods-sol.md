---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C1.1 Customer invoice or sales receipt for work done or goods sold"
description: "Ledger Desk Rulebook v1, section C1.1: Customer invoice or sales receipt for work done or goods sold."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C1.1 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: The client issues an invoice (progress, stage, final or service) or takes payment at the time of sale (sales receipt), in QBO or through a connected field service app.
- Class (A2): TC01 Revenue for the receivable, revenue and discount lines; TC10 Tax collected for any tax line.
- Posting: Invoice: Dr 11000 Accounts receivable (customer) / Cr the revenue account for the line of work: 40100 Installation and replacement revenue, 40200 Service and repair revenue, 40400 New construction and commercial contract revenue, or 40500 Equipment and parts sales without installation (each line on the job's Project; service and counter sales on the customer's standing service Project), through the client's sales items mapped under B1.4.3; Dr 49200 Discounts given for any discount shown on the invoice (same Project; QBO posts the invoice level discount to 49200 under B1.1.3); Cr 24100 Sales tax payable [agency] for a tax line exactly as shown on the invoice. Sales receipt: as the invoice, with Dr 14000 Undeposited Funds (cash or check), Dr 14100 Processor clearing [processor] (card) or Dr the bank account (direct transfer) in place of 11000.
- Evidence: The QBO invoice or sales receipt, plus the signed estimate, contract or change order for a contract job (A4.7). For service work, the completed work order from the field service app.
- Exceptions and flags: No signed estimate, contract or change order for a contract job: No document. Job or customer not identifiable: the invoice is not posted; Question open to the owner, level blocks the close (A2.6.3 applies if confidence is below S18). An invoice amount that differs from the signed contract or change order with no explanation: Question open to the owner, level blocks the close. A sales item mapped outside B1.4.3: the invoice is not saved; Question open to the reviewer, level blocks the close. The QBO invoice discount account is not 49200 Discounts given: B1.1.3 applies and no discount is entered until it is settled. The AI never adds, removes or changes a tax line (C5.4). Work done and not yet invoiced at month end, and billings that run ahead of or behind the work on a measured job, are handled by Part D (contract assets 11300 and contract liabilities 22200), never by changing an invoice.
- Equation effect: Assets +, Liabilities + (only where there is a tax line, otherwise 0), Equity + (revenue, less any discount).
- Settings used: S07, S18, S32.
- Basis: ASC 606 (revenue from contracts with customers; the invoice records the billing and the receivable; revenue for open contract jobs is trued up to performance in Part D).
- Tax boundary: Whether and how a sale is taxed is the accountant's decision (S32, C5.4). When revenue is income for tax is the accountant's decision.

---

*Source: Ledger Desk Rulebook v1, section C1.1, line 910, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C1.1 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
