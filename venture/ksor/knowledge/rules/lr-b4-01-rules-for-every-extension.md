---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "B4.1 Rules for every extension"
description: "Ledger Desk Rulebook v1, section B4.1: Rules for every extension."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section B4.1 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
B4.1.1 **Only the reviewer approves** an extension, and only within the pattern for its class below. The AI preparer never creates an account; when it needs one it opens a Question open to the reviewer, level blocks the close, and posts nothing to that line meanwhile (a cash line goes to 14900 Pending: ask owner).

B4.1.2 **Numbering.** An extension is numbered by adding 10 to the base account or the last extension in its block: 10100, then 10110, 10120 and on to 10190. A base account has at most nine extensions. More than nine needs a rule change under 0.7.

B4.1.3 **Two kinds of extension.**
1. **Separate account** for each real account or party the pattern names (a second bank account, card, loan, line of credit, lease, processor, sales tax agency, or owner): a stand alone QBO account of the same type as the base, for example 10110 Operating checking [bank, last four].
2. **Sub account** for a finer split of the base account's nature (a line of work, a cost type, a nature of expense, an asset category, a payroll report line): a QBO sub account of the base account. Once a base account has a sub account, nothing posts to the base account itself.

B4.1.4 **Naming.** The base name, then a qualifier: "[base account name] [qualifier]". The qualifier is one of the kinds the class pattern allows, and never a job, a customer, a period, or a word such as "other", "miscellaneous" or "general".

B4.1.5 **Log.** Every extension is recorded in the client's extension log with number, name, base account, kind (separate or sub account), class, approver, date and reason. An account not in Part B or the log fails the posting test (A1.3 PT2).

B4.1.6 **Bar.** No account may be created outside these patterns, and no new base account may be created, except by a rule change under 0.7.

---

*Source: Ledger Desk Rulebook v1, section B4.1, line 804, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section B4.1 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
