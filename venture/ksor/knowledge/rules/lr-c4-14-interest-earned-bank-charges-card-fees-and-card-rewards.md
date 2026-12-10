---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C4.14 Interest earned, bank charges, card fees and card rewards"
description: "Ledger Desk Rulebook v1, section C4.14: Interest earned, bank charges, card fees and card rewards."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C4.14 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A bank or card statement line for interest earned, a bank or card fee, interest charged on a card or overdraft, or a card reward or cash back credit.
- Class (A2): TC13 Other income and recoveries (interest earned); TC03 Overhead expense (fees); TC06 Financing (interest and late fees charged); TC12 Refund or credit (card rewards and cash back, A2.3 step 8).
- Posting: Interest earned: Dr the bank account / Cr 70100 Interest income. Bank charges and card annual fees: Dr 60200 Bank charges / Cr the bank or card account. Interest charged on a card or overdraft: Dr 71100 Interest expense; card late fee: Dr 71200 Late fees and finance charges / Cr the card or bank account. Card reward or cash back credit on a business card or account in S10: Dr 21100 card or the bank account / Cr 60200 Bank charges.
- Evidence: The bank or card statement line only (A4.7).
- Exceptions and flags: A reward redeemed as goods or a gift card rather than a credit to the account: Question open to the owner, level information, and no entry until the owner states its use. A credit on a card that reverses a specific purchase is a supplier refund (C2.13), not a reward.
- Equation effect: Interest earned: Assets +, Equity + (other income). Fees and interest: Assets − or Liabilities +, Equity − (expense). Rewards: Assets + or Liabilities −, Equity + (bank charges reduced).
- Settings used: S10.
- Basis: Bookkeeping convention.

---

*Source: Ledger Desk Rulebook v1, section C4.14, line 1558, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C4.14 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
