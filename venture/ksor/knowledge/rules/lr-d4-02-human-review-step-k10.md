---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D4.2 Human review (step K10)"
description: "Ledger Desk Rulebook v1, section D4.2: Human review (step K10)."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D4.2 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
D4.2.1 **Who.** The reviewer named in S08: a person, never an AI, and never anyone who posted or edited any entry dated in the month (0.3.1). The reviewer confirms this from the QBO audit log for the month before starting. If S08 is blank or no independent person is available, the month does not close.

D4.2.2 **Statements.** The reviewer reads the income statement and balance sheet for the month, on the accrual basis, against: the prior month; the same month of the prior year where the books hold it; and the owner's written budget where the owner has given one. Every line whose change from the prior month exceeds S15 has a written explanation in the close file from the workpapers or the AI's analysis, which the reviewer accepts or rejects. The reviewer may ask about any other line.

D4.2.3 **Specific checks.**
1. Gross margin for the month and by line of work against the prior month; any Project completed in the month with a negative margin, the margin measured as in D4.4 item 3 (revenue less job cost, before any 69100 line on the Project).
2. Each reconciliation that failed, and each reconciling item older than S42 (default: one month, counted from the item's date to the statement end date).
3. 14900 Pending: ask owner, item by item; 25500; 39100; "Job not identified".
4. Payroll expense for the month against the payroll reports; labor to jobs against field wages (C2.17).
5. Sales tax payable movement against tax on invoices and sales receipts less tax on credit memos (C1.13, B1.4.4); each 24100 difference cleared in the month against the accountant's written direction attached to it (C5.6, A3.2.2 item 3).
6. Any entry in the month by a user other than the AI preparer (owner, accountant, connected app), from the QBO audit log.
7. Any change to a locked month since the last close (R18), and the log of any A1.4.6 reopening.
8. Every Project measured under D3.7 where E exceeds P, and the D3.22 provision for it.

D4.2.4 **Close journals.** The reviewer checks each close journal against its workpaper and evidence; every estimate journal (D3.0.8) line by line, with the owner's job status pack for D3.7.

D4.2.5 **Corrections and other written instructions.** The reviewer gives the AI preparer a written instruction for each correction; the AI preparer posts it (D3.0.7) and the reviewer rechecks it (K12). The same applies where a Part C rule closes a Question open to the reviewer by the reviewer's written instruction to the AI preparer, such as the application of a supplier credit marked "refunded, link pending" against the refund it pairs with (C2.13, record (a)): the AI preparer posts it, keeps the instruction as evidence, and the reviewer rechecks it at K12 of the close of the month in which it is dated. The reviewer never posts or applies anything in QBO (0.3).

---

*Source: Ledger Desk Rulebook v1, section D4.2, line 2170, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D4.2 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
