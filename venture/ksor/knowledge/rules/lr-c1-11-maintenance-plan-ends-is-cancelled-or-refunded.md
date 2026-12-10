---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C1.11 Maintenance plan ends, is cancelled or refunded"
description: "Ledger Desk Rulebook v1, section C1.11: Maintenance plan ends, is cancelled or refunded."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C1.11 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A plan reaches its end date with visits unused, or is cancelled with or without a refund.
- Class (A2): TC01 Revenue for the release to revenue; TC12 Refund or credit for any refund.
- Posting: Visits unused at the end date, or on a cancellation with no refund: journal entry Dr 22300 Maintenance plans: visits owed / Cr 40300 Maintenance plan revenue (plan Project) for the remaining balance. Refund: one form only, a QBO refund receipt to the customer on the plan Project, using the item "Maintenance plan" (B1.4, mapped to 22300), with the account the money leaves as its payment account: Dr 22300 / Cr the bank account (refund by check or bank transfer; for a check, the check number is entered on the refund receipt and no separate check form is entered), 21100 card (refund paid by the business card), or 14100 Processor clearing [processor] (refund to the customer's card through the processor). Where the client's edition does not accept 14100, or the 21100 card, as the account a refund receipt is paid from `[VERIFY]`: a journal entry dated the refund date, Dr 22300 Maintenance plans: visits owed (customer and plan Project named on the line) / Cr 14100 Processor clearing [processor] or 21100 card, whichever the money left. The 22300 line of a refund is a TC12 line; 22300 is in the TC12 range (A3.2).
- Evidence: The plan agreement (end date, refund terms) and, for a cancellation or refund, the owner's written instruction; for a refund, the check image, bank or card line, or processor refund line.
- Exceptions and flags: Refund above the plan's 22300 balance: the excess is a refund for work under C1.13, with a Question open to the owner, level blocks the close. The item "Maintenance plan" missing or mapped other than to 22300: C0.4. Plans with visits owed are listed at each month end (Part D). No non current account exists: the part of a plan running past twelve months from the balance sheet date is presented by the accountant at year end and recorded as a figure in the year end pack, with no entry (B2.2 note on 22300).
- Equation effect: Release: Assets 0, Liabilities −, Equity + (revenue). Refund from the bank account or 14100: Assets −, Liabilities − (22300), Equity 0. Refund on the card: Assets 0, Liabilities 0 (21100 up, 22300 down), Equity 0.
- Settings used: None.
- Basis: ASC 606 (release of unused visits when the customer's right lapses; recognizing breakage earlier in proportion to visits used is not applied) `[VERIFY breakage paragraphs]`.

---

*Source: Ledger Desk Rulebook v1, section C1.11, line 1016, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C1.11 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
