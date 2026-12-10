---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D5.3 Segregation of duties"
description: "Ledger Desk Rulebook v1, section D5.3: Segregation of duties."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D5.3 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
| Duty | AI preparer | Human reviewer | Owner | Accountant | Ledger Desk |
|---|---|---|---|---|---|
| Post entries and close journals | Yes | No | No, during an open month without telling Ledger Desk | No; gives entries in writing | No |
| Review a month and sign the close record | No | Yes, only for a month in which they posted nothing | No | No | No |
| Lock the month, hold the closing date password and operate the A1.4.6 reopening | No | Yes | No | No | No |
| Set owner, accountant and Ledger Desk settings | No | Records changes only | Owner settings | Accountant settings | Ledger Desk settings |
| Approve account extensions (B4) | No | Yes | No | No | No |
| Create, edit or remap QBO items (B1.4) | Never | Approves at setup | No | No | Creates at setup |
| Decide tax matters | No | No | No | Yes | No |
| Approve write offs | No | No | Yes (collection stopped) | Yes (item and account) | No |
| Initiate, approve or release any payment from the client's accounts | Never | Never | Yes | No | Never |
| Change this rulebook | No | No | No | No | Proposes; the rulebook approver approves (0.7) |

D5.3.1 Ledger Desk and the AI preparer never hold payment authority, signing rights or the ability to move money on any client account (0.3, C0.8). Bank and card connections used for feeds are read only.

D5.3.2 One human may not be both preparer and reviewer of a month. If only one human is available, the month does not close (0.3.1).

---

*Source: Ledger Desk Rulebook v1, section D5.3, line 2245, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D5.3 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
