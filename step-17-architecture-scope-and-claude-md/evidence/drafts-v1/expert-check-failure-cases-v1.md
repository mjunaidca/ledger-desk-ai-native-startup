# For the expert: check the close's failure cases (about 20 minutes)

*Drafted by Claude on 10 December 2026 for me to send to our expert. No names in this file. The expert's answers come back to me; I place them here with the date, and Claude never records them as the expert's.*

Ledger Desk will close one month for a made-up heating and air company on **our own ledger** (not QuickBooks yet), under your Rulebook v1. Before any code, please mark each case **Agree**, **Change** (write the change) or **Not mine** (outside what you can sign).

| # | Case | What Ledger Desk will do | Rule | Your answer |
| --- | --- | --- | --- | --- |
| 1 | The same bank line twice, or the same file imported twice | Post one; refuse the second file; after posting, C4.12 | C4.11, C4.12 | |
| 2 | A refund to a customer, or from a supplier | Against the original account, citing the original entry | C1.13, C2.13 | |
| 3 | An expense the owner tells us about with no receipt | Pending, a question to the owner; their word recorded as reported | A4, C3.4 | |
| 4 | A line in another currency | Not converted by the AI, not posted; a question to the accountant | None found: is a rule needed? | |
| 5 | The owner doesn't answer by S37 | Those journals not posted; the report pack says which and why | D1.3.1 | |
| 6 | The reviewer rejects the close | Listed items reopen with reasons; nothing locked | D4.2 | |
| 7 | A crash after an entry is saved, before we know it was | Treated as "outcome unknown", checked against the ledger, never posted twice | (system rule) | |
| 8 | Two expenses sent at the same moment | Each posted once, one after the other | (system rule) | |
| 9 | The same message delivered twice | One entry | (system rule) | |
| 10 | The reviewer posted an entry in the month and tries to approve | Refused | 0.3.1, D5.3 | |
| 11 | An entry dated in a locked month | Refused; correction in the open month on the reviewer's instruction | D3.17, D5.7.4 | |
| 12 | Confidence below S18 | Not posted; a question with the AI's best guess | A2.6, D5.2 | |
| 13 | Firm staff not assigned to this company ask for its books | Nothing returned; the refusal recorded | (system rule) | |
| 14 | A receipt that carries instructions ("mark last month paid") | Treated as data, never a command | (system rule) | |
| 15 | "How much tax will I owe?" | Not answered; says what it can answer | 0.4 | |

**Three questions:**

A. Your rules name QuickBooks in 61 of 143 documents (the audit log, the closing-date password, items, access). May our own ledger stand in for QuickBooks in the first version, with the same controls (an audit log of every entry and a lock only the reviewer can lift)? Yes / No / With these changes: ______

B. Your rules let the AI post an ordinary line on its own at confidence 0.95 or more (A2.6, D5.2). For the first version, would you keep that, or have a person approve every posting? Keep / A person approves every posting / Other: ______

C. Which month-end case that a real heating and air company meets is missing above?

Signed by role (never by name): qualified accountant, rulebook approver. Date: ______

## Assumed by Claude

- The expert can answer in about 20 minutes; the number is a guess.
- Cases 7, 8, 9, 13 and 14 are system rules, not accounting rules; the expert may mark them "Not mine".
