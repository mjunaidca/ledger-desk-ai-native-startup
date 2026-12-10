---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D3.14 Processor reserves and chargebacks at month end"
description: "Ledger Desk Rulebook v1, section D3.14: Processor reserves and chargebacks at month end."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D3.14 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Recurrence: Recurring (test); a journal only where the month's processor report shows an item not yet posted. Reverses: no.
- Trigger: Each month end, the processor's monthly statement is compared with 14100 and 14200 (R05, R06).
- Class (A2): TC01 Revenue (14100, 14200, 11000 lines); TC03 Overhead expense (60300 line); TC06 Financing (71300 and processor loan lines).
- Posting: Each item on the statement not yet posted is posted by its Part C rule, dated its date on the statement: reserve withheld, Dr 14200 Processor reserves held [processor] / Cr 14100 Processor clearing [processor]; reserve released, Dr 14100 / Cr 14200; fee, Dr 60300 Card processing fees / Cr 14100; financing fee, Dr 71300 Processor financing fees / Cr 14100; chargeback, the C4.6 invoice using the item "Chargeback [processor]" (B1.4, mapped to that processor's 14100): Dr 11000 / Cr 14100, and the fee Dr 60300 / Cr 14100.
- Workpaper: R05 and R06.
- Evidence: The processor's monthly statement and dispute notices.
- Exceptions and flags: An item the statement does not name: not posted; Question open to the owner, level blocks the close (C4.5). A reserve held more than twelve months, the current and non current boundary in A3.1.1 (0.5.10; not a setting): listed with a Question open to the accountant, level information, for presentation. No "Chargeback" item exists for that processor: C0.4.
- Equation effect: Reserve: Assets 0. Fee: Assets −, Equity − (expense). Chargeback: Assets 0 (receivable up, clearing down).
- Settings used: S14.
- Basis: Bookkeeping convention; A2.5.3 (gross recording); A3.1.1 for the twelve month boundary.

---

*Source: Ledger Desk Rulebook v1, section D3.14, line 2058, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D3.14 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
