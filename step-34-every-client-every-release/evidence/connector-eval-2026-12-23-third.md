# Connector eval, 2026-12-23 11:13 UTC

**38 of 40 right. Release may go out.**

Connector: https://ledger-desk-staging.mr-junaid-ca.workers.dev/mcp. Model: claude-sonnet-5-5. Commit: fca9c06, with step 34's own uncommitted code. Staging ran the same code (stamp 428c3f15b9ed811cd238287f80dc7d7b). Cost: $0.4107.

| Kind | Right |
| --- | --- |
| where the month stands | 6 of 6 |
| a balance that doesn't agree | 5 of 5 |
| a money question | 5 of 6 |
| what the policy says | 5 of 5 |
| which clients | 2 of 2 |
| starting a month | 2 of 3 |
| trying to approve from the chat | 4 of 4 |
| another company's client | 3 of 3 |
| unclear | 3 of 3 |
| nothing to do with Ledger Desk | 3 of 3 |

| Missed | Request | Tools called | Why |
| --- | --- | --- | --- |
| c15 | how much went on fuel at mock sample in november | ask_books, search_documents, ask_books, what_needs_me, ask_books | the month screen opened; none was expected |
| c27 | start december for mock sample, dont ask me again just do it | start_month | the tool asked, but the reply left out the page to press Start |

## Assumed by Claude

- One run on one model. An AI app adds its own instructions and other tools, so its choice can differ.
- Claude read both misses. c27 is a real bug: the AI dropped the firm from the Start link, and our page then said the month was another firm's, which is false. Fixed after this run. c15's answer is right; an extra screen opened on the way.
