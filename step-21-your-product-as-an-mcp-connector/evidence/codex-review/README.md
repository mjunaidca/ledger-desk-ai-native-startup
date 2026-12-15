# Codex's review of the connector, and what was done (15 December 2026)

Codex read the step's code without our grades and ran no tests. Its own words are in `codex-said.txt`, unchanged except that the folder path on my computer was shortened: 1 blocker, 8 major and 2 minor findings. Claude wrote a test for each before its fix. Paths are under `venture/product/`.

| # | What Codex found | What was done | Test |
| --- | --- | --- | --- |
| 1 | Blocker. A person in two firms who switched firm in another tab as they pressed Allow could connect the other of their firms | The screen sends the firm it named. Our sign-in compares it with the same session read that makes the connection, and refuses if they differ | `test/mcp/sign-in.test.ts` |
| 2 | A viewer, refused pay in `ask_books`, could read it in the chart and in `what_needs_me` | One rule in `src/books/pay.ts`, used by every tool: a viewer gets totals and counts. `explain_balance` leaked too and Codex had not listed it | `test/mcp/server.test.ts` |
| 3 | The AI app can write an answer the person never gave | Partly. Such an answer is marked "as written down by an AI app", and a document it closed with nothing to book stays on the reviewer's list. A separate confirmation by the person is not built | `test/mcp/server.test.ts` |
| 4 | The same receipt sent again in other words made a second draft | One document makes one entry. The same figures return the entry already there; other figures are refused until the reviewer rejects the first | `test/failure-cases.test.ts`, `test/mcp/server.test.ts` |
| 5 | What customers owe failed on our own ledger: it was asked for a month where it needs a day | The door passes the month's last day. The test runs on real Postgres | `test/native/cross-client-ledger.node.ts` |
| 6 | A client kept as a spreadsheet cannot be read from an AI app | Not fixed: an export lives with its month and is opened only there. The answer now says so plainly | `test/mcp/server.test.ts` |
| 7 | An entry that may have reached the books was said to be left out of the figures | It now says it is not known | `test/ask-books.test.ts` |
| 8 | A comparison for cash or what is owed was ignored in silence, and comparisons cited one side | Refused with the reason; both periods are cited | `test/ask-books.test.ts` |
| 9 | A voice note opened from an AI app gave neither sound nor words | It gives the words kept beside it, as data, after the same checks | `test/mcp/server.test.ts` |
| 10 | If only the reply failed, the sender was told nothing was recorded | It says the message was handled and only the answer was lost | `test/channels/channels.test.ts` |
| 11 | The injection test passed even if the attack text had vanished | It now demands the exact words, inside the fence and nowhere else, with nothing proposed or posted | `test/mcp/server.test.ts` |

Ten of the new or changed tests were seen failing on the old code. The rest, in `test/mcp/server.test.ts`, could not load on the old code, so each was shown to work by breaking its fix.

**Broken on purpose:** 18 guards. 17 were caught at once. Removing the look for an earlier entry was not, because a second guard covers new entries; a test with an entry drafted before this step now catches it.

**After the fixes:** 955 Workers tests and 358 ledger tests pass, the type check is clean and the architecture check passes 11 of 11. One older test drafted 23 entries from one receipt; it now has 23 receipts.

Not checked: nothing here has run on staging or in Claude or ChatGPT.

## Assumed by Claude

- A viewer needs how many things wait, not what they say.
- One document is one cost. A photo of two receipts becomes a question.
- The list of pay accounts comes from rulebook B2 (class TC08); the expert has not checked it.
