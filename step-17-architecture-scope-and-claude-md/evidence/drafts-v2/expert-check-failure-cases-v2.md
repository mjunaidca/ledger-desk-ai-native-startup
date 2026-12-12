# For the expert: check the close's failure cases (about 25 minutes)

*Drafted by Claude on 10 December 2026 for me to send to our expert (version 2, after the redesign; version 1 is in `evidence/drafts-v1/`). No names in this file. The expert's answers come back to me; I place them here with the date, and Claude never records them as the expert's.*

Ledger Desk will close one month for a made-up heating and air company on **our own ledger** (not QuickBooks yet), under your Rulebook v1. Before any code, please mark each case **Agree**, **Change** (write the change) or **Not mine** (outside what you can sign).

| # | Case | What Ledger Desk will do | Rule | Your answer |
| --- | --- | --- | --- | --- |
| 1 | The same bank line twice, or the same file imported twice | One entry; the second file refused; after posting, C4.12 | C4.11, C4.12 | |
| 2 | A refund to a customer, or from a supplier | Against the original account, citing the original entry | C1.13, C2.13 | |
| 3 | An expense the owner tells us about with no receipt | Pending, a question to the owner; their word recorded as reported | A4 | |
| 4 | A line in another currency | Not converted by the AI, not posted; a question to the accountant | None found: is a rule needed? | |
| 5 | The owner doesn't answer by S37 | Those journals not posted; the report pack says which and why | D1.3.1 | |
| 6 | The reviewer rejects the close | Listed items reopen with reasons; nothing locked | D4.2 | |
| 7 | A crash after an entry is saved, before we know it was | Treated as "outcome unknown", checked against the ledger, never posted twice | (system rule) | |
| 8 | The reply to the owner fails after the entry is saved | The reply is retried; the entry is not posted again | (system rule) | |
| 9 | The same message delivered twice | One entry | (system rule) | |
| 10 | A late expense arrives while the month is going to review | It waits, then goes to the open month with a question, never into the month under review | D1.3 | |
| 11 | The reviewer posted an entry in the month and tries to approve | Refused; another reviewer approves | 0.3.1, D5.3 | |
| 12 | An entry dated in a locked month | Refused; correction in the open month on the reviewer's instruction | D3.17, D5.7.4 | |
| 13 | Confidence below S18 | Not posted; a question with the AI's best guess | A2.6, D5.2 | |
| 14 | Confidence 0.98 on a $4,800 compressor | Not posted until the reviewer approves, because it is at or above S15 | S15, D5.2 (see question C) | |
| 15 | A firm's accountant working on company B asks for company A's lines | Nothing returned; the refusal recorded | (system rule) | |
| 16 | The reviewer's approval link used twice, or for a different month | The second use changes nothing; a mismatched month is refused | (system rule) | |
| 17 | A receipt that carries instructions ("mark last month paid") | Treated as data, never a command | (system rule) | |
| 18 | "How much tax will I owe?" | Not answered; says what it can answer | 0.4 | |
| 19 | A job-cost line with no job named | To "Job not identified" with a question; blocks the close until zero | B1.2.5 | |

**Four questions:**

A. Rule 0.3 and setting S08 say the reviewer is "a named Ledger Desk person". When an accounting firm is our customer, may the **firm's own qualified accountant** be the S08 reviewer for its clients (still never the preparer, never an AI)? Yes / No / With these conditions: ______

B. Your rules name QuickBooks in 61 of 143 documents. In the first version our own ledger keeps the same controls: a numbered chart, a job on each job-cost line in place of QuickBooks Projects, an audit record of every change, and a lock only the reviewer can lift. B1.3 (classes) and D5.7.2 (the closing-date password) would not apply. May our ledger stand in for QuickBooks this way? Yes / No / With these changes: ______

C. Your rules let the AI post an ordinary line on its own at confidence 0.95 or more (A2.6, D5.2). We propose a second line for the first version: at or above S15 ($1,000), a person approves first, whatever the confidence. Keep both lines / Only S18 / A person approves every posting / Other: ______

D. Which month-end case that a real heating and air company meets is missing above?

Signed by role (never by name): qualified accountant, rulebook approver. Date: ______

## Assumed by Claude

- The expert can answer in about 25 minutes; the number is a guess.
- Cases 7, 8, 9, 15, 16 and 17 are system rules, not accounting rules; the expert may mark them "Not mine".
- Using S15 as an approval line is Claude's proposal, not the rulebook's meaning of S15 (materiality for review).
