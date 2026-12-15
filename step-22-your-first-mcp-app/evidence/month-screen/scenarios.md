# Month screen scenarios (step 22, 15 December 2026)

Asked for after the mid-review ("think about all scenarios and test"). Each row is one way the month screen could say something untrue, hide something, or act when it shouldn't. Tests: `venture/product/test/month-view.test.ts`, `test/native/screens.node.ts`, `test/mcp/server.test.ts`.

| # | Scenario | What could go wrong | What the screen does now | Test | Broken on purpose? |
| --- | --- | --- | --- | --- | --- |
| L1 | Preparer with an open question | Lands on a list they can't act on | Opens on open tasks | `landOn` tests | Yes, failed |
| L2 | Reviewer with an open question and entries waiting | Approves around a question | Opens on open tasks; the strip counts the 4 entries | `landOn` tests | Yes, failed |
| L3 | An entry nobody is sure reached the books | Someone posts it again | Opens on progress for everyone; every view says it (S3) | `landOn`, S3 | Yes, failed |
| S1 | Viewer (totals only) clicks "1 thing to answer" | Screen said "Nothing to answer" (untrue) | Says one thing waits and they may see how many, not what | S1; viewer data test | Yes, both failed |
| S2 | Reviewer on review while a balance is apart | The break is hidden | Says how many are apart, and that those can't be signed until explained | S2 | Yes, failed |
| S4 | A list is empty but the count is not | "Nothing" said when something is there | "Nothing" only when the count is 0 | S4 | Not separately |
| S5 | Preparer opens review | Thinks they can approve | Says only a reviewer who prepared nothing this month approves | S5 | Not separately |
| S6 | Reviewer opens review with a question open | Misses the question | Says it still waits and its entry will join the list | S6 | Not separately |
| S7 | Entries wait, nobody asked the reviewer | Looks approvable | Says the reviewer hasn't been asked; no approval button | S7 | Not separately |
| S8 | Screen opened earlier, read later | Old state taken as now | Each view says when Ledger Desk read the month; "Look again" rereads it | S8 | Yes, failed |
| S9 | Month not started | Looks clean | Says it has not started | S9 | Not separately |
| G1 | Words from a document | Shown as HTML | Text only; source check | screens.node | Yes, failed |
| G2 | Screen opens an address it chose | Sends you somewhere else | Only links from the server's result | screens.node | Yes, failed |
| G3 | Screen calls a tool that approves, posts or signs | The AI app approves | Source check refuses it; the server also lists only tools the role may use | screens.node; MCP role tests | Yes, failed |
| G4 | Buttons too small or with no words | Can't tap or hear them | 44 px, words on each | screens.node | Yes, both failed |
| G5 | Claude repeats the whole list under the screen | You read it twice | Note read first; Claude said one line live | MCP "note first" test; screenshot 5 | Yes, failed |
| T1 | An AI app with no screen | Gets nothing | Same text as before | existing text tests | From step 21 |
| T2 | Another client's ID | Shows another client | Refused at the door | step 21 cross-client tests | From step 21 |
| D1 | Same button pressed twice | Two answers | Button disabled while busy; the same call twice is one call | step 21 attempt ID | Not in this step |

**Not tested yet:** the "Look again" click live (it ran within the same minute, so the time did not change); a press of "Use the suggestion" (waits for you); ChatGPT.

## Assumed by Claude

- Times are shown in UTC, because the server does not know your time zone.
- A reviewer can answer questions, so a reviewer with one lands on open tasks.
- The rows marked "Not separately" share code with a row that was broken on purpose; each has its own passing test.

## Added after the Codex review (15 December 2026, 09:16 UTC)

| ID | Scenario | Test | Seen live |
| --- | --- | --- | --- |
| A1 | A reviewer opens a link: every entry shows its account lines, debit and credit | `test/native/entry-card.node.ts` | Lines seen in Claude's cards (`evidence/after-codex/1-*`) |
| A2 | A reject link says reject, never approve; an unknown decision offers nothing | `test/approval/page.test.ts` | Yes (`evidence/after-codex/3-*`, `4-*`) |
| M1 | A reviewer's marks come back in a new conversation, for that person only | `test/mcp/server.test.ts` | Not yet: the connector is signed in as a preparer |
| M2 | Two screens mark different entries at once: both marks kept | `test/mcp/server.test.ts`, `test/month/drafts.test.ts` | No |
| Q1 | A holding-account question goes to the chat, not a free-text box | `test/month-view.test.ts` | No: none open in the made-up month |
| B1 | A month of 1,000 items sends at most 100 of each, with the true counts, under 128 KB | `test/month-view.test.ts` | No |

