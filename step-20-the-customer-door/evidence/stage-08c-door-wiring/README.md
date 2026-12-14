# Stage 8 part 3: the customer door wired into the Worker (14 December 2026)

What changed:

- `src/app.ts` (new). Composes sign-in (Better Auth at `/api/auth/*`), the approval page (`/approve`, `/resume`), `/api/v1/*` and the two webhooks (`/channels/whatsapp`, `/channels/telegram`) from the Worker's settings.
  - It is on only when all five core settings are there: `AUTH_DB`, `RECORDS_DB`, `BETTER_AUTH_SECRET`, `LINK_SECRET` and `APP_ORIGIN`.
    - Both secrets must be at least 32 characters.
    - The origin must be plain https.
    - Without these, the paths answer 404, as before step 20.
  - Each channel is on only with all of its own settings, the evidence bucket (R2) and speech to text (Workers AI). A channel that is off is not there at all.
  - Each request opens its own two connections (sign-in, records) and closes them once it is answered, after any channel work finishes.
- `src/db/auth-connection.ts` (new). Sign-in's own pool over its own Hyperdrive. It lives under `src/db/`, so rule B3 is unchanged.
- `src/index.ts`. Asks the door first, after the signed web event.
- `src/env.d.ts`. Adds the new settings and bindings.
- `test/app.test.ts` (new, 28 tests). None of them reaches a database.

Files here:

- `red-before-app.txt`. Run against a stub `src/app.ts`: 16 failed and 12 passed.
  - The 12 that passed only check that something is off, and a stub that is always off passes them.
  - The breaks below show those 12 tests failing when their guard is removed.
- `broken-on-purpose-app.txt`. 8 breaks, and all 8 were caught:
  - the short-secret check
  - https only
  - the evidence bucket required
  - WhatsApp's verify token required
  - the "channel off = not there" wrapper
  - `/api/auth/` with its slash
  - `RECORDS_DB` required
  - the `LINK_SECRET` checks
- `after-fix.txt`. 28 of 28 pass. The full Workers run passes 758 of 758, tsc is clean and the architecture check passes.

Not proven here (needs your set-up script run and a deploy):

- Better Auth over `pg` through Hyperdrive in the Workers runtime.
- Passkeys on the real origin.
- WhatsApp and Telegram calling in (pick C = c: no bot or Meta app yet).

Known gap, bigger than this stage: the month's coordinator and the chat still run only for a made-up firm loaded by a test. A signed-in real firm can sign in, see `/api/v1/me` and link a channel. But a month start, a link follow or a chat message for it stops with "This firm is not loaded". Loading a real firm from Postgres is the next stage.

## Assumed by Claude

- `pg`'s Pool works under Better Auth in the Workers runtime as it does in Node (the native tests use Node).
- Hyperdrive hands each request a usable connection string, so a pool of one per request is enough.
- The native suite did not need a rerun: none of the files it imports changed.
