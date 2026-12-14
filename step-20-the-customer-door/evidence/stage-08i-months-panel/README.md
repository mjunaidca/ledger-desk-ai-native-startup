# The "Your clients" panel (14 December 2026, 07:40 to 07:46 UTC, cloud copy)

## Why
On staging there was no way to start a month from the screens: the API could, but only by a direct call while signed in.

## What changed
- `GET /api/v1/clients` lists the clients the signed-in person is assigned to, in their own firm. The firm and the person come from the session; nothing in the address can name another.
- The home page now has a panel per assigned client, `web/src/components/months.tsx`. It shows:
  - a month (last month by default)
  - where that month stands
  - a Start button, only on a month not yet started
  - a button for each page that waits for the person: the signing page carries `decision=sign`
- Starting only starts the month's Workflow (C+). Approving and signing stay on the Worker's own page, with a passkey.

## Tests
- **Red first:** `red-before-my-clients.txt` (2 new API tests).
- **Broken on purpose:** taking the firm and person from the address was caught (`broken-on-purpose-my-clients.txt`).
- **Workers:** 769 passed (`workers-after-months.txt`). Typecheck and the architecture check pass.
- **Browser check against the local Worker:** 8 of 8 passed (`months-panel-local.txt`; pictures `6-months.png`, `7-month-waiting-signature.png`).
- **A bug the browser check found and fixed:** an unstarted month showed the API's 404 message as an error, and no Start button appeared.

## Assumed by Claude
- The browser's own month check (YYYY-MM) is a convenience; the server checks the month again.
- "Last month" is counted in UTC, as the channels count the current month.

## On the Mac and live on staging (14 December 2026, 07:48 to 07:52 UTC)

Run by Claude on Muhammad's Mac. Nothing was committed, tagged or pushed, and no month was started.

| When (UTC) | What | Result | File |
| --- | --- | --- | --- |
| 07:48:39 | `npm test` | 769 Worker tests (51 files) and 278 native database tests (21 files) passed, 0 failed | `mac-tests.txt` |
| 07:51:03 | `npm run typecheck` | exit 0 | `mac-tests.txt` |
| 07:51:05 | `npm run check:architecture` | exit 0; its 11 break-on-purpose tests passed | `mac-tests.txt` |
| 07:51:06 | `npm --prefix web run build` | exit 0 | `mac-tests.txt` |
| by 07:51:57 | `npx cf deploy --mode staging --secrets-file .staging-secrets.env` | exit 0, version `e77f61dc-4cf0-4742-a783-04a4f8fdd94b` | `deploy.txt` |
| 07:52:15 | `GET /`, no sign-in | 200, and the new screens file holds "Your clients" | `smoke.txt` |
| 07:52:15 | `GET /api/v1/clients`, no sign-in | 401 "Not signed in." | `smoke.txt` |
| 07:52:17 | passkeys by role, dev branch confirmed, read-only transaction | owner: 1, reviewer: 1, AI preparer: 0 | `passkey-counts.txt` |

- **Closed since stage 8h:** the reviewer now has a passkey, so the reviewer can sign. Stage 8h's README says they had none, which was true at 07:42 UTC.
- **Going back:** the version before this one is `675663cf-427f-46f8-b49b-3c5f06889c7a`.
- **Not proved yet:** the panel while signed in on staging, a month run there, a live Claude answer, and a signature with the reviewer's passkey.

### Assumed by Claude in this run

- Muhammad's approval of the staging deploy covers this redeploy: the same Worker and the same dev database, with the panel that the planned live month needs.
- A passkey on the reviewer's account means the reviewer can use it on their own device. The database shows that it exists, not that it works.

## Muhammad's own screenshots from staging (14 December 2026)

Muhammad took these on his Mac and sent them in the project chat. Claude saved them in `staging-screens/`.

| File | Sent (UTC) | Shows |
| --- | --- | --- |
| `1-passkey-list.png` | 07:38 | The passkeys page with one passkey. The picture does not show whose account it is. |
| `2-home-as-reviewer-redacted.png` | 07:38 | The home page signed in as the reviewer, before the "Your clients" panel was live. Claude covered the email and the firm ID. |
| `3-passkey-added.png` | 07:51 | "Passkey added." on a real device. |

The database count at 07:52:17 came after the third picture and found one passkey for the reviewer.

### Assumed by Claude for the screenshots

- The third picture is the reviewer's account. The picture does not name the account, but the reviewer had no passkey at 07:42 and had one at 07:52.
- "Save all s as well" means save all the screenshots.
