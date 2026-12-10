---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C4.15 Opening balances at take on"
description: "Ledger Desk Rulebook v1, section C4.15: Opening balances at take on."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C4.15 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: Take on of a new client at the books start date S05.
- Class (A2): TC15 Opening balances.
- Posting: Dated the day before S05, each balance against 39000 Opening Balance Equity: bank, card and loan accounts at the statement balance, with each uncleared check and deposit entered individually; open customer invoices entered one by one with the item "Opening balance" (B1.4, mapped to 39000) and open supplier bills entered one by one with their line to 39000, so that no revenue or cost is created; customer deposits (22100) and retainage (11100, 20100) by customer and Project; maintenance plan balances (22300) by plan; all other balances (fixed assets, accumulated depreciation, payroll liabilities, sales tax payable, prepaid items, equity accounts) from the accountant's closing trial balance, including opening retained earnings to 33000 Retained Earnings under exception (1) of its B2.3 note. Each difference between a document and the trial balance: Dr or Cr 39100 Opening differences: accountant to classify. 39000 must be zero after take on.
- Evidence: Statements, customer and supplier lists that add up to the trial balance totals, deposits and retainage by job, and the accountant's closing trial balance (A4.7).
- Exceptions and flags: Each difference in 39100: Question open to the accountant, level blocks the close; cleared only by Part D on the accountant's written direction under A3.2.2 item 2 (including to 33000 under exception (2) of its B2.3 note), and 39100 must be zero before the first fiscal year end close. The reviewer confirms the opening balances in writing before the first close. Jobs open at S05: a schedule of contract price, billings and costs to date is kept as evidence for the Part D measurement; no 4xxxx or 5xxxx entry. S05 blank: no entry.
- Equation effect: Assets, Liabilities and Equity each + or − so that Assets equal Liabilities plus Equity at the take on date; 39000 nets to zero.
- Settings used: S01, S05, S10.
- Basis: Bookkeeping convention (books continue from the accountant's last finished year).

---

*Source: Ledger Desk Rulebook v1, section C4.15, line 1568, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C4.15 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
