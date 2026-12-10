---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C1.18 Manufacturer warranty credit"
description: "Ledger Desk Rulebook v1, section C1.18: Manufacturer warranty credit."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C1.18 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A part used on a job or callback is covered by its maker, and the maker or the distributor approves a credit or refund for the part or a labor allowance.
- Class (A2): TC12 Refund or credit.
- Posting: On written approval of the claim, never on submission: journal entry Dr 11400 Supplier credits expected: warranty / Cr 56100 Warranty callback materials and parts (part) or 56200 Warranty callback labor (labor allowance), on the original job's Project; for a defective part on a job still in progress, credit the cost account the part was charged to (51100) on that Project. When the credit arrives: as a supplier credit, Dr 20000 Accounts payable (supplier) / Cr 11400; as money, Dr the bank account / Cr 11400. Any difference between the amount approved and the amount received goes to the account credited on approval, same Project.
- Evidence: The maker's or distributor's written claim approval, and the supplier credit or remittance.
- Exceptions and flags: A replacement part supplied at no charge is not posted; the work order notes it. A claim submitted and not yet approved is not posted; it is noted on the Project. Credits approved and not received S24 days after the date of written approval are listed at the close with a Question open to the owner, level information. Never revenue.
- Equation effect: Approval: Assets +, Equity + (job cost reduced). Receipt as credit: Assets −, Liabilities −. Receipt as money: Assets 0.
- Settings used: S24.
- Basis: ASC 705-20 (consideration received from a vendor reduces cost) `[VERIFY]`.

---

*Source: Ledger Desk Rulebook v1, section C1.18, line 1087, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C1.18 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
