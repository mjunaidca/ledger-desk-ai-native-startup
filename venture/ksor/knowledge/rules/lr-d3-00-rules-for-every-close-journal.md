---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D3.0 Rules for every close journal"
description: "Ledger Desk Rulebook v1, section D3.0: Rules for every close journal."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D3.0 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
D3.0.1 **Format.** Each journal type below uses the Part C rule format (0.1.3), plus three lines: **Recurrence** (recurring, posted or tested at every close; or non recurring, posted only when its trigger occurs), **Workpaper** (the schedule that supports the amount), and **Reverses** (whether the journal is reversed in the next month). Journal type numbers are never renumbered: D3.22 was added in Round 1 and is placed after D3.7, which it follows.

D3.0.2 **Classes.** The class line names the class of each line by account (A2.1.2). A journal whose lines carry different classes is allowed; each line passes PT3 and PT4 on its own, or is an accountant directed line under A3.2.2.

D3.0.3 **Reference and memo.** Each close journal is numbered "CL [year][month] [journal type] [sequence]", for example "CL 202611 D3.1 01". The memo states the journal type, the workpaper reference, the rulebook version in force (0.7.4) and "reversing" or "not reversing".

D3.0.4 **Parties and Projects.** A journal line on 11000 or 20000 names the customer or supplier (A1.2.4, PT6). Close journals do not post to 11000, 20000 or 14000 except where a rule below says so; those accounts move through their forms (A1.2.4). Close journals do not post to 24100 Sales tax payable or its sub accounts; any change to 24100 goes through the sales tax center form, or the journal fallback, that C5.0 names. This includes a difference left in 24100 for a return period: it is cleared only on the accountant's written direction, by the sales tax adjustment C5.6 names (A3.2.2 item 3), which is a Part C entry and not a close journal. Every 4xxxx and 5xxxx line names a Project unless Part B marks the account "no job required" (PT5).

D3.0.5 **Reversing journals.** A journal marked "Reverses: yes" is reversed in full by an entry dated the first day of the next month, using QBO's reverse function `[VERIFY QBO reverse function and the date it assigns in Plus and Advanced]`; where QBO does not assign that date, the AI preparer posts the reversal as its own journal dated the first day of the next month. The next month's measurement is then posted in full, not as a change. The current portion of long term debt entry under D3.20 is always reversed this way, whether or not the accountant's entry mentions a reversal; because it is dated the fiscal year end, its reversal is dated the first day of the next fiscal year. Where that date falls in a locked month (the accountant's entry arrived after that month was locked and was posted under A1.4.6), the reversal is posted under A1.4.2 on the first day of the earliest open month with the note, after the A1.4.6 reopening has ended; it is never posted during the reopening (A1.4.6 step 3).

D3.0.6 **Posting order.** D3.19 Pending cleared and D3.16 reclassifications; D3.1 accrued expenses; D3.2 accrued wages; D3.3 prepaid releases; D3.4 depreciation; D3.5 leases; D3.6 disposal depreciation; D3.11 stock count; D3.14 processor items; D3.15 interest; D3.10 warranty; D3.12 allowance; D3.8 completed work not invoiced; D3.9 maintenance plans; D3.7 contract measurement, because it uses the month's final job costs; D3.22 provision for losses on contracts last of all, because the accountant's figure is set against the D3.7 measurement; then D3.13, D3.17, D3.18 and D3.20 when their triggers occur.

D3.0.7 **Who posts.** The AI preparer posts every close journal. The reviewer never posts (0.3); a reviewer's correction is posted by the AI preparer on the reviewer's written instruction, kept as evidence.

D3.0.8 **Estimates.** Journals marked "estimate" below (D3.1 where based on an owner's written estimate, D3.2, D3.7, D3.8, D3.9) are posted by the AI preparer before review and reviewed line by line under D4.2.4 before the month is locked. A line the reviewer rejects is corrected by the AI preparer on the reviewer's written instruction.

---

*Source: Ledger Desk Rulebook v1, section D3.0, line 1846, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D3.0 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
