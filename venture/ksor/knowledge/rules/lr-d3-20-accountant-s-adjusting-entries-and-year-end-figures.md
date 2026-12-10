---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D3.20 Accountant's adjusting entries and year end figures"
description: "Ledger Desk Rulebook v1, section D3.20: Accountant's adjusting entries and year end figures."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D3.20 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Recurrence: Non recurring (at each fiscal year end, and whenever the accountant gives an adjusting entry). Reverses: only where the accountant says so, and always for the current portion of long term debt (D3.0.5).
- Trigger: The accountant gives in writing an adjusting entry or year end figure, including: a corporation's income tax figure (C5.8); the current portion of long term debt; the parts of 22300 and 11100 beyond twelve months; retainage presentation; the closing of draws and contributions to capital; any other entry the accountant prepares.
- Class (A2): Each line takes the class of its account under A3.2 (for example TC11 for 79100 and 24900; TC06 for 26200 and 27100 to 27300; TC07 for 30100 to 32300).
- Posting: Each entry exactly as the accountant gives it, dated as the accountant states, under A1.4.6 and D1.4.2 where that date is the fiscal year end in a locked month. Current portion of long term debt: Dr 27100, 27200 or 27300 / Cr 26200 Current portion of long term debt, at the accountant's figure, dated the fiscal year end; its reversal (Dr 26200 / Cr the same loan account, same amount) is posted by the AI preparer under D3.0.5, dated the first day of the next fiscal year, or under A1.4.2 in the earliest open month where that date is locked, whether or not the accountant's entry mentions it. Draws closed to capital (sole proprietor): Dr 30100 Owner's capital / Cr 30200 Owner's draw, and the partnership and contribution equivalents, only on the accountant's entry.
- Workpaper: The accountant's adjusting entry list, each entry ticked as posted, and the current portion reversal ticked with its date and reference.
- Evidence: The accountant's written entries; for the current portion reversal, the accountant's entry it reverses.
- Exceptions and flags: An entry naming an account not in Part B or the extension log: C0.7; that line is not posted and the whole entry waits. An entry that does not balance: not posted; Question open to the accountant, level blocks the close. The parts of 22300 and 11100 beyond twelve months, and retainage presentation: no non current account exists and no entry is posted; the accountant's figure is recorded in the year end pack as a presentation item (A3.1.1; Y07). An accountant entry dated in a locked month other than the fiscal year end: posted under A1.4.2 in the earliest open month with the note. An accountant entry with a line on 24100: that line is made through the sales tax center form C5.0 names (D3.0.4); a 24100 return difference follows C5.6 and A3.2.2 item 3. An accountant's current portion entry that states in writing that it is not to be reversed, or that later loan payments are to be posted against 26200: neither the entry nor any reversal is posted; Question open to the accountant, level needed before a filing, because loan payments post to 27100 to 27300 (C4.7, C4.8) and R04 compares those accounts with the lender's statement.
- Equation effect: As the accountant's entry gives; PT11 must hold. Current portion entry and its reversal: Assets 0, Liabilities 0 (one liability account down, the other up by the same amount), Equity 0.
- Settings used: S01, S04.
- Basis: 0.4.4 (posting the accountant's figures is bookkeeping); A1.4.2 and A1.4.6 for dates; ASC 210 and ASC 470 for current and non current presentation `[VERIFY paragraphs]`.
- Tax boundary: Every figure is the accountant's; the AI checks only that it balances and uses Part B accounts.

---

*Source: Ledger Desk Rulebook v1, section D3.20, line 2133, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D3.20 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
