# Step 21 notes

**Done when (my picks, 14 December 2026, 20:02 UTC: 1c, 2d, 3a, 4a; Claude joined them into one sentence, and I confirmed it at 20:03 UTC; on 15 December 2026, 01:45 UTC I picked A from Claude's options, which removes the receipt-inside-the-app clause):** Step 21 is done when Ledger Desk works inside both Claude and ChatGPT; "what needs me?" is answered, and "why doesn't the bank agree?" is answered with the real line or "I don't know"; 8 of 10 receipts are drafted right with none wrong, and the AI picks the right tool in 18 of 20 requests; and a person from firm B who tries to reach firm A's work is refused.

*Before 01:45 UTC on 15 December it also said "a receipt already sent to us becomes a right draft there". See "Deviation" below.*

**Where the product runs:** staging https://ledger-desk-staging.mr-junaid-ca.workers.dev. Production came later, in step 26: https://ledger-desk-prod.mr-junaid-ca.workers.dev.

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## Where it stands

| Part of "Done when" | Now |
| --- | --- |
| Works inside Claude and ChatGPT | Done on staging. Claude since 14 December 2026, 21:06 UTC (`claude.png`, `evidence/claude/`); ChatGPT since 15 December 2026, about 00:36 UTC (`chatgpt.png`, `evidence/chatgpt/`). MCP Inspector's command-line mode listed the seven tools on staging (`evidence/inspector/`) |
| The jobs finished there | Both jobs the sentence now names are done. "What needs me?" is right in both apps. "Why doesn't the bank agree?" names the two real lines (L1 and L1-again, 420.00 each) in both apps and says it can't tell which is the extra one. A receipt becoming a new draft: not done yet live (see Deviation below); the same path passes in `venture/product/test/mcp/server.test.ts` ("opens the document as a picture, then drafts the entry") on made-up data |
| 8 of 10 receipts right, none wrong | 8 of 10, none wrong (it was 0 of 10 before). Ten new documents: 6 of 10, none wrong. `evidence/slice-03-after-score/` |
| 18 of 20 on tool choice | 19 of 20, one model, one run. `evidence/tool-selection/` |
| A person from firm B is refused | Passes in `venture/product/test/mcp/`, and refused on staging (`evidence/staging/`) |

## Deviation: the live receipt

The "Done when" asks for a receipt already sent to us to become a right draft inside Claude and ChatGPT. On staging that was not shown. Telegram is the only way a document reaches us, the Mac could not open Telegram, and on 15 December 2026 at 01:20 UTC Muhammad wrote that step 21 is about adding the MCP server for ChatGPT and Claude. Claude read that as option B, skipping the live receipt for this step, because the README asks for the connector working in Claude, ChatGPT and the Inspector, which it does. Muhammad confirmed it at 01:30 UTC ("yeah update done when no telegram") and picked option A for the new sentence at 01:45 UTC. The receipt-to-draft path is shown by tests on made-up data and by the receipts score (8 of 10, none wrong), not live inside an AI app. The receipt-in-the-app part is not done yet; it is no longer in the "Done when".

*Added 25 December 2026: still not done.* Claude searched the NOTES and evidence of steps 22 to 43 for a receipt that became a draft from inside Claude or ChatGPT on a live Worker, and found none. Step 22 did not show it either, although the close of this step moved it there. The two nearest things are not the same thing:

- Step 22 shows the four receipts sent by Telegram in step 20 as draft entry cards inside Claude and ChatGPT ([walkthrough](../step-22-your-first-mcp-app/evidence/full-ui-walkthrough/README.md), picture 5). They were drafted by the Telegram worker, not from the AI app.
- Step 24's whole-month run on staging drafted a move from a receipt ([step 24 NOTES](../step-24-security-review-before-any-user/NOTES.md), "Item 2, the clean run"). A script drove it through our own site, not through an AI app.

The same path still passes on made-up data in `venture/product/test/mcp/server.test.ts`.

*Added 27 December 2026: shown in part.* On 26 December, on staging, a receipt became a draft from inside ChatGPT and from inside Claude, in two made-up firms: the paper was opened, the question was answered with it, and the draft names the paper it rests on. The times and IDs are in [the record](../step-23-long-work-in-the-chat/evidence/live-2026-12-27/README.md). The paper came with the sample client. A receipt that a person had just sent in is still not shown.

## What was done

- Seven shared tools for our chat and for AI apps; none approves, posts or signs. Stateless `/mcp` with `createMcpHandler`, sign-in through Better Auth (public client documents only, one firm per connection, 15-minute tokens with renewal).
- Fixes from the Codex review (`evidence/codex-review/`), and fixes found by using it on staging; the last refuses to sign a balance whose only document is of another month (`evidence/staging/`).
- Live in Claude (14 December) and ChatGPT (15 December) on made-up clients. ChatGPT's 15-minute logout was found live and, on my answer that it is ours to fix, fixed in the product (test first, version 2eba5279): any app that asks for `ledger` now gets a connection that renews (`evidence/chatgpt/`).

## Checklist evidence

| README item | Where |
| --- | --- |
| `/mcp` with `createMcpHandler`, Better Auth, Inspector, Claude, ChatGPT | `evidence/inspector/`, `claude.png`, `chatgpt.png`, `evidence/claude/`, `evidence/chatgpt/` |
| Same tool layer as the worker, with a test | `test/mcp/server.test.ts` ("the same tools as our own chat"), `test/seven-tools.test.ts` |
| Descriptions, schemas, structured output, annotations | `evidence/inspector/tools-list.txt` |
| Financial answers by typed queries, cited; viewer can't see owner-only lines | `test/ask-books.test.ts`; `test/mcp/server.test.ts` ("pay, for a viewer, on every way in") |
| Role checked on every call; instructions in a record treated as data | `test/mcp/server.test.ts` ("a tool the role may not use is refused", "a role that changed", "words in a record ... come back as data") |
| Tool-selection eval | 19 of 20, `evidence/tool-selection/` |
| Tenant isolation through an AI app | `test/mcp/server.test.ts` ("company A ... reaches nothing of company B"), `test/tenant/`; refused on staging (`evidence/staging/`) |
| Reflection and what I would do differently | Written by me, 15 December 2026 (below) |
| Practice questions | 10 of 11 right, answered without AI, 15 December 2026 (below) |
| `docs/mcp-tools.md` | Confirmed by me, first line mine (04:09 UTC) |


## Founder decisions at close (15 December 2026, 02:16 UTC: "accepting your recs")

- **Receipt live inside an AI app:** moved to step 22, whose MCP App gives the upload a screen. Telegram already proves the receipt path in step 20.
- **MCP Inspector:** the command-line run (seven tools listed, `evidence/inspector/`) stands; its web screen stalled on a macOS pop-up nobody answered.
- **Production:** none in step 21, whose README asks only for the staging Worker (instruction 5). Staging is `https://ledger-desk-staging.mr-junaid-ca.workers.dev` (connector at `/mcp`), version 98729f4f since 04:15 UTC.
- **`get_spend`: deleted, my pick (04:09 UTC, "1 b").** Claude first recommended deleting it, then held back because it thought staging held step 16's runs; it did not (their only route answered 404 because staging never set LIVE_RUNS). So the whole step 16 spend stack went: `get_spend`, the made-up sample books, the Pi and Managed comparison workers and Anthropic's test double, their contract tests, the Promptfoo provider and asserts, and the `/live` routes. The cases and results in `evals/golden/` and `evals/results/` stay as evidence; the code is at the tag `step-16-done`. Staging deploy 5 (version 98729f4f) retired the three classes. The architecture check now has no exceptions. The old `ledger-desk-dev` Worker of 10 December still has the classes; its next deploy retires them, so it waits for my go-ahead. Anthropic's Managed agent made in step 16 is untouched on Anthropic's side.
- **`docs/mcp-tools.md`:** confirmed by me, with my own first line (04:09 UTC).

## Practice questions (answered without AI)

Practice: 10 of 11
Missed: question 11 (not answered), Domain 5 (5.1 Security Review and Threats)

My answers: 1 C, 2 B, 3 A, 4 D, 5 C, 6 A and B, 7 D, 8 B, 9 A, 10 D, 11 left blank. Checked against the README's key by Claude: 10 of 11 right. Missed: question 11 (not answered), Domain 5, Trust: Security, Compliance and Honest Evidence (5.1 Security Review and Threats): text inside a tool's result is data, not instructions.

## What I would do differently (my pick)

For now I do A and B and C: start from the three questions before writing any tool; test inside ChatGPT on day one, not at the end; write the target scores before the build.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| The connector's live runs and tool-choice checks | about $1.80 | this step's `NOTES.md`, grade table: "about $1.80 of the $3 limit" |
| **Recorded in all** | **about $1.80** | The row above |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Gilsdorf round: self-grade against the rubric (Claude's grade, 15 December 2026, 01:35 UTC, for me to confirm or change)

| Part | Grade | Why |
| --- | --- | --- |
| Real evidence (2) | 2 | One goal in Claude chained six tools with no help and stopped short of anything it could not prove (`evidence/claude/7-*`, `8-*`); Live in Claude and ChatGPT on staging with screenshots of every part of the "Done when" (`claude.png`, `chatgpt.png`, `evidence/claude/`, `evidence/chatgpt/`), on version 2eba5279 |
| Builds what the step asks (2) | 1.5 | Everything in the README is built; the Inspector shows only its command line, and `venture/product/docs/mcp-tools.md` is not written yet (mine to write) |
| Tested and measured (2) | 2 | 951 Workers and 360 database tests (964 before step 16's 13 spend tests were removed with their code) pass, typecheck and architecture check clean (`evidence/final-run/`); 8 of 10 receipts, 19 of 20 tool choice |
| Honest reasoning (1) | 1 | The skipped receipt, the 5 timeouts in an earlier run and the open faults are written down |
| Safety, isolation, privacy, spend (2) | 1.5 | Firm B refused in tests and live; an unassigned client refused live in Claude and ChatGPT; made-up data only; about $1.80 of the $3 limit. Open: the owner password I pasted in chat is not reset yet, and the made-up accounts' passwords appeared in Claude's session log and must be changed |
| NOTES in my own words (1) | 1 | Reflection lines, what I would do differently and the practice score are mine |

**9.5 out of 10 now.** What is still short: no receipt drafted live inside an AI app (moved to step 22), and the Inspector ran from its command line only. The Codex pass for this step is in `evidence/codex-review/`.

The architecture check still passes with one known exception: `src/tools/get-spend.ts` reaches the books without the door, allowed "until step 18" and now overdue.

*Added 25 December 2026:* three lines in this section were written at 01:35 UTC on 15 December and went out of date the same morning. `get_spend` and its file were deleted at 04:09 UTC ("Founder decisions at close" above), so the exception is gone and `venture/product/src/tools/get-spend.ts` no longer exists. `venture/product/docs/mcp-tools.md` was written and confirmed at 04:09 UTC ([the file](../venture/product/docs/mcp-tools.md)). Whether the two password items in the safety row were closed is not recorded in this step's folder.

## My answers to Claude's two questions (15 December 2026, 01:45 UTC)

1. A customer adds us to ChatGPT by hand and is logged out every 15 minutes: whose problem? "Ours. Our session shall be long, with access and refresh tokens, where refresh renews."
2. Two lines fit the gap: say which, or say "can't tell"? "Yeah, tell don't know."

## Where it runs

- Staging: https://ledger-desk-staging.mr-junaid-ca.workers.dev, connector at https://ledger-desk-staging.mr-junaid-ca.workers.dev/mcp
- Production: none yet. The step asks for the staging Worker only ("deploy to your staging Worker and connect it", step 5 of the README); the production Worker is not created.
- *Added 25 December 2026:* true for step 21 at its close. The production Worker was created in step 26 ([step 26 NOTES](../step-26-first-users/NOTES.md)); its address is at the top of this file.

## Decisions

| When | Decision | Who decided |
| --- | --- | --- |
| 14 Dec 2026, 19:59 UTC | An answer given through an AI app is marked as that app's record and stays in the reviewer's sight (a) | Me |
| 14 Dec 2026, 20:02 UTC | Below 95% sure the worker keeps asking (a). Look again after 50 receipts on staging | Me (my first pick; after arguing for b, Claude recommended a, and I accepted) |
| 14 Dec 2026, 20:02 UTC | Deploy this version to staging once the database script has finished, within the $3 limit | Me |

## Assumed by Claude

- Skipping the live receipt (option B, as Claude read Muhammad's 01:20 UTC message) is the deviation a grader should read here, not in the thread.

- "ok accept all" covers the three things asked in the message before it: a) for below 95% sure, the deploy to staging after the script, and the password reset.

- 25 December 2026: the self-grade of 15 December is this step's Gilsdorf round, so its heading now says so; the grade is unchanged and is written "out of 10". The `Practice:` and `Missed:` lines repeat the sentence under them. The search for a live receipt read NOTES and evidence text in steps 22 to 43, not every screenshot. The reflection was moved to the end unchanged.

## Reflection (my words)

- **What I learned:** A tool has value only when it is designed for a real task and can work seamlessly in integrated workflows an AI worker executes.
- **What was hard and how I got past it:** Taking the decision to redesign the tools was difficult, but a few hours spent now have proved it is the correct base. We now judge based on end-to-end tasks and goals.
- **What I will learn next:** I will test them on Telegram by 18 December 2026.
