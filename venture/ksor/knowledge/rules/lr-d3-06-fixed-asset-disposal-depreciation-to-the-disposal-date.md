---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D3.6 Fixed asset disposal: depreciation to the disposal date"
description: "Ledger Desk Rulebook v1, section D3.6: Fixed asset disposal: depreciation to the disposal date."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D3.6 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Recurrence: Non recurring. Reverses: no.
- Trigger: An asset in service in 15100 to 15600 was removed under C2.5 using the accumulated depreciation on the accountant's last schedule, and the accountant then supplies in writing the depreciation from that schedule to the disposal date. An asset in 15700 Land or 15900 Assets not yet in service carries no depreciation and never triggers this journal (C2.5).
- Class (A2): TC03 Overhead expense (68100 or 68200 line); TC05 Asset disposal (70200 line).
- Posting: Dr 68100 Depreciation expense (or 68200 Amortization expense for leasehold improvements) / Cr 70200 Gain or loss on disposal of fixed assets, for the accountant's figure. The asset and its accumulated depreciation have already left the books under C2.5, so the extra depreciation reduces the loss or increases the gain recorded there.
- Workpaper: C2.5 disposal entry; the accountant's figure.
- Evidence: The accountant's written figure, the bill of sale or disposal document, and the fixed asset register showing the asset removed.
- Exceptions and flags: The month end check confirms that every asset leaving the business in the month has a C2.5 entry and is off the register (R21); an asset found missing at a count or confirmation is a Question open to the owner, level blocks the close. Accountant's figure not received: the Question open to the accountant, level needed before a filing, opened under C2.5 stays open.
- Equation effect: Assets 0, Liabilities 0, Equity 0 (depreciation expense up, loss down or gain up by the same amount).
- Settings used: None.
- Basis: ASC 360 (depreciation to the date of disposal; gain or loss on derecognition) `[VERIFY paragraph]`. 70200 is kept in other income and expense for these management books (A3.1.3) `[VERIFY]` whether ASC 360 places it within operating income; if so, the accountant presents it there at year end.
- Tax boundary: Tax gain, recapture and trade in treatment are the accountant's decisions.

---

*Source: Ledger Desk Rulebook v1, section D3.6, line 1932, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D3.6 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
