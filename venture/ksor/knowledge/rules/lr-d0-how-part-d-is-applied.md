---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D0 How Part D is applied"
description: "Ledger Desk Rulebook v1, section D0: How Part D is applied."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D0 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
D0.1 **Scope.** Part D governs everything done for a month after its last day: the close calendar (D1), reconciliations (D2), close journals (D3), human review and lock (D4), and the controls over the whole rulebook (D5).

D0.2 **The month being closed.** "The month" means the calendar month being closed. "The next month" means the month after it. Every close journal is dated the last day of the month unless its rule says otherwise. Every close journal is posted only while the month is open (A1.4), except the accountant's fiscal year end entries under A1.4.6.

D0.3 **Same tests as every entry.** Every close journal passes the posting test (A1.3 PT1 to PT11) and the confidence test (A2.6). A close journal the AI rates below S18 is not posted; it is held in the Ledger Desk document queue with a Question open to the reviewer, level blocks the close (A2.6.3 step 2).

D0.4 **No balancing figures.** The AI preparer never posts an entry whose purpose is to make a reconciliation, a sub ledger or a schedule agree. Every amount in a close journal comes from a document or workpaper named in its rule. A difference that cannot be explained stays as a difference and is flagged under D2. No tolerance exists for small differences.

D0.5 **No tax and no recalculation.** Depreciation, lease figures, the allowance for credit losses, warranty provisions, provisions for losses on contracts, income tax and any year end adjustment are posted only as the accountant gives them in writing (0.4.4). The AI never recalculates or adjusts them. The employer payroll tax accrual in D3.2 is the only measured tax related amount, and only under 0.4.6.

---

*Source: Ledger Desk Rulebook v1, section D0, line 1725, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D0 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
