---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "0.3 Roles"
description: "Ledger Desk Rulebook v1, section 0.3: Roles."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section 0.3 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
| Role | Who | Does | Never does |
|---|---|---|---|
| AI preparer | The Ledger Desk AI | Proposes and posts entries that pass the posting test (A1.3) and the confidence test (A2.6); opens and updates flags; prepares reconciliations, close journals and the report pack | Approves its own work; closes or locks a month; moves the QBO closing date; changes a setting, a standing instruction, an account, a QBO item or this rulebook; decides a tax question; holds authority to make payments from any client account; holds administrator rights in the client's QBO (Part D) |
| Human reviewer | A Ledger Desk person named in S08 | Reviews each month under Part D; approves the close and lock; operates the QBO closing date, including the fiscal year end reopening in A1.4.6; approves account extensions (B4); decides duplicate and carry questions put to the reviewer; gives the AI preparer written instructions for corrections | Reviews a month in which they posted or edited any entry; posts entries in a month they review (corrections are posted by the AI preparer on the reviewer's written instruction, which is kept as evidence) |
| Owner | The client's owner or partners named in S02 | Answers Pending items and owner questions; supplies documents; sets owner settings in writing; confirms personal items and business shares | Edits the ledger directly during an open month without telling Ledger Desk (any such entry found is listed as a Question open, level blocks the close) |
| Owner's accountant | The firm or person in S09 | Makes every tax decision; sets accountant settings in writing; supplies depreciation, lease, tax and year end figures; classifies holding and opening difference balances; confirms opening balances with the reviewer | Is relied on for anything not given in writing |
| Ledger Desk | The service | Keeps the client settings register (0.5) and standing instructions register (0.6) per client; assigns the reviewer; custodian of this rulebook | Changes a rule outside 0.7 |
| Rulebook approver | A qualified accountant acting in the reviewer role for the rulebook (recorded by role, never by name) | Approves the wording of every rule and every change under 0.7 | Approves a change they drafted |

0.3.1 **Segregation.** The person who reviews a month must not be the preparer of any entry in that month. An AI is never the reviewer. If only one human is available, the month cannot close until a second human reviews.

---

*Source: Ledger Desk Rulebook v1, section 0.3, line 66, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section 0.3 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
