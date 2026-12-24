# Ledger Desk's MCP tools (step 21)

> Drafted by Claude, confirmed by me (15 December 2026). The first line is mine, typo fixes only.

Ledger Desk's tools let anyone work on accounting books in Claude or ChatGPT, and they never let AI do it all own judgment.

The connector at `https://ledger-desk-staging.mr-junaid-ca.workers.dev/mcp` offers seven tools to Claude, ChatGPT and other AI apps. They are the same tools the product's own chat uses. The firm comes from the sign-in, never from what the AI sends; the role and the client assignment are checked in code on every call. No tool approves, posts or signs: those stay with the reviewer, through a signed link.

| Tool | What a person uses it for | Reads or writes | What it refuses or will not do |
| --- | --- | --- | --- |
| `what_needs_me` | "What needs me?", "what's left this month?" | Reads | A client you are not assigned to; another firm's clients |
| `open_document` | Look at a receipt, bill or voice note someone sent | Reads | Documents outside your firm; it never decides anything |
| `draft_entry` | Turn one document into a draft entry, or a question when something is missing or unclear | Writes a draft or a question | Both at once; anything it cannot read from the document and the rules; posting |
| `answer_question` | Keep a person's own answer to one of the worker's questions | Writes the answer | Answering for the person: only what the person just said |
| `explain_balance` | "Why doesn't the bank agree?" | Reads | Guessing: when two lines fit, it says it can't tell which; when the statement is the wrong month, it says so |
| `ask_books` | Spend, profit, cash, what customers owe, compared with another period | Reads | Adding up anything itself outside the books; drafts are not counted as booked |
| `start_month` | Start one client's monthly close | Starts the month's Workflow | Posting; a month already started is not started twice |
| `search_documents` (step 32, not on staging yet) | "What does the policy say about phone bills?" | Reads | Showing a line that isn't close enough: it says the documents don't answer and offers to ask the reviewer; choosing between the client's policy and our approved rule |
| `show_dashboard` (step 38, on staging) | "How are all my clients doing?", "who has the least cash?", "what has fuel looked like for six months?" | Reads | Any part or data not on its fixed lists; a figure, title or word sent by the AI; the whole screen when one client named isn't yours; adding clients together; a supplier's name for a viewer |

## How we know they work

- Tests: `test/mcp/` (sign-in, firm walls, each tool) in the full run, 964 Workers and 360 database tests passing on 15 December 2026.
- Live: `step-21-your-product-as-an-mcp-connector/evidence/claude/` and `evidence/chatgpt/`, including one goal that chained six tools (`evidence/claude/7-*`, `8-*`).
- Scores: receipts 8 of 10 right with none wrong; tool choice 19 of 20.

## Assumed by Claude

- The "reads or writes" column is taken from each tool's `readOnly` flag and description in `src/tools/index.ts`.
- (Step 38, 24 December 2026) The `show_dashboard` row is drafted by Claude, confirmed by me. The parts are in [`parts.md`](parts.md).
- `start_month` not starting a month twice comes from its description and tests in earlier steps; I did not re-run that test alone today.
