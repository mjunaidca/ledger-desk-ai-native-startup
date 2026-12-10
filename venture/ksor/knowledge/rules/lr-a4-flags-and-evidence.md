---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "A4 Flags and evidence"
description: "Ledger Desk Rulebook v1, section A4: Flags and evidence."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section A4 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
#### A4.1 Flag types

| Flag | Meaning | How the entry is recorded | Default level |
|---|---|---|---|
| Pending | We do not know what the money is for, or (A2.3 step 5) we know it is owner money but its account cannot be named because S01, or for a corporation S03, is blank | The amount sits in 14900 Pending: ask owner, never in revenue or expense | Blocks the close (always) |
| Question open | We know what it is and record it normally, but something is unanswered (a document, a tax point, a split, a job, a duplicate) | In its normal account | Set by the rule that opens it |
| No document | We know what it is but the evidence A4.7 requires is missing | In its normal account (A4.8) | Information |

A4.1.1 A Question open names its addressee: owner, accountant or reviewer.

#### A4.2 Levels

| Level | Meaning | Effect |
|---|---|---|
| Blocks the close | The month cannot be locked while it is open, unless carried under A4.5 | Listed first at the close with amount |
| Needed before a filing | Must be answered before a tax return, sales tax return, payroll return or information return the accountant or provider prepares | Listed to the accountant at each close and before each filing date known to Ledger Desk |
| Information | Recorded for the record and the owner's report | Listed at the close |

A4.2.1 The reviewer may raise a flag's level and never lower a Pending flag below blocks the close.

#### A4.3 Flag record

Every flag holds: flag ID; type; level; addressee; entry reference; date and amount; party; the question in plain words; the AI's proposed treatment if any; date asked; dates reminded; carry count; answer, who gave it and date; the closing entry reference; and any standing instruction created (0.6).

#### A4.4 Clearing a flag

A4.4.1 **Pending** clears only by an entry that moves the amount from 14900 Pending: ask owner to the right account, dated in the earliest open month under A1.4, after the answer is received in writing (email or message kept as evidence).

A4.4.2 **Question open** clears when the answer is applied and, if the answer changes the recording, a correcting entry is posted under A1.4.

A4.4.3 **No document** clears when the document is attached.

A4.4.4 The AI preparer never clears a flag on its own reasoning; every clearance cites an answer or a document.

#### A4.5 Aging and carrying

A4.5.1 Each flag ages from the date asked.

A4.5.2 A blocking flag unanswered S21 working days after it was asked may be **carried**: the month may close with it open, and it is shown with its amount on the owner's report.

A4.5.3 A flag carried at S27 consecutive closes is escalated to the reviewer, who records in writing either a further carry with reason or a direct call to the owner.

A4.5.4 A Pending flag may not be carried if the total of all Pending items at month end exceeds S15, and no Pending item may be carried past the fiscal year end close.

#### A4.6 Listing schedule

A4.6.1 Weekly: all open owner questions, Pending items and No document items go to the owner in one list.

A4.6.2 Weekly: all open accountant questions go to the accountant in one list with source documents.

A4.6.3 At each close: every open flag, by level, with amount, age and carry count.

#### A4.7 Evidence required for every entry

| Event | Evidence required |
|---|---|
| Customer invoice, deposit request, change order | The QBO invoice, plus the signed estimate, contract or change order for the job |
| Customer payment | Check image, remittance, processor report line, or cash receipt |
| Bank deposit | Deposit slip or bank deposit detail matching the items |
| Supplier bill | The supplier's bill |
| Card or counter purchase | The receipt |
| Subcontractor bill | The subcontractor's invoice |
| Payroll run | The provider's payroll report |
| Processor payout and fees | The processor's report |
| Loan or lease payment | The lender's statement or the accountant's schedule |
| Bank fees, interest charged or earned by the bank, card rewards and cash back credits, transfers between own accounts | The bank or card statement line only |
| Owner money in or out | The bank line, plus the owner's written confirmation where A2.3 step 5 required a question |
| Sales tax payment or sales tax adjustment in the QBO sales tax center (C5.0, C5.5, C5.6, C4.13) | Payment: the return filed and the bank line. Penalty or interest adjustment: the agency's notice, or the return filed where it shows the penalty or interest. Use tax adjustment: the accountant's written figure (0.4.4). Adjustment that clears 25500 or a 24100 difference: the accountant's written direction (next row) |
| Close journal | The schedule or workpaper Part D names (for example the accountant's depreciation schedule) |
| Opening balance | The statement or the accountant's closing trial balance (TC15) |
| Accountant directed line (A3.2.2), including a 24100 difference cleared under C5.6 | The accountant's written direction |

A4.7.1 Evidence is attached to the QBO transaction or linked to it by a retrievable reference in the Ledger Desk document store.

#### A4.8 Recording with no document

A4.8.1 If the evidence is missing, the event is recorded from the bank or card line in the supplier's usual account, and a No document flag is opened.

A4.8.2 **Supplier's usual account** means the account used on that supplier's most recent entry in a month the reviewer has closed. If the supplier has no such entry, the line is TC14 Unknown and goes to 14900 Pending: ask owner.

---

*Source: Ledger Desk Rulebook v1, section A4, line 396, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section A4 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
