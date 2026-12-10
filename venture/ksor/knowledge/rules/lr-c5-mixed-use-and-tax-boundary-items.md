---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C5 Mixed use and tax boundary items"
description: "Ledger Desk Rulebook v1, section C5: Mixed use and tax boundary items."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C5 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
Recording mechanics only. Every tax decision routes to the accountant under 0.4.2.

**C5.0 Sales tax forms.** QBO automated sales tax may restrict posting to the agency liability accounts (24100 and its B4 sub accounts) outside its sales tax center `[VERIFY]` in the client's edition. Part C therefore records every entry that changes 24100, other than a tax line on a customer form, through the sales tax center form each rule names (record payment or sales tax adjustment, both listed in A1.2.3; evidence per A4.7). A journal entry is the fallback only where the client's edition permits a journal line to the agency's liability account. Where neither can be done, a Question open to the reviewer, level blocks the close, is opened and nothing is posted to 24100. Ledger Desk never files a return; where QBO asks for a period's return to be marked as filed before a payment can be recorded `[VERIFY]`, the AI marks it only on the written confirmation of the accountant or owner that the return was filed, and only with the filed figures.

---

*Source: Ledger Desk Rulebook v1, section C5, line 1580, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C5 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
