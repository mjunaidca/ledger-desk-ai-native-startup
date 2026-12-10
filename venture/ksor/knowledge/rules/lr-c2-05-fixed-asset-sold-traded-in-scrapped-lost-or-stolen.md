---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C2.5 Fixed asset sold, traded in, scrapped, lost or stolen"
description: "Ledger Desk Rulebook v1, section C2.5: Fixed asset sold, traded in, scrapped, lost or stolen."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C2.5 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: An asset on the fixed asset register, including one held in 15900 Assets not yet in service, leaves the business.
- Class (A2): TC05 Asset disposal (TC04 for a replacement asset line and its 20000 line; TC06 for any loan line).
- Posting: Proceeds: Dr the bank account, or Dr 11000 Accounts receivable through an invoice to the buyer's customer record (no Project) using the item "Asset sale" (B1.4, mapped to 70200) / Cr 70200 Gain or loss on disposal of fixed assets. Removal, on the disposal date: journal entry Dr the matching accumulated depreciation account (16100 to 16600) for the amount on the accountant's most recent schedule, where the asset's category has one (15700 Land and 15900 Assets not yet in service have none); Dr 70200 for the balance / Cr the asset account (15100 to 15900) for its cost. Trade in: Dr the new asset account at the full price / Cr 70200 for the trade in allowance; Cr the bank account, 20000 or the loan for the rest; then the removal entry for the old asset.
- Evidence: Bill of sale, trade in agreement, scrapping or police report, and the accountant's most recent depreciation schedule.
- Exceptions and flags: For an asset in service in 15100 to 15600: Question open to the accountant, level needed before a filing, for depreciation from the last schedule to the disposal date (posted by Part D from the accountant's figure). A loan secured on the asset and paid off from the proceeds follows C4.8. Insurance money for a lost or stolen asset follows C4.13. Proceeds are never revenue.
- Equation effect: Proceeds: Assets +, Equity + (gain). Removal: Assets − (net book value), Equity − (loss). Net: Assets + or −, Equity + or − (gain or loss).
- Settings used: None.
- Basis: ASC 360 (derecognition; gain or loss on disposal). 70200 is kept in other income and expense for these management books (A3.1.3) `[VERIFY]` whether ASC 360 places it within operating income; if so, the accountant presents it there at year end.
- Tax boundary: Tax gain, recapture and trade in treatment are the accountant's decisions.

---

*Source: Ledger Desk Rulebook v1, section C2.5, line 1176, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C2.5 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
