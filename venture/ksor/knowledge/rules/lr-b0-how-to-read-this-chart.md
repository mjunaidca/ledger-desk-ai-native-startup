---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "B0 How to read this chart"
description: "Ledger Desk Rulebook v1, section B0: How to read this chart."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section B0 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
B0.1 **Numbering.** Five digits. 1xxxx assets, 2xxxx liabilities, 3xxxx equity, 4xxxx revenue, 5xxxx job cost (cost of revenue), 6xxxx overhead, 7xxxx other income and expense. Base accounts end in 00. Extensions follow B4.

B0.2 **QBO account type and detail type.** The QBO account type is exact. Detail types are written in plain words; at setup, select the QBO label that matches, ignoring punctuation and any suffix QBO adds to cost of goods sold detail types. `[VERIFY]` each detail type label against the client's QBO edition at setup; a label that does not exist is a Question open to the reviewer, never a substitute chosen by the AI.

B0.3 **Class column.** The transaction class (A2.2) whose lines normally post to the account. The cash side accounts (bank, card, Undeposited Funds, processor clearing) serve every class.

B0.4 **"No job required."** Revenue and job cost accounts need a QBO Project on every line (A1.3 PT5) except where the notes say "no job required".

B0.5 **"Only if."** An account marked "only if" is opened only when the stated setting or condition is met; otherwise it is never opened.

B0.6 **No catch all accounts.** There is no "Miscellaneous", "Other expense", "Sundry" or "Suspense" account. 14900 Pending: ask owner is the only holding account for unknown items (A2.5.2).

B0.7 **Source names.** Where a source component survives, its source name is kept as the account name (see "Source component names" at the end of this part).

---

*Source: Ledger Desk Rulebook v1, section B0, line 511, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section B0 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
