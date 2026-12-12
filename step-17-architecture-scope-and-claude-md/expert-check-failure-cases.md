# For the expert: check the month's failure cases (about 25 minutes)

*Drafted by Claude on 12 December 2026 for me to send to our expert (version 3, for the product chosen at the Idea gate; version 2 is in `evidence/drafts-v2/`). No names in this file. Not sent; kept for when I want these answers, with no date set. The expert's answers come back to me; I place them here with the date, and Claude never records an approval.*

Ledger Desk will work for an accounting firm. For one made-up client and one month, in a QuickBooks sandbox, it prepares the month under your Rulebook v1, proves twelve balances and hands the firm's reviewer the workpapers and the breaks. Nothing posts until the reviewer approves. Before any code, please mark each case **Agree**, **Change** (write the change) or **Not mine** (outside accounting).

| # | Case | What Ledger Desk will do | Rule | Your answer |
| --- | --- | --- | --- | --- |
| 1 | A balance does not tie out | Posts no balancing amount; the break goes to the reviewer for its own approval | D2.1.2 | |
| 2 | The books change after we read them | The workpaper shows what was read and flags the change; not signed until re-read | None found: is a rule needed? | |
| 3 | A post to QuickBooks times out | Treated as "outcome unknown", checked against the books, never posted twice | (system rule) | |
| 4 | The same approval arrives twice | One entry | (system rule) | |
| 5 | The approval does not match the entry | Refused | (system rule) | |
| 6 | A reviewer who prepared any entry in the month tries to approve it | Refused; another reviewer decides; with only one human the month cannot close | 0.3.1, D4.2 | |
| 7 | A preparer asks about a client they are not assigned to | Refused; nothing shown | (system rule) | |
| 8 | A figure was relayed by another tool, not read by us | Labelled "reported"; the workpaper is a draft and cannot be signed | None found: is a rule needed? | |
| 9 | A statement is missing for an account | The workpaper says so; the balance is not marked proved | D2.1.1 | |
| 10 | A routine entry has a wrong category but the totals agree | It passes the batch approval; we measure how often on a test set and show the reviewer a sample | A2.6, D5.2 | |
| 11 | A new vendor appears | Its own approval, never the batch | None found: is a rule needed? | |
| 12 | The client withdraws our access to QuickBooks mid-month | The month stops and says why | (system rule) | |
| 13 | The client's books are a spreadsheet, not QuickBooks | We read an export, prepare and prove only; approved entries go back as a file for the firm to enter; we never write to the spreadsheet | See question G | |

**Seven questions:**

A. Rule 0.3 and setting S08 say the reviewer is "a named Ledger Desk person". When an accounting firm is our customer, may the **firm's own qualified accountant** be the reviewer for its clients (still never the preparer, never an AI)?

B. **Approval by exception.** We propose that one approval covers the month's routine entries that follow an approved rule and tie out, and that each break, each new vendor and each entry above a limit needs its own approval. Which rules may ride in the batch? Is setting S15 the right limit, or should a firm set its own?

C. **Two additions to D2.1.1.** A workpaper also shows (1) the open items carried from last month and (2) a preparer field and a reviewer field. Agree, change or refuse?

D. **The first twelve.** We start with R01, R03, R04, R05, R06, R08 and R09 (against a third party's statement) and R07, R10, R11, R18 and R27 (against the books' own lists). Is that the right first twelve of your 27?

E. For case 10, what share of a batch should the reviewer look at, and is a sample acceptable at all?

F. Which month-end case that a real firm meets is missing above?

G. **Books kept in a spreadsheet.** Your rules name QuickBooks (mostly as QBO) in 61 of 143 documents (for example, R07 compares with QuickBooks' list of undeposited items). For a client on a spreadsheet, which of the first twelve reconciliations still work from an export, and which need a different comparison? May the firm's reviewer confirm that an export is the client's books as of its date, so a workpaper built on it can be signed?

Signed by role (never by name): qualified accountant, rulebook approver. Date: ______
