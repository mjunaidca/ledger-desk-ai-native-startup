---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "B1.2 Job costing: QBO Projects"
description: "Ledger Desk Rulebook v1, section B1.2: Job costing: QBO Projects."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section B1.2 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
B1.2.1 **A job is a QBO Project.** Job costing uses QBO Projects, created under the customer. QBO Classes and Tags are not used for job costing.

B1.2.2 **One Project per contract.** Each installation, replacement, new construction or commercial contract is its own Project, named: job number, then work type, then site street, for example "J1042 Replacement 18 Oak Street". The job number is the one in the client's field service or estimating system; if the client has none, Ledger Desk issues the next number in sequence.

B1.2.3 **Service and repair.** All service and repair calls for one customer go to one standing Project per customer, named "Service [customer name]".

B1.2.4 **Maintenance plans.** Each maintenance plan sold is its own Project, named "Plan [customer name] [start date]".

B1.2.5 **Holding project.** Each client has one Project named "Job not identified" under a customer record named "Ledger Desk holding". It receives job cost lines whose job is unknown, each with a Question open to the owner, level blocks the close. Its balance must be zero at the close or carried under A4.5.

B1.2.6 Warranty callbacks post to the **original job's** Project (Part C), using accounts 56100 and 56200.

---

*Source: Ledger Desk Rulebook v1, section B1.2, line 539, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section B1.2 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
