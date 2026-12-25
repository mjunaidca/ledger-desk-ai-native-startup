# The first Codex review, held against the files on 25 December 2026

Claude read the files at commit `f09aebf` beside [`round-1.md`](round-1.md) and [`what-we-did.md`](what-we-did.md). It read code and test names and ran no product test: the product's packages were not installed where this was done. The last full run on record is [`../full-tests.txt`](../full-tests.txt), 24 December.

| # | Finding | In the files today | Still open |
| --- | --- | --- | --- |
| 1 | A listening app goes on hearing after its role is barred | `src/mcp/deliver-in.ts` asks the connect rule before each round (`mayStillHear`) | No |
| 2 | One passkey touch could approve another version | Recorded as fixed on 24 December, with a test and a broken guard. Not read again today | Not checked today |
| 3 | A barred person's app can still renew its sign-in | Unchanged on purpose: `src/auth/auth.ts` still grants `refresh_token`, and every call checks the rule | **Yes, by choice.** No test shows a renewed sign-in opening nothing after the bar |
| 4 | An error told a reviewer that another client's draft exists | Recorded as fixed. The page's list still makes two reads a moment apart | **Partly** |
| 5 | A stale page could approve rules taken back | Tests named "a stale yes does nothing" and "a version taken back since the page was opened is not reported as approved" are there | No |
| 6 | A save could write while a firm is erased | Fixed for a save that waits. A save under way when erasure begins is open for every table | **Partly**, product-wide |
| 7 | The page kept old words after a refusal | `web/src/pages/skills.tsx` clears them on a refused reload. No line there reloads when the page gets focus again, and no `finally` releases "busy" | **Partly** |
| 8 | The same draft or choice sent twice made two rows | Test "the same words sent twice are one draft" is there | No |
| 9 | A firm's skill holds only typed rules; the plan claimed every refusal is logged | Explained in `NOTES.md`, plan corrected. The shared skill's approval still has no audit row: it lives in `venture/skills/shared.json` | **Yes**, until the expert approves and we decide where that approval is recorded |
| 10 | The page named Claude and ChatGPT | It says "An AI app that supports skills ... Not every app does yet" | No |

## What changed on 25 December

Only the skill's sheet and its check. No product code changed.

- The expert's sheet, [`../../for-the-expert.md`](../../for-the-expert.md), now names the exact text by fingerprint, quotes the rulebook, and has a row for every "Never" line.
- [`../expert-sheet-check.mjs`](../expert-sheet-check.mjs) holds the sheet to the skill and the rulebook; each of its checks was broken once and failed ([output](../expert-sheet-check.txt)).
- Two places where the skill and the rule it names differ were found by reading and are marked on the sheet (rows 3 and 4). The skill's words were left as they are, so the text the expert reads is the text in the repo.

## Assumed by Claude

- "Still open" is Claude's reading of the code, not Codex's. A second Codex pass has not been run on these files.
- Finding 7's two missing lines were looked for by searching the page for `finally`, `focus` and `visibilitychange`.
