# Stage 8 (part 1): links, codes and message IDs in Postgres (drafted by Claude, confirmed by me)

Stage 7 kept which number belongs to which member, the one-time codes and the message IDs in memory. This part puts them in Postgres, behind the same firm wall as the door's records, and adds a limit on wrong codes.

## What was built

| File | What it does |
| --- | --- |
| `src/channels/schema.sql` | Four tables. Links and wrong tries carry the firm, behind the forced firm wall. Codes and message IDs carry no firm; the app cannot read them at all. Four functions, run as `channel_router` (a role that cannot log in), do the lookups that must happen before a message's firm is known: claim a message ID once, find a number's member, put a code (replacing the old one), take a code once. |
| `src/channels/postgres-store.ts` | The store over those tables, as the app's role. |
| `src/channels/links.ts` | Five wrong codes an hour per member, then refused (checked before the code is looked at, so a refused try does not use up a real code). The in-memory store now keeps only the firm and user of a link, not the role a caller claimed. |
| `src/db/records-connection.ts` | `noFirm()`: one transaction as the app's role with no firm set, for those lookups. The usual `tx()` still refuses a missing firm. |
| `src/api/v1.ts` | Too many wrong codes answers 429 with a plain message. |

## Evidence in this folder

- `red-before-store-memory.txt`: 2 of 8 store rules failed on the in-memory store first (it kept the caller's role in a link; no wrong-try limit).
- `red-before-store-postgres.txt`: 11 of 11 failed against a stub.
- `broken-on-purpose-store.txt`: 8 breaks. 7 caught. Break 6 (wrong tries counted across firms by user ID) was not caught, because the firm wall on `channel_misses` also stops it; two guards for one case, as with stage 7's Telegram group check.
- First run over Postgres: 1 test failed for the wrong reason (the local harness logs in as a superuser, which may become any role). The test now uses the Worker's own login (`ledger_worker`), which cannot become `channel_router` or read the codes.

## Not here yet

- The WhatsApp, Telegram, R2 and Whisper adapters are written and tested in the cloud copy (15 tests, 9 breaks), but they break architecture rule B3, so they wait for your pick E before they come to your Mac.
- Nothing has been applied to Neon (pick A) and no Hyperdrive config exists (pick B).

## Assumed by Claude

- Five wrong codes an hour is Claude's number.
- Old message IDs and run-out codes are never cleared yet; a clean-up job belongs to a later step.
- PostgreSQL 16 in the cloud copy behaves like 17 on your Mac and Neon for these tables.
