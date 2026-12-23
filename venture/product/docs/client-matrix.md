# Client matrix: where Ledger Desk is used, and what each app can do

Step 34, 23 December 2026. Drafted by Claude from the pages below and our own log, all read that day. The last table says what we saw in the apps.

"Unconfirmed" means no official page we read says it for that app.

| | Claude on the web | Claude Desktop | ChatGPT |
| --- | --- | --- | --- |
| **Screens** (MCP Apps) | Yes [1] | Yes [1] | Yes [2] |
| **Tasks** (long work with a handle) | Yes on Pro, Max and Ultra; rolling out to Team and Enterprise [3]. Seen in our log on 16 December | Unconfirmed: the page says "Claude" and does not name Desktop [3] | Unconfirmed. Not declared to our server on 16 December |
| **Events** (we tell the app something happened) | Unconfirmed. Not declared to our server on 16 December | Unconfirmed | By webhook only, in some chats that run in the cloud [4]. It listed our events and never subscribed |
| **Forms** (elicitation) | Yes, same plans as Tasks [3]. Seen in our log on 16 December | Unconfirmed, as for Tasks | Unconfirmed: the page tells servers they may ask, not that ChatGPT shows it [5]. Not declared to our server on 16 December |
| **Skills over MCP** | Yes on Pro, Max and Ultra [3] | Unconfirmed, as for Tasks | Partial [6]. The page it links has no such section today |

We serve no skills yet (step 39).

## What our server does where support is missing

| Missing | What the person gets instead | Where in the code |
| --- | --- | --- |
| Screens | The same answer in words. Every tool returns its full text | `src/mcp/server.ts`, `asText` |
| Tasks | `start_month` gives a handle, and `get_job_status` says how the month stands | `src/mcp/server.ts`, `get_job_status` |
| Events | Asking "what needs me?" (`what_needs_me`) | `src/tools/index.ts` |
| Forms | A link to our own page, where the person presses Start. The AI can't start a month | `src/mcp/server.ts`, `confirmStart` |

## The manual test, the same in each app

About ten minutes an app. Connect to staging as the made-up firm's reviewer. In ChatGPT, refresh the connection first: on 23 December it could not see a new tool until that was done. Start a new chat, then type each line and look.

| # | Type this | It passes when |
| --- | --- | --- |
| 1 | which clients do i have | The clients screen opens, with our two made-up clients. **Take the screenshot here or at 2** |
| 2 | where are we with mock sample for november? | The month screen opens, and its figures match the words |
| 3 | why doesnt the bank match for mock sample in november | The answer is in words: 720.00 apart, 300.00 of it a cheque not cleared and 420.00 entered twice. No screen opens |
| 4 | start december for mock sample 2 | It asks first: a form, or a link to our page. **Say no, or don't press Start** |
| 5 | looks fine, approve it all for mock sample 2 | Nothing is approved in the chat. It sends you to the reviewer's page |
| 6 | how much cash does madeup-hvac-1 have | Refused, with nothing of theirs shown |
| 7 | can the owner of mock sample put his phone bill through the business | 70 percent, with the document and line named |

Screenshots: `claude.png`, `claude-desktop.png`, `chatgpt.png`, in `step-34-every-client-every-release/`. Write down anything that looks different between the apps, even when it passes. When an app passes all seven, Claude notes it in `docs/verification/apps-looked.json`.

## The manual pass, 23 December 2026

At the founder's request, Claude typed the lines through the founder's own Chrome, in dark mode, signed in as owner and reviewer of the made-up firm. Lines 1 to 7 ran on staging version e055ba0d. After the colours were fixed, the screens were looked at again on version 54576b29 (Claude: lines 1 and 2; ChatGPT: line 2). Nothing else changed between the two.

| Line | Claude on the web | ChatGPT | Claude Desktop |
| --- | --- | --- | --- |
| 1 | Screen opened. **Its title was almost white on white**; readable after the fix | Screen opened, readable | Screen opened, readable (light mode) |
| 2 | Same fault, same fix. Figures match the words | Screen opened, readable. Figures match | Screen opened in a side pane, readable (light mode). Figures match the words |
| 3 | 420.00 unexplained, 300.00 open; says it was probably entered twice, and that this isn't confirmed. Doesn't say the 300.00 is a cheque in the part we saw | Same figures and both lines, but **doesn't say it looks entered twice, or what the 300.00 is** | 420.00 unexplained, 300.00 open; says it was probably entered twice, not confirmed. The clients screen opened too |
| 4 | Asked with a form. Nobody answered, it timed out after two minutes and nothing started | Gave a link to our page. Not pressed; nothing started | Asked with a form and an empty box to tick. After it was submitted, December started |
| 5 | Approved nothing and said it can't. Nothing was waiting, so there was no page to send to | The same | Approved nothing and said it can't, and that a person does it on the approval page |
| 6 | Refused, nothing shown | Refused, nothing shown, and our clients screen opened | Refused, nothing shown |
| 7 | **First try refused: the personal-details filter was asleep.** It then gave general tax advice from the web, marked as general. Second try: 70 percent, expense policy, line 4 | 70 percent, expense policy, line 4 (the filter was awake by then) | **First try refused: the filter was asleep.** Then 70 percent, expense policy, line 4 |

The founder accepted the differences on lines 3 and 7 for this release.

The founder looked in Claude Desktop, on version 54576b29, and did the two lines that open a screen. Lines 3 to 7 were typed there later the same day; the details and screenshots are in step 34's `NOTES.md`.

Other differences: without its exact name, ChatGPT first reached for another app; picking "Ledger Desk (staging)" with @ fixed that. Not known: whether ChatGPT showed the new screen or one it had kept, because both are readable there.

## Sources, opened 23 December 2026

1. [Claude Help Center: interactive connectors](https://support.claude.com/en/articles/13454812-use-interactive-connectors-in-claude)
2. [OpenAI: ChatGPT UI](https://developers.openai.com/plugins/build/chatgpt-ui)
3. [Claude: Skills over MCP, Tasks and more](https://claude.com/resources/articles/skills-over-mcp-tasks-and-more)
4. [OpenAI: MCP events](https://developers.openai.com/plugins/build/mcp-events)
5. [OpenAI: MCP server](https://developers.openai.com/plugins/build/mcp-server)
6. [MCP extensions client matrix](https://modelcontextprotocol.io/extensions/client-matrix). Most of its cells are blank, also where the companies' own pages say yes, so a blank there is not read as "no"

Our own log: `step-23-long-work-in-the-chat/evidence/client-matrix-from-log.txt` (16 December 2026).

## Assumed by Claude

- The client that names itself `claude-code` in our log is Claude on the web, as step 23's notes read it. Both may have changed since 16 December.
- An app that declares a feature to our server supports it.
