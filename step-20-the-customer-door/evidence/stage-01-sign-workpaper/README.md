# Stage 1: sign_workpaper only returns a signing link (13 December 2026)

Muhammad's ask: once a reviewer can sign in to a chat, the AI could call `sign_workpaper` in the reviewer's name. It should only return a signing link. Failing test first.

## What was wrong

`sign_workpaper` was open to the reviewer role, and the door's `signWorkpaper` asked only who the caller was. In a reviewer's chat the model could sign. An older test (`test/tools.test.ts`, "signs for the reviewer") expected exactly that.

## What changed

- **The door** (`src/dsor/door.ts`) signs a workpaper only through the reviewer's own signed link: it must be signed by us, unexpired, made out to this reviewer, firm, client and month, be for workpapers, and list this workpaper with its current fingerprint. Anything else is refused as `AUTHORIZATION_DENIED` (or `APPROVAL_EXPIRED`), and the refusal is recorded like every other.
- **The tool** (`src/tools/index.ts`) signs nothing. It now takes the client and month with the workpaper ID, and returns the reviewer's own signing link, or the reason the workpaper can't be signed yet.
- **The month's Workflow** (`src/month/work.ts`) passes the link it already checked to the door, and uses the same fingerprint function as the door (`workpaperHash`).
- **Tests:** `test/dsor/sign-by-link.test.ts` (new, six tests). The `test/tools.test.ts` test was changed to expect a link instead of a signature. Seven older signing tests in `test/failure-cases.test.ts` and `test/quickbooks-export.test.ts` now sign through a link (`signingLink` in `test/kit.ts`). What they expect didn't change.

## Evidence

- `red-before-fix.txt`: six new tests failing on the old code, each because something was signed.
- `broken-on-purpose.txt`: the door's link check turned off on purpose. Five door tests fail. Restored afterwards: 17 of 17 pass.
- `after-fix.txt`: 601 Workers tests, 212 ledger tests, typecheck and the architecture check, all passing.

These were run in a copy of `venture/` on Claude's cloud computer. The Mac's installed packages don't run in the Linux shell Claude can reach. **Run `npm test` on the Mac before tagging.**

## Assumed by Claude

- The door should hold this rule, not only the tool, because any future tool or face calls the same door.
- The chat's signing link covers one workpaper and isn't kept in the month's link table. That makes it reusable until it expires. Signing twice changes nothing, because the store keeps the first signature.
- No web page follows a signing link yet. Building it is step 20's approval-page work, and its shape depends on your route decision.
- The ledger tests ran on PostgreSQL 16 because 17 isn't installed on Claude's computer.
- The approval screen's `screen` channel can't sign yet. It's added when the page exists.
