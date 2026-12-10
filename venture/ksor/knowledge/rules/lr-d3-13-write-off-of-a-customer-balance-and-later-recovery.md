---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D3.13 Write off of a customer balance, and later recovery"
description: "Ledger Desk Rulebook v1, section D3.13: Write off of a customer balance, and later recovery."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D3.13 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Recurrence: Non recurring. Reverses: no.
- Trigger: The owner states in writing that collection has stopped, and the accountant directs in writing which item, and so which account, to use (C1.20).
- Class (A2): TC01 Revenue (11000 line); TC03 Overhead expense (11200 or 69100 line).
- Posting: As C1.20, by credit memo on the Project that holds the receivable, using the write off item the accountant's written direction names; the AI never chooses between the two items (B1.4.2). Where the direction applies the write off against the allowance: "Bad debt written off against allowance" (B1.4, mapped to 11200): Dr 11200 Allowance for credit losses. Where it does not: "Bad debt written off" (B1.4, mapped to 69100): Dr 69100 Credit loss expense. In both cases / Cr 11000 Accounts receivable (customer), for the full balance including any tax share. The 69100 line carries the Project of the receivable under the PT5 exception (A1.3); it remains overhead and is not deducted in job profitability (D4.4 item 3).
- Workpaper: The write off list: customer, Project, invoices, amounts, item used, owner's statement date, accountant's direction, and any later recovery under C1.21 with the recovery item used.
- Evidence: The owner's written statement and the accountant's written direction.
- Exceptions and flags: As C1.20. Until the accountant directs the item: Question open to the accountant, level blocks the close, and no entry. A payment later received on a written off balance: C1.21, reinstated on the same Project with the recovery item that must match the write off item used ("Bad debt recovered" where "Bad debt written off" was used; "Bad debt recovered against allowance" where "Bad debt written off against allowance" was used), then received; revenue never credited (B1.4.2). The write off list records the recovery. A recovery item that does not match the write off item on the list: not saved; Question open to the reviewer, level blocks the close.
- Equation effect: As C1.20; for a recovery, as C1.21.
- Settings used: S25.
- Basis: ASC 326 (write off when deemed uncollectible; recoveries of amounts previously written off) `[VERIFY ASC 326-20 paragraph]`.
- Tax boundary: As C1.20 and C1.21.

---

*Source: Ledger Desk Rulebook v1, section D3.13, line 2045, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D3.13 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
