# Stage 6: the small API, and the person speaking in the chat

Run in Claude's cloud copy (Node 24, PostgreSQL 16) on 14 December 2026, 02:15 to 02:35 UTC. Drafted by Claude, confirmed by me.

## What was found first

Until now, the chat's tools ran as the client's AI service identity (a preparer), whoever was typing. A viewer chatting would have had the AI preparer's tools. Now the signed-in person is the speaker, and each tool checks:
- the speaker's own role, read again from our records;
- the speaker's firm;
- the speaker's assignment to the client named.

One conversation belongs to one person. A start from the chat now starts as the person, not as the AI.

## What was built, each test first

| Part | File | Tests | Red first |
|---|---|---|---|
| The speaker in every tool check, and one person per conversation (`askAs`) | `src/tools/index.ts`, `src/worker/close-worker.ts`, `src/worker/contract.ts` | `test/tenant/speaker.test.ts`, 10 | `red-before-speaker.txt`: 9 of 10 failed (the viewer-can-read test passed already) |
| `/api/v1`: me, a month's status, start, the month's own approval link as the page's address, the stop switch, chat. Nothing approves or signs. | `src/api/v1.ts` | `test/api/v1.test.ts`, 15 | `red-before-api.txt`: 15 of 15 failed against the stub |

## Guards broken on purpose

`broken-on-purpose.txt` has 10 breaks. Two went unnoticed at first:
- The firm check was hidden behind the assignment check.
- A firm taken from the query was not looked for inside the month's key.

Both tests were tightened and both breaks redone. All 10 are now caught.

## The three ways to reach firm A from firm B (my Done when)

`test/api/v1.test.ts`, "the wall between firms", tries four ways: a firm in the query, a firm in two headers, a firm in the body, and a chat message saying it is for firm A. Only firm B is ever reached. A removed member is refused on the next request. A press from another website is refused.

## Not done yet

- The API and the approval page are not wired into `src/index.ts`. That needs Better Auth's database bound to the Worker (Hyperdrive, stage 8).
- There is no route listing a person's clients yet.
- The approval page address the API gives says "approve" even when the month waits for a signature.

## Assumed by Claude

- Chatting needs the same roles as reading a month's status (staff and the client's own owner). Each tool then checks the person again.
