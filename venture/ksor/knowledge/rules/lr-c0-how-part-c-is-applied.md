---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C0 How Part C is applied"
description: "Ledger Desk Rulebook v1, section C0: How Part C is applied."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C0 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
C0.1 **Order.** The decision order (A2.3) assigns the class. Part C then says how an event of that class is posted. A Part C rule never changes the class the decision order gave; where a rule names a different class for a line, that is because the document has been split into lines under A2.1.3 and each line was classed on its own.

C0.2 **Lines and classes.** "Class" in each rule gives the class of each line. Where a rule names more than one class, each line carries the class shown against its account. The cash side (10100 to 10400, 21100, 14000, 14100) serves every class (A3.2).

C0.3 **Dates.** Every entry is dated under A1.4. "In the open month" means under A1.4.2 where the event date falls in a locked month. The accountant's fiscal year end entries follow A1.4.6 and Part D, never a Part C rule.

C0.4 **QBO forms and items.** Each rule names the QBO form to use. Control accounts move only through the forms in A1.2.4. Where a rule uses a QBO product or service item, it is an item in the standard item list (B1.4), named in full, and its line posts to the account B1.4 maps it to (A1.2.5). The AI preparer never creates, edits or remaps an item; an item missing or mapped differently from B1.4 is a Question open to the reviewer, level blocks the close, and the form is not saved.

C0.5 **Projects.** "Project" means the QBO Project under B1.2. "Original job" means the Project of the contract on which the work was first done. "Job not identified" is the holding Project in B1.2.5.

C0.6 **Flags.** Flag types and levels are those in A4. Every flag a rule opens names its type, addressee and level in full.

C0.7 **No account, no posting.** If a rule would need an account that Part B and the client's extension log do not hold, B4.1.1 applies: a Question open to the reviewer, level blocks the close, nothing posted to that line, and a cash line goes to 14900 Pending: ask owner.

C0.8 **Recording, not paying.** Part C records payments the business has made. The AI preparer never initiates, approves or releases a payment and holds no QBO administrator rights (0.3).

---

*Source: Ledger Desk Rulebook v1, section C0, line 888, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C0 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
