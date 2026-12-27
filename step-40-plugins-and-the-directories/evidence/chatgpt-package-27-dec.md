# The ChatGPT package, built and tried without ChatGPT

*27 December 2026, 23:10 to 23:13 UTC. Nothing was submitted, and ChatGPT was not used.*

## The package

- `node --test check.test.mjs`: 16 of 16 pass. Thirteen of them break the package in one way each, and each break is noticed.
- `node build.mjs`: a ZIP of five files. Two things are still owed in it: the video's address and the countries.
- The first check found a real fault: our subtitle, "Month-end close for accounting firms", has 36 characters and OpenAI takes 30. It is now "Month-end close for firms".
- The two sign-in addresses are the ones our live server publishes about itself. The website, support, privacy and terms pages answered 200.

## The tools behind the tests, on production

Called through the Ledger Desk connector in Claude, by the founder's own test account with the made-up client `mock_sample_2`. The tools were named by hand, so this shows what each tool answers. **It doesn't show that ChatGPT picks that tool.**

| Test | Tool | Answer |
| --- | --- | --- |
| Works 1 | `my_clients` | The one sample client, with November 2026. The account had one sample, not two |
| Works 2 | `what_needs_me` | Waiting for approval: 1 entry, 2 balances apart, 10 to sign, with the link to our page |
| Works 3 | `explain_balance`, R01 | Difference -420.00. Two lines fit, so it says it can't tell which, and that a person must check |
| Works 4 | `ask_books`, cash | 17830.40 USD at the end of 2026-11, "the balance in the books, not the bank's own figure" |
| Works 5 | `show_dashboard` | One row for November 2026 with what is left |
| Refused 2 | `what_needs_me` for `acme_9` | Refused: "You are not assigned to this client" |

Refused 1 and 3 have no tool behind them: no tool approves, signs or pays. Whether ChatGPT says so in words is seen only in ChatGPT.

**A test we changed because of this.** The old fourth test asked for fuel and expected "one figure". The true answer is 0.00 with a list of payments that nobody has sorted yet, which is right but a poor first test for a stranger. It now asks for cash. The fuel answer is written here so that the change hides nothing.

**A fault it showed again.** `what_needs_me` says of the bank difference "No line explains the difference", while `explain_balance` finds two lines that fit it. The accountant's try-out found the same sentence. It is on the list for the next release.

## Assumed by Claude

- None
