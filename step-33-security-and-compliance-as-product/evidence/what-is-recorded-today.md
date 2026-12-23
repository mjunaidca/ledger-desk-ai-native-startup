# What Ledger Desk records today, before step 33 (23 December 2026)

Read by Claude from the code at `0e90566`. It names no framework and chooses nothing: the framework is my pick. Paths are under `venture/product/`.

| Event | Recorded today? | Where |
| --- | --- | --- |
| A read, proposal, approval or signature through the door, refusals too | Yes, before any answer | `src/dsor/door.ts` (`run`), table `door_decisions` |
| **A search of a client's documents** | **No record of who looked.** It checks the person's assignment itself and does not go through the door | `src/tools/search.ts` (`run`) |
| **A document opened from the approval page** | **No record of who looked.** The role and the assignment are checked | `src/approval/page.ts` (`showDocument`) |
| A sign-in, or a failed one | No lasting record found. A session row exists while the session does | `src/auth/auth.ts` |
| A person invited, given another role, or removed | The current state only, not who changed it or when | `src/auth/postgres.sql` (`auth_copy_member`) |
| A reviewer confirmed by the owner | The latest confirmation only; a new one replaces it | `src/auth/reviewer-check.ts` (`keepConfirmation`) |
| A passkey added or deleted, a password changed, AI apps disconnected | No lasting record found | `src/auth/passkey-guard.ts`, `src/auth/known-apps.ts` |
| A company key made or cancelled | Yes: who and when, never changed | `src/platform/api-keys.sql` |
| A firm's deletion | Yes: each store, when and how many | `src/deletion/schema.sql` |
| An export of a firm's data | No export tool exists | `../docs/privacy-notice.md` |
| The founder reading the database | Nothing records it | `../docs/privacy-notice.md`, question 4 |

## Kept with no end date today

`channel_codes` (unused linking codes, with a phone number) and `channel_messages` (`docs/stores.md`, section 8).

## Tests before any change

- Database tests: 738 of 738 passed.
- Workers tests: 1,739 of 1,742 passed in the full run. The three failures each ran out of their 15 seconds while other work ran on the same Mac. Their three files then passed alone, 50 of 50. The full run has not passed in one go on this branch yet.

## Assumed by Claude

- "No lasting record found" means none in the code or SQL files read; the live databases were not looked at.
- The three time-outs come from a busy Mac: the reruns fit that but don't prove it.
