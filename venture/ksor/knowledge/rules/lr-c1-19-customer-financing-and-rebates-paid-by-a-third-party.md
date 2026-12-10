---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C1.19 Customer financing and rebates paid by a third party"
description: "Ledger Desk Rulebook v1, section C1.19: Customer financing and rebates paid by a third party."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C1.19 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A customer pays all or part of an invoice through a consumer financing company arranged by the client, or assigns to the client a utility or manufacturer rebate that the rebate payer will pay to the client.
- Class (A2): TC01 Revenue.
- Posting: The invoice is for the full price to the customer (C1.1). Financing company payment, in this order, both dated the funding date: first, a credit memo to the customer on the invoice's Project using the item "Financing fee" (B1.4, mapped to 49200), for the fee or discount the funding statement shows, applied to the invoice: Dr 49200 Discounts given (Project) / Cr 11000 Accounts receivable (customer); then receive payment against the invoice for the net amount the funding statement shows: Dr the bank account (funds transferred) or Dr 14000 Undeposited Funds (check, C4.1) / Cr 11000 Accounts receivable (customer). The net amount must equal the bank line or the check to the cent. Rebate assigned: the rebate amount stays in 11000 under the customer and is cleared by receive payment when the rebate payer pays.
- Evidence: The financing company's funding statement (gross, fee, net) and the rebate assignment signed by the customer.
- Exceptions and flags: Net amount on the funding statement differs from the bank line or check: nothing posted; Question open to the owner, level blocks the close. Funding statement missing: No document; the amount received is applied to the invoice by receive payment and the rest of the invoice stays open until the statement shows the fee; the fee is never assumed and the net amount is never recorded as revenue (A2.5.3). Rebate refused or short paid by the payer: Question open to the owner, level blocks the close (the owner decides whether to bill the customer or allow the difference; an allowance follows C1.13).
- Equation effect: Fee credit memo: Assets − (receivable reduced), Liabilities 0, Equity − (contra revenue). Payment: Assets 0 (bank or undeposited funds up, receivable down).
- Settings used: S23 (where the financing company pays by check).
- Basis: ASC 606 (fees paid to a third party financing the customer's purchase treated as a reduction of the transaction price) `[VERIFY]`.
- Tax boundary: Sales tax on the rebated amount is the accountant's instruction (S32).

---

*Source: Ledger Desk Rulebook v1, section C1.19, line 1097, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C1.19 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
