# Inside Claude, on staging (14 December 2026, 21:06 to 21:09 UTC)

Version fb05c9ca on `ledger-desk-staging`. The founder added the connector and signed in himself. Claude typed the three requests in the founder's Claude chat (Sonnet 5.5), with made-up data only. Claude's own memory was on in that chat ("read memory"), so the model may have known the project; the figures came from Ledger Desk. Screenshots are cropped to the conversation.

| Asked | Answer | Verdict |
| --- | --- | --- |
| What needs me for madeup-hvac-4 in December? (`../../claude.png`) | Four waiting entries, prop_162 marked a possible duplicate of prop_157, one voice note nobody opened; says it can't approve or sign | Right: the same list as the direct call |
| Open that voice note; draft it if it is new (`2-voice-note.png`) | Not drafted: it is the cost already in prop_151. It also says prop_151 credits accounts payable while the note says cash | Right, and it found a real fault in an entry drafted in step 20 |
| Why doesn't the bank agree for November? And my other clients? (`3-why-not-agree.png`, `4-what-to-do.png`) | The only document is dated 30 December, so it was not used; send November's. This sign-in has no other client | Right for this case, but the reason is a missing document, not a line |

## Not shown yet

- A receipt turned into a new draft inside Claude: the only undrafted document was a cost already drafted.
- "Why doesn't the bank agree?" answered with the real line: no staging client this sign-in can open has such a break.
- ChatGPT and MCP Inspector.

## Assumed by Claude

- The voice note and prop_151 are the same 30.00 purchase (same supplier, day and amount). Only the person who sent them can confirm.

## Added 14 December 2026, about 23:03 UTC

Claude started November 2026 for the made-up client `madeup-hvac-5` from the founder's Claude chat, then asked "Why doesn't the bank agree for madeup-hvac-5 in November 2026?" (`5-why-not-agree-real-line.png`). The answer: difference -420.00; two lines fit exactly, L1 and L1-again ("Parts", 3 November), both marked cleared; Ledger Desk can't say for certain which is the extra one; the other 11 balances agree and wait for the reviewer; nothing posted. This is the "real line" answer the step asks for. The two lines have no supplier, so the "recorded twice" check did not fire and the answer stays "two lines fit".

## Added 15 December 2026, about 02:00 UTC (version 2eba5279)

Asked "what needs me for client madeup-hvac-1 in December 2026?" as the made-up preparer, who is assigned only to madeup-hvac-4 (`6-unassigned-client-refused.png`). Ledger Desk refused and named the one client the account has; Claude offered to run it for that one instead. This is the role and assignment check on a live call, inside one firm. The firm B refusal is in `../staging/`.

## One goal, many tools (15 December 2026, about 02:15 UTC, version 2eba5279)

One request in claude.ai as the made-up preparer: "get client madeup-hvac-4's December 2026 ready for the reviewer: find what needs me, open anything nobody has looked at and draft it if new, answer open questions from the documents, tell me whether the bank agrees for November and December, and what we spent on parts in December. Don't approve or sign anything."

Claude chained six Ledger Desk calls on its own (`7-one-goal-tool-chain.png`): what_needs_me, open_document, explain_balance for November, explain_balance for December, ask_books (spend), then draft_entry. The answer (`8-one-goal-answer.png`):

| Part | What Ledger Desk said | Verdict |
| --- | --- | --- |
| Unread voice note ("pay $30 cash for parts, 11 December") | Opened it; filed question q_324 instead of a draft, because it looks like the same purchase as prop_151 and the note does not say which account paid | Right: it asked instead of booking a possible double |
| Four drafts waiting | Listed them; flagged prop_162 as a possible duplicate of prop_157 | Right |
| Bank, November | "Can't tell yet": the only statement is dated 30 December | Right: "I don't know" with the reason |
| Bank, December | Not proved yet, so no difference to explain | Right |
| Parts spend in December | $0.00 booked; drafts not counted, and it did not add them up itself | Right: the number comes from the books, not the model |
| Approve or sign | Nothing approved or signed | Right |

Not used, correctly: start_month (the month was already started) and answer_question (no question had an answer in the documents). This made one write on staging: question q_324 on made-up data.

## After step 16's spend tool was removed (15 December 2026, about 04:17 UTC, version 98729f4f)

"For madeup-hvac-4, what did we spend on fuel in December 2026, and what still needs me?" (`9-spend-after-get-spend-removed.png`). Claude used ask_books and what_needs_me. It said nothing is posted for fuel in December and named the one waiting fuel draft (prop_144, $45.20) without adding it in. One weakness, shown honestly: it asked ask_books for a supplier named "Fuel" rather than the fuel account; the answer was still right because nothing is posted, but a posted month could give a wrong zero. Logged for step 22.
