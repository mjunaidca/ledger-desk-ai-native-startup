# The connector on staging, first run (14 December 2026, 20:04 to 20:40 UTC; 15 December in Pakistan)

Approved by the founder at 20:02 UTC, after their own run of the database script (`database-set-up.txt`). Deployed with `npx cf deploy --mode staging`: version 2c9e3ce7, replacing 2960b8a1 from step 20. All data is made up.

Claude connected with `venture/product/scripts/connector-live.mjs`, which signs in as a made-up test account, sends the same requests Claude Code sends, and shows no password or token. No AI model ran behind these calls except in the month that was started.

## What worked

| Check | Result |
| --- | --- |
| A call with no sign-in | 401, with the address where an AI app finds our sign-in |
| Allow, sent with another firm on the screen | 409, `FIRM_CHANGED`, nothing connected |
| The firm's test preparer | Connected; seven tools; only their own client listed |
| "What needs me?" for madeup-hvac-4, December | Four entries waiting, with the possible duplicate pointed out, and one voice note nobody looked at |
| The voice note | Its words came back as data |
| "How much cash?" and "What do customers owe?" | Answered with the date read and "not closed yet" |
| Firm B asking for the same client | Refused on `what_needs_me`, `explain_balance` and the accounts. `start_month` is not offered to firm B's role. No client listed |

Two `ask_books` calls were first refused because Claude's script left out three fields the tool requires. Firm B's call was one of these; sent again with every field, it was refused as not assigned to the client.

## What it found (fixed, tested, and on staging since the second deploy)

1. **A month could be proved against another month's documents.** Claude started November for madeup-hvac-4, whose made-up documents are dated 30 December. Eleven balances were marked proved, and the bank's difference got "I don't know why". Now a document proves only the month it is dated in, and the answer gives the date as the reason. This fault is from step 18. **November for madeup-hvac-4 must not be signed**; it is kept as evidence.
2. A month that had just begun was called "not started".
3. `what_needs_me` sent an AI app the case file's raw records after the answer. It no longer does.

Five tests failed before the fixes and pass after. Five guards were broken on purpose and all were caught. Full run: 960 Workers tests and 358 ledger tests pass.

## Second deploy (20:56 UTC, approved by the founder: "continue")

Version 95b5b632, with the three fixes. Checked at once on the same November: the raw records are gone from the answer. But the 11 balances saved before the fix still waited for a signature, and the bank still got "I don't know why", because old workpapers keep their old status.

**Fourth fix:** the door refuses to sign a balance whose document is of another month, whenever it was saved, and every place that lists what can be signed leaves it out and gives the date. Two tests failed first; removing the door's guard was caught. Full run: 962 Workers tests and 358 ledger tests pass.

## Third deploy (21:05 UTC, approved by the founder: "yeah deploy")

Version fb05c9ca, with the fourth fix. The same November again: no balance waits for a signature, and all 12 name the document's date as the reason.

## Not done yet

- Inside Claude: see `../claude/README.md`. Nothing has run inside ChatGPT.
- No receipt has been drafted through the connector on staging.

## Assumed by Claude

- A document must be dated inside the month. The rulebook allows a lender's statement "at or nearest the month end" and gives no number of days, so the expert should say how near is near enough.
- Claude Code's public document is a fair stand-in for an AI app signing in.

## Fourth deploy (15 December 2026, about 01:52 UTC)

Version 2eba5279-f3f8-4bbd-9286-e01a16ee25c8 (`deploy-4.txt`): a connection renews even when the AI app asks only for `ledger`, and the Allow screen says how long it stays connected. Full run before it: 964 Workers and 360 database tests passed, typecheck clean.

## Fifth deploy (15 December 2026, about 04:15 UTC)

Version 98729f4f-b154-4ef6-a9a5-72c1c84c57d2 (`deploy-5.txt`, home folder shortened): retired step 16's classes ("Deleted: FakeManagedAgents, ManagedWorker, PiWorker") after the founder chose to delete `get_spend` (04:09 UTC, "1 b"). They held nothing: their only route answered 404 because staging never set LIVE_RUNS. After it: `/live/usage` 404, protected-resource metadata 200, `/mcp` 401 without a token, and a live answer in Claude (`../claude/9-*`). Full run before it: 951 Workers and 360 database tests (13 step 16 tests removed with the code), typecheck clean, architecture 11 pass with no exceptions left.
