---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "B1.4 Standard item list"
description: "Ledger Desk Rulebook v1, section B1.4: Standard item list."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section B1.4 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
B1.4.1 **Why items are fixed.** QBO invoices, sales receipts, credit memos and refund receipts post only through product or service items, and each item posts to the one account it is mapped to (A1.2.5). The items below are created at setup by Ledger Desk, mapped exactly as shown, and approved by the reviewer. The AI preparer never creates, edits or remaps an item. `[VERIFY]` that the client's QBO edition lets an item map to a bank, other current asset, liability and equity account; where it does not, the mapping is a Question open to the reviewer, level blocks the close, and no substitute is chosen by the AI.

| Item | Mapped account | Used for |
|---|---|---|
| Customer deposit | 22100 Customer deposits | Deposit received on an accepted estimate or contract; deposit refunded |
| Deposit applied | 22100 Customer deposits | Negative line on the invoice applying a deposit |
| Retainage held | 11100 Retainage receivable | Negative line on a progress invoice for the part held back |
| Retainage billed | 11100 Retainage receivable | Invoice releasing retainage, with no revenue line |
| Maintenance plan | 22300 Maintenance plans: visits owed | Plan price received or refunded |
| Refund or allowance | 49100 Returns and allowances | Credit memo line for a refund or allowance for work or goods invoiced, issued on the original invoice's Project and linked to that invoice (C1.13). The only item used for a refund or allowance for work. Each line's taxable mark copies the original invoice line it credits (B1.4.4) |
| Returned check [bank, last four] | The bank account the check was deposited to | Invoice reopening a receivable for a customer check returned unpaid; one item per bank account in S10 |
| Chargeback [processor] | 14100 Processor clearing [processor] | Invoice reopening a receivable for a card chargeback; one item per processor in S14 |
| Financing fee | 49200 Discounts given | Credit memo for the fee or discount a consumer financing company deducts |
| Asset sale | 70200 Gain or loss on disposal of fixed assets | Invoice for the sale of a fixed asset |
| Bad debt written off | 69100 Credit loss expense | Credit memo writing off a customer balance where the accountant's written direction (Part C, C1.20) does not apply it against the allowance |
| Bad debt written off against allowance | 11200 Allowance for credit losses | Credit memo writing off a customer balance where the accountant's written direction (C1.20) applies it against the allowance |
| Bad debt recovered | 69100 Credit loss expense | Invoice reinstating a balance written off with "Bad debt written off", before the customer's payment is received against it (C1.21) |
| Bad debt recovered against allowance | 11200 Allowance for credit losses | Invoice reinstating a balance written off with "Bad debt written off against allowance", before the customer's payment is received against it (C1.21) |
| Opening balance | 39000 Opening Balance Equity | Open customer invoices entered at take on (TC15); 39000 is then cleared under B3.1 |

B1.4.2 **Bad debt written off and recovered.** Each write off item and each recovery item posts to one account only, so there are two of each. The accountant's written direction under C1.20 decides which write off item is used; the AI never chooses between them. A payment received on a balance that was written off is recorded by first reinstating the receivable with the recovery item that matches the write off item used (crediting the account debited at write off), then receiving the payment against that invoice (C1.21). Revenue is never credited. Each write off and recovery is issued on the Project that holds the receivable; the 69100 line it creates may carry that Project under A1.3 PT5.

B1.4.3 **The client's own sales items.** Every other sales item in the client's product and service list is mapped to one account in 40100 to 40700 (or its B4 sub account) by line of work. Where an item also has a purchase side, it is mapped to an account in 51100 to 58100. A client sales item is never used on a credit memo for a refund or allowance for work; that credit memo uses the item "Refund or allowance" only, so the original revenue account is never debited directly. The reviewer checks the item list at setup and at each close; an item mapped to any other account is a Question open to the reviewer, level blocks the close, and is not used until corrected by Ledger Desk.

B1.4.4 **Tax mark on a "Refund or allowance" line.** There is one "Refund or allowance" item, not a taxable and a not taxable pair. Its taxable or not taxable mark is set on each credit memo line, and the line copies the mark of the original invoice line it credits; the AI never chooses the mark on any other basis, and QBO computes the tax. Copying the mark repeats the decision already made on the original invoice under S32 and is not a new tax decision (0.4.1). The tests on the tax figure for a full or part credit, and the flags, are in C1.13. `[VERIFY]` that the client's QBO edition lets a credit memo line be marked taxable or not taxable line by line under automated sales tax; where it does not, every refund or allowance credit memo on a taxed invoice waits for the accountant's written tax figure, with a Question open to the accountant, level blocks the close (C1.13), and no item is added to work around it.

---

*Source: Ledger Desk Rulebook v1, section B1.4, line 561, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section B1.4 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
