---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C2.4 Equipment and small items the business keeps"
description: "Ledger Desk Rulebook v1, section C2.4: Equipment and small items the business keeps."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C2.4 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: The business buys, or pays a deposit on, a vehicle, tool, machine, computer, furniture or improvement it keeps for its own use for more than one year.
- Class (A2): TC04 Asset acquisition (cost above S16, or any cost where S16 is blank); TC03 Overhead expense (at or under S16); TC06 Financing for a loan line.
- Posting: Above S16: Dr 15100 Vehicles, 15200 Tools, machinery and equipment, 15300 Computers and office equipment, 15400 Furniture and fixtures, 15500 Leasehold improvements, 15600 Buildings or 15700 Land, or 15900 Assets not yet in service until it is in use / Cr 20000 Accounts payable, 21100 card, the bank account, or the loan (C4.7). Cost includes the price, tax charged, delivery and setup; it excludes interest and loan fees. At or under S16: Dr 64100 Small tools expense / Cr the same. Deposit before delivery: Dr 13700 Supplier deposits paid / Cr the bank account, applied on the bill under C2.11.
- Evidence: The supplier's bill or receipt; for a vehicle, the purchase agreement and title. The fixed asset register is updated with description, serial number or VIN, date in service, cost, supplier and funding.
- Exceptions and flags: S16 blank: recorded as a fixed asset with a Question open to the accountant, level needed before a filing. A repair that may instead be an improvement extending the asset's life: recorded as a repair (62200 or 63300) with a Question open to the accountant, level needed before a filing. 15600 and 15700 are opened only if the business owns property. An item delivered and in use at month end with no bill yet: accrued by Part D to 25100 Accrued expenses (TC04) from a document showing the amount. The AI never records depreciation; Part D posts the accountant's figure (0.4.4). Asset moved from 15900 when in use: journal entry Dr the category account / Cr 15900.
- Equation effect: Assets + and Liabilities + (bill, card or loan), or Assets 0 (paid from the bank); Equity 0. Small items: Equity − (expense).
- Settings used: S16, S32.
- Basis: ASC 360 (property and equipment at cost, including costs to bring it to use) `[VERIFY ASC 835-20 where interest capitalization could apply]`.
- Tax boundary: The small items limit, depreciation method and any expensing election are the accountant's decisions.

---

*Source: Ledger Desk Rulebook v1, section C2.4, line 1165, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C2.4 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
