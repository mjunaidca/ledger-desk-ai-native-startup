---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C1.13 Refund or allowance to a customer for work"
description: "Ledger Desk Rulebook v1, section C1.13: Refund or allowance to a customer for work."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C1.13 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: The client refunds money or allows a credit for work or goods invoiced (complaint, price reduction, goods returned).
- Class (A2): TC12 Refund or credit for the 49100 line and the 11000 lines; TC10 Tax collected for any tax share.
- Posting: Credit: QBO credit memo to the customer, dated in the open month, on the original invoice's Project and linked to the original invoice, using only the item "Refund or allowance" (B1.4, mapped to 49100); a client sales item is never used on it (B1.4.3): Dr 49100 Returns and allowances (original Project) / Cr 11000 Accounts receivable (customer). Where the original invoice is still open, the credit memo is applied to it. Tax share (B1.4.4): each credit memo line copies the taxable or not taxable mark of the original invoice line it credits, and the tax is the figure QBO's sales tax setting computes on the credit memo: Dr 24100 Sales tax payable [agency]. `[VERIFY]` that the client's edition lets a credit memo line be marked taxable or not taxable line by line under automated sales tax; where it does not, a credit memo crediting a taxed invoice waits for the accountant's written tax figure, with a Question open to the accountant, level blocks the close, and no item is added to work around it (B1.4.4). Money returned: a QBO check (from the bank account) or expense (paid from 21100 card) whose payee is the customer, with one line Dr 11000 Accounts receivable (customer) / Cr the bank account or 21100 card, then a receive payment of zero that applies the credit memo against that check or expense (A1.2.4 item 1) `[VERIFY]` the linking in the client's edition. Money returned to the customer's card through a processor: an expense paid from 14100 Processor clearing [processor] with the same 11000 line, linked the same way; where the edition does not accept 14100 as the payment account of an expense `[VERIFY]`, a journal entry Dr 11000 Accounts receivable (customer named on the line) / Cr 14100, linked the same way. A refund receipt is not used under this rule, because it posts through items and never changes 11000 (A1.2.4 item 1).
- Evidence: The owner's written approval of the refund or allowance, the original invoice, the credit memo and the refund payment evidence.
- Exceptions and flags: A refund is never an expense and is never posted to the original revenue account directly. The item "Refund or allowance" missing or mapped other than to 49100: C0.4. Tax share: the AI never overrides a tax figure QBO computes, never sets a line's taxable mark on any basis other than the original invoice line it credits (B1.4.4), and never marks a line taxable that the original invoice did not tax. Full credit of a taxed invoice line: the tax on the credit memo must equal the tax on that line of the original invoice; if it does not, the credit memo is not saved and a Question open to the reviewer, level blocks the close. Part credit of a taxed invoice line: where S32 states how a part credit of a taxed line is taxed, the credit memo follows that instruction; where S32 does not, it is saved with the tax QBO computes, with a Question open to the accountant, level needed before a filing (S32, "When blank"). Refund with no identifiable original invoice: Question open to the owner, level blocks the close; posted to 14900 Pending: ask owner if money has left the bank. Money returned above the customer's credit: C1.14.
- Equation effect: Credit memo applied to an open invoice: Assets − (receivable reduced), Liabilities − (tax share) or 0, Equity − (contra revenue). Credit memo on a paid invoice, then money returned: Assets − (cash; the check or expense clears the customer credit the credit memo created), Liabilities − (tax share) or 0, Equity − (contra revenue).
- Settings used: S32.
- Basis: ASC 606 (refunds and price concessions reduce revenue).
- Tax boundary: The sales tax effect of a refund follows the accountant's instruction (S32); the AI copies only the taxable mark of the original invoice line (B1.4.4), which repeats the decision already made on that invoice and is not a new tax decision, and never decides a tax share on a part credit.

---

*Source: Ledger Desk Rulebook v1, section C1.13, line 1036, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C1.13 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
