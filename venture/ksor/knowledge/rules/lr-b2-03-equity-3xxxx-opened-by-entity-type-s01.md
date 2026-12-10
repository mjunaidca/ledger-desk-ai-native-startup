---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "B2.3 Equity (3xxxx), opened by entity type (S01)"
description: "Ledger Desk Rulebook v1, section B2.3: Equity (3xxxx), opened by entity type (S01)."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section B2.3 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
| Number | Name | QBO account type | QBO detail type | Class | Normal balance | Notes |
|---|---|---|---|---|---|---|
| 30100 | Owner's capital | Equity | Owner's equity | TC07 | Credit | Only if sole proprietor |
| 30200 | Owner's draw | Equity | Owner's equity | TC07 | Debit | Only if sole proprietor. Source name kept |
| 30300 | Owner's contributions | Equity | Owner's equity | TC07 | Credit | Only if sole proprietor |
| 31100 | Partner capital [name] | Equity | Partner's equity | TC07 | Credit | Only if partnership; one per partner in S02 |
| 31200 | Partner draws [name] | Equity | Partner distributions | TC07 | Debit | Only if partnership; one per partner. A partner's fixed payment for work sits here with a Question open until the accountant directs (0.4) |
| 31300 | Partner contributions [name] | Equity | Partner contributions | TC07 | Credit | Only if partnership; one per partner |
| 32100 | Common stock | Equity | Common stock | TC07 | Credit | Only if corporation |
| 32200 | Additional paid in capital | Equity | Paid in capital or surplus | TC07 | Credit | Only if corporation |
| 32300 | Distributions to shareholders | Equity | Owner's equity `[VERIFY]` | TC07 | Debit | Only if corporation and S03 names it |
| 33000 | Retained Earnings | Equity | Retained earnings | None (system); TC15 for the two exceptions | Credit | QBO system account; receives the year's net income automatically. Never posted to by the AI, with two exceptions only: (1) the take on entry (Part C) entering opening retained earnings from the accountant's closing trial balance; (2) clearing a 39100 difference that the accountant's written direction assigns to retained earnings (A3.2.2) |
| 39000 | Opening Balance Equity | Equity | Opening balance equity | None (system) | Zero | QBO system account; must be zero after take on; any balance is moved to 39100 |
| 39100 | Opening differences: accountant to classify | Equity | Owner's equity `[VERIFY]` | TC15 | Either | Source name kept. Each difference with a Question open to the accountant, level blocks the close; the reviewer confirms opening balances before the first close; cleared only on the accountant's written direction (A3.2.2) |

---

*Source: Ledger Desk Rulebook v1, section B2.3, line 673, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section B2.3 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
