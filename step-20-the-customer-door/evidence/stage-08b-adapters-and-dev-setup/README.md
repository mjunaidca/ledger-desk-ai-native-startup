# Stage 8 (part 2): the WhatsApp and Telegram adapters, and setting up the dev branch (drafted by Claude, confirmed by me)

My picks (14 December 2026, 03:25 UTC): A yes, add the tables to the Neon dev branch; B yes, Hyperdrive, and I set the passwords; C no Telegram bot or Meta app yet, tests only; D Graph API v27.0 as a setting; E move the calls under `src/dsor/adapters/`, so rule B3 stays as written.

## What was built

| File | What it does |
| --- | --- |
| `src/dsor/adapters/channels/messaging.ts` | WhatsApp send and media download (two steps, the token only in a header, sent only to Meta's own https hosts, the file checked against Meta's fingerprint, 20 MB checked before and while downloading); Telegram sendMessage and getFile (plain file paths only); R2 keeps a file once; Whisper gets the audio as base64. Errors never carry a token. |
| `src/db/dev-setup.ts` | Adds what a database is missing, in order, each part in one transaction (our ledger, the door's records, the case file, sign-in's tables, the walls between sign-in and the records, the channel tables), then two logins. Run twice, it changes nothing and keeps the passwords. The password is quoted by Postgres itself. |
| `scripts/dev-setup.sh` | What you run in your own terminal against the dev branch: asks for the direct connection string without showing it, refuses a pooled address, waits for you to type `dev`, makes up both passwords and never shows them, then makes the two Hyperdrive configs with them. |
| `scripts/dev-setup-run.ts` | The Node part that script runs. |

Sign-in's login (`ledger_auth_login`) has sign-in's grants directly, because Hyperdrive cannot pass a starting role, and it may not become any other role. The records' login (`ledger_worker`) reads nothing until it steps into the app's role for one transaction, as before.

## Evidence in this folder

- `red-before-adapters.txt`: 15 of 15 failed first. `broken-on-purpose-adapters.txt`: 9 breaks, all make the run fail (one by crashing the test runtime rather than a clean failure).
- `red-before-dev-setup.txt`: 7 of 7 failed first. `broken-on-purpose-dev-setup.txt`: 5 breaks, all caught.
- `dev-setup-dry-runs.txt`: the set-up run against a throwaway Postgres, including as a non-superuser owner like Neon's, what each login could then do, and the whole zsh script with `cf` replaced by a stand-in.
- Tests that make logins give each test its own login name, because logins belong to the whole Postgres cluster and other test files run at the same moment; on a Neon branch they make none.

## Not done yet

- The script has not been run against Neon or Cloudflare: that is your run.
- Wiring sign-in, the approval page, `/api/v1` and the channels into the Worker (part 3).

## Assumed by Claude

- Meta serves media only from hosts ending in fbsbx.com, whatsapp.net or facebook.com.
- Neon's owner role can make these logins and hand the functions over, as the non-superuser run did.
- If `ledger_worker` already exists on the dev branch (from step 19), the script leaves its password alone and makes no Hyperdrive config for it; you would then need a new password for it, which I will ask before doing.
