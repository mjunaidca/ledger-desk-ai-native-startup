---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D1.4 Fiscal year end additions"
description: "Ledger Desk Rulebook v1, section D1.4: Fiscal year end additions."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D1.4 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
D1.4.1 These steps are added to the close of the month that ends on S04. If S04 is blank, none of them runs and the Question open under S04 stays listed.

| Step | Role | Action |
|---|---|---|
| Y01 | Owner | A physical count of materials stock where 12100 is open (D3.11; required at each fiscal year end whatever S35 says) |
| Y02 | Owner | Written confirmation of each balance in 25300 Due to owner, 11800 Due from owner and 27400 Loans from owner |
| Y03 | AI preparer | No Pending item is carried past this close (A4.5.4); every 14900 item is resolved or the month does not lock |
| Y04 | AI preparer | Sends the accountant the year end pack: trial balance, fixed asset register with additions and disposals, prepaid register, contract asset and liability schedule, provision for losses on contracts by Project (D3.22), retainage and deposit listings by job, plans with visits owed and their end dates, the 1099 tracking list (C5.7), and all open accountant questions |
| Y05 | Owner's accountant | Supplies the year end adjusting entries and figures in writing (D3.20), including the parts of 22300 and 11100 beyond twelve months where any exist |
| Y06 | AI preparer and human reviewer | Posts and reviews the year end adjusting entries under D3.20 and D1.4.2, and posts the reversal of the current portion of long term debt entry under D3.0.5 |
| Y07 | AI preparer | Records in the year end pack, with no entry, the accountant's figures for the parts of 22300 Maintenance plans: visits owed and 11100 Retainage receivable beyond twelve months (A3.1.1; D3.20) |

D1.4.2 **Accountant's entries after the year end month is locked.** The year end month is reviewed and locked on the normal timetable. When the accountant's written adjusting entries arrive, they are posted dated the fiscal year end date under A1.4.6 and no other procedure. The close file log for the reopening records, for each step of A1.4.6: the time, the person, and for step 1 the reason and the accountant's document; for step 3 the list of entries posted; for step 4 the reviewer's check of each entry against the accountant's document; for step 5 the time the closing date was restored, which is the same day. Any other entry found posted while the closing date was moved back is reversed under A1.4.3 (A1.4.6 step 6) and reported to Ledger Desk. Every other late entry follows A1.4.2.

D1.4.3 QBO moves the net income of each fiscal year into 33000 Retained Earnings automatically. No closing entry for revenue and expense accounts is ever posted. Draws and contributions are closed to capital only by the accountant's written entry under D3.20.

---

*Source: Ledger Desk Rulebook v1, section D1.4, line 1778, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D1.4 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
