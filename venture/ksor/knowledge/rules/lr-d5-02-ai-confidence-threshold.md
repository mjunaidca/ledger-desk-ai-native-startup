---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D5.2 AI confidence threshold"
description: "Ledger Desk Rulebook v1, section D5.2: AI confidence threshold."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D5.2 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
D5.2.1 The AI states a confidence from 0 to 1 for every entry, including every close journal (A2.6). Nothing below S18 posts automatically; A2.6.3 applies, and a close journal below S18 is held under D0.3.

D5.2.2 Confidence never overrides a rule: an entry at or above S18 that fails any posting test is not saved.

D5.2.3 These entries are never posted on the AI's confidence alone, whatever the score, and need the written authority stated: corrections to locked months (reviewer, D3.17); write offs and recoveries (owner and accountant, D3.13, C1.21); clearing of 14900, 25500 or 39100 (the answer or direction, D3.18, D3.19, C4.13; A3.2.2 items 1 and 2); clearing of a difference left in 24100 for a return period (the accountant's written direction, C5.6, A3.2.2 item 3); any entry to an equity account other than through C3.1 to C3.6 (accountant, D3.20, or D3.18 under A3.2.2 item 2); provisions for losses on contracts (accountant, D3.22); the estimate inputs E and U in D3.7 (owner); entries posted during an A1.4.6 reopening (accountant's document and reviewer).

D5.2.4 Each quarter Ledger Desk reviews the entries posted at or above S18 that the reviewer later corrected, and records whether S18 should change under 0.5.6 (A2.6.4).

---

*Source: Ledger Desk Rulebook v1, section D5.2, line 2235, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D5.2 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
