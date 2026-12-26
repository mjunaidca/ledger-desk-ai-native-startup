# Step 47 on production, 26 December 2026

*Written by Claude from the report of the thread that works on the Mac.*

**Address:** https://ledger-desk-prod.mr-junaid-ca.workers.dev

| What | Result |
| --- | --- |
| Commit and build stamp | `510d970c` (pull request 39), `e2b036c3ad093ea0792c981c408542e6`: the stamp staging served at 10:48 UTC too |
| Version | `eed0394b-e81d-49f8-986b-04833f0bc5b3`, deployed 10:45:13 to 10:46:16 UTC. Way back: `5f86441e-613c-41fc-aca2-5278a18e77b0` |
| Backup before the database parts | Proven by restoring it: 110 of 110 tables, 5,224 rows |
| The three database parts | Rehearsed and undone first, then added by the founder's own command |
| Front page, how it works, security, pricing, support, sign-in, sign-up | All answered 200 |
| `/sign-in?error=SIGN_IN_FIRST` | 200 |
| The connector without signing in | 401: it asks for sign-in |
| Switching passwords off without signing in | 401: refused |
| The sandbox | Off, as it is by default. It needs a yes of its own |

**Not done yet: the 84 checks that one firm can't reach another's data, on this version.** The first try stopped before any check, because the Mac's connection was reset. A second was running when this was written. Until its result is here, only the tests before the release show the walls for this version.

**Not checked on production:** a firm's own sign-in with a real identity provider, a signed-in person's pages on this version, and the status board's time. The board was measured on [staging](status-board-staging.md#the-repaired-version-26-december-2026-1012-to-1013-utc).

## Assumed by Claude

- None
