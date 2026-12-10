---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D1.2 Monthly steps"
description: "Ledger Desk Rulebook v1, section D1.2: Monthly steps."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D1.2 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
D1.2.1 **Working days.** K04 and K05 are fixed by S37 and S38. The working days of steps K07 to K14 are stated from "L", which is the later of (a) the working day after S37 and (b) S38. With the default settings (S37 working day 3, S38 working day 5), L is working day 5 and the working days shown in brackets apply. A step never starts before every step it depends on is complete (D1.1.2), whatever its working day. Where L plus 5 working days falls after S26, the close cannot meet its target on these settings: Ledger Desk is told when the setting is recorded under 0.5.6, and D1.3.3 applies to each month that misses S26.

| Step | Working day | Role | Action | Depends on | Output |
|---|---|---|---|---|---|
| K01 | Last working day of the month | AI preparer | Sends the owner the month end request list (A4.6): statements for any account not on a feed; the job status pack for every Project measured under D3.7 (estimated total cost, signed change orders, list of equipment delivered and not yet installed); completed work orders not yet invoiced; timesheets for days after the last pay period end; stock count sheets if a count is due (D3.11, S35); documents or written estimates for costs incurred and not billed (D3.1); answers to open owner questions. Sends the accountant the request for every figure due this month (D3.4, D3.5, D3.6, D3.10, D3.12, D3.15, D3.20, D3.22) and the open accountant questions. Both requests state the S37 or S38 deadline | Client settings register (0.5); flag list (A4) | Request lists, dated |
| K02 | 1 | AI preparer | Downloads all bank, card, loan and processor statements and feeds through the last day of the month; confirms that the reversing entries for the prior month's estimate journals (D3.0.5) are posted, dated the first day of the month | None | Statement set; reversal check |
| K03 | 1 to 3 | AI preparer | Completes Part C posting for every event dated in the month: every feed line matched, posted, or in 14900 Pending: ask owner with a flag; payroll runs and labor allocation (C3.7, C2.17); maintenance visits released (C1.10); supplier statement comparison (C2.12); unused credit listing (C2.15) | K02 | Feeds clear |
| K04 | By S37 (3) | Owner | Returns the K01 items and answers in writing | K01 | Owner pack |
| K05 | By S38 (5) | Owner's accountant | Supplies the K01 figures in writing | K01 | Accountant figures |
| K06 | From the end of K03 (3 to 4) | AI preparer | Prepares the reconciliations that do not depend on close journals: D2 R01 to R12 and R15 to R18 | K03 | Reconciliation workpapers |
| K07 | From the working day after S37 to L (4 to 5) | AI preparer | Posts the close journals in the order in D3.0.6; a journal that needs an owner item is posted once K04 is complete, and a journal that needs an accountant figure once K05 is complete | K04, K05 (for the journals that need them), K06 | Close journal register |
| K08 | L (5) | AI preparer | Prepares the reconciliations that depend on close journals: D2 R13, R14 and R19 to R27; reruns the posting test on every close journal | K07 | Reconciliation workpapers |
| K09 | L plus 1 (6) | AI preparer | Prepares the flag listing by level (A4.6.3) with proposed carries under A4.5, the draft report pack (D4.4) and the preparer's close checklist (D4.1); hands the close file to the reviewer | K08 | Close file |
| K10 | L plus 1 to L plus 3 (6 to 8) | Human reviewer (S08) | Performs the review under D4.2 and D4.3; gives the AI preparer written instructions for every correction | K09 | Review notes; written instructions |
| K11 | L plus 3 to L plus 4 (8 to 9) | AI preparer | Posts the corrections exactly as instructed, attaching the instruction as evidence; updates the workpapers and report pack | K10 | Corrected close file |
| K12 | L plus 4 (9) | Human reviewer | Rechecks each correction; records each carry decision under A4.5; signs the close record (D4.5) | K11 | Signed close record |
| K13 | L plus 4 to L plus 5 (9 to 10) | Human reviewer | Locks the month (D4.6); saves the close file read only | K12 | Month locked |
| K14 | L plus 5 (10) | AI preparer, on the signed close record only | Issues the report pack to the owner and the open accountant question list to the accountant (0.4.3 notice where S09 is "none") | K13 | Pack issued |

---

*Source: Ledger Desk Rulebook v1, section D1.2, line 1749, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D1.2 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
