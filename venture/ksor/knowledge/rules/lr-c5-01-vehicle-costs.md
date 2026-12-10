---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C5.1 Vehicle costs"
description: "Ledger Desk Rulebook v1, section C5.1: Vehicle costs."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C5.1 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A cost of a business vehicle (fuel, repairs, insurance, registration, tolls, parking, lease) or of a vehicle used for both business and personal purposes.
- Class (A2): TC03 Overhead expense (business share); TC07 Owner (personal share, where split).
- Posting: Dr 62100 Vehicle fuel, 62200 Vehicle repairs and maintenance, 62300 Vehicle insurance, 62400 Vehicle registration, tolls and parking, or 62500 Vehicle lease payments / Cr the card, bank or 20000. Where S34 is "split each bill": the business share by S33 to these accounts and the personal share to the owner withdrawal account (C3.2). Where S34 is "record in full": the whole cost to these accounts. Vehicle purchase: C2.4.
- Evidence: The receipt or bill; the S33 share from the owner's written statement and, for a vehicle, the mileage log.
- Exceptions and flags: S33 or S34 blank: recorded in full with a Question open to the owner (S33) or the accountant (S34), level needed before a filing. S33 more than one year old: Question open to the owner, level needed before a filing. Personal use of a business vehicle by an employee: Question open to the accountant, level needed before a filing.
- Equation effect: Assets − or Liabilities +, Equity − (expense and, where split, owner withdrawal).
- Settings used: S01, S03, S33, S34.
- Basis: Bookkeeping convention (entity concept).
- Tax boundary: The vehicle method and business use percentage for tax are the accountant's decisions; the books record actual costs.

---

*Source: Ledger Desk Rulebook v1, section C5.1, line 1586, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C5.1 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
