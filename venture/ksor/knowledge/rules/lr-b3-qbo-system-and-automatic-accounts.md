---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "B3 QBO system and automatic accounts"
description: "Ledger Desk Rulebook v1, section B3: QBO system and automatic accounts."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section B3 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
B3.1 QBO creates some accounts itself. Each is handled as follows.

| QBO account | Treatment |
|---|---|
| Undeposited Funds | Used as 14000 |
| Retained Earnings | Used as 33000; posted to only under the two exceptions in its B2.3 note |
| Opening Balance Equity | Numbered 39000; zero after take on; any balance moved to 39100 |
| QBO discount account (invoice level discounts) | Set to, or numbered and named as, 49200 Discounts given under B1.1.3 |
| Uncategorized Income, Uncategorized Expense, Uncategorized Asset, Ask My Accountant | Never used. Made inactive where QBO allows. Any balance found blocks the close until moved to the right account or 14900 Pending: ask owner |
| Unapplied Cash Payment Income, Unapplied Cash Bill Payment Expense | Must show nothing; any amount is an unapplied payment, corrected by applying it |
| Sales tax agency accounts (automated sales tax) | Numbered 241x0 under B4 |
| Accounts created by payroll or other connected apps | Each is mapped to its Part B account under S13 and made inactive; until mapped, a Question open to the reviewer, level blocks the close |

B3.2 At each close, the chart is compared with Part B plus the client's approved extension log, the item list with B1.4, and the QBO invoice discount account with B1.1.3. Any other active account with a balance, any item mapped outside B1.4, or a discount account other than 49200 Discounts given, blocks the close.

---

*Source: Ledger Desk Rulebook v1, section B3, line 783, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section B3 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
