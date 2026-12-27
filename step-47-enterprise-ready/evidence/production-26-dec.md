# Step 47 on production, 26 December 2026

*Written by Claude from the report of the thread that works on the Mac.*

**A later release the same day, 16:47 UTC, repaired the support form.** It was version `13aab63e`, with this one as its way back: [record](../../step-51-capstone-demo-day/evidence/release-26-dec.md). Production has run a newer one since 27 December: [record](../../step-51-capstone-demo-day/evidence/last-release.md). What follows is about the morning's release.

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

**One firm can't reach another's data: 84 checks on this version, 11:09 to 11:12 UTC, all as they should be.** No answer of 500 or more, and nothing had to be asked twice: [every check](cross-tenant-production-2026-12-26.txt). The people in it sign in with our own passwords, so it doesn't try a firm's own sign-in.

**What was different this time:** the test browser used TLS 1.2 without QUIC. The Mac's network reset Chrome's usual connection to both sites, and the first try stopped there, before any check. The suite's code and the site's settings are unchanged. The checks are about what the server answers to whom, and that doesn't depend on the kind of connection.

**Not checked on production:** a firm's own sign-in with a real identity provider, a signed-in person's pages on this version, and the status board's time. The board was measured on [staging](status-board-staging.md#the-repaired-version-26-december-2026-1012-to-1013-utc).

## Assumed by Claude

- None
