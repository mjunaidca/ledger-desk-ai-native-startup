---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C1.5 Customer deposit refunded"
description: "Ledger Desk Rulebook v1, section C1.5: Customer deposit refunded."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C1.5 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: The client returns all or part of a deposit held in 22100.
- Class (A2): TC12 Refund or credit (22100 is in the TC12 range, A3.2).
- Posting: One form only: a QBO refund receipt to the customer, on the Project that holds the deposit, using the item "Customer deposit" (B1.4, mapped to 22100), with the account the money leaves as its payment account: Dr 22100 Customer deposits (customer and Project) / Cr the bank account (refund by check or bank transfer; for a check, the check number is entered on the refund receipt and no separate check form is entered), 21100 card (refund paid by the business card), or 14100 Processor clearing [processor] (refund to the customer's card through the processor). A check, expense or credit memo is not used for a deposit refund. Where the client's edition does not accept 14100, or the 21100 card, as the account a refund receipt is paid from `[VERIFY]`: a journal entry dated the refund date, Dr 22100 Customer deposits (customer and Project named on the line) / Cr 14100 Processor clearing [processor] or 21100 card, whichever the money left.
- Evidence: The refund check image, bank or card line, or processor refund line, and the owner's written instruction to refund.
- Exceptions and flags: Refund above the deposit held: the excess is a refund for work under C1.13, with a Question open to the owner, level blocks the close, to confirm. A refund changes no revenue. Part refunded and part kept on a cancelled job: the kept part follows C1.6. The item "Customer deposit" missing or mapped other than to 22100: C0.4.
- Equation effect: Refund from the bank account or 14100: Assets − (bank or processor clearing), Liabilities − (deposit), Equity 0. Refund on the card: Assets 0, Liabilities 0 (21100 up, 22100 down), Equity 0.
- Settings used: None.
- Basis: ASC 606 (refund of consideration received before performance).

---

*Source: Ledger Desk Rulebook v1, section C1.5, line 953, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C1.5 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
