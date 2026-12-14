# Stages 2 and 3: sign-in (Better Auth) and the one tenant module

Drafted by Claude, confirmed by me.

What it proves: who is calling, which firm and which role come only from a signed-in session, re-read from the database on every request; firm membership has one source (Better Auth's `member` table), copied by a database trigger into the door's records in the same transaction.

| File | What it shows |
| --- | --- |
| `red-before-tenant-module.txt` | The 17 tenant tests written first: 10 failed because the module did not exist yet (the 7 role-table and copy tests already passed) |
| `broken-on-purpose-workers.txt` | Three guards removed one at a time in `src/auth/tenant.ts` (door copy not checked; firm taken from an `x-firm-id` header; role not re-read): each made tests fail; restored, 17 of 17 pass |
| `broken-on-purpose-postgres.txt` | Three guards removed one at a time in `src/auth/postgres.sql` (door role can read `session`; firm delete allowed; member copy trigger missing): 1, 1 and 8 tests failed; restored, 22 of 22 pass |
| `after-fix.txt` | Full runs: 618 Workers, 234 native, typecheck, architecture checks |

Found while building: when a member asks to switch to a firm they are not in, Better Auth refuses and leaves them in no firm at all (active firm cleared). That fails closed, so the test states it.

Code: `src/auth/roles.ts` (one role table), `src/auth/auth.ts` (Better Auth 1.7.30, organization + passkey plugins), `src/auth/tenant.ts` (`resolveCaller`), `src/auth/postgres.sql` (grants, copy triggers, firm-delete refusal), `src/auth/schema.generated.sql` (Better Auth's own tables, checked by a test). Tests: `test/tenant/`, `test/native/auth-postgres.node.ts`.

## Assumed by Claude
- The roles in `src/auth/roles.ts` follow your 01:23 UTC picks: owner, admin, reviewer, preparer, viewer, plus a limited client role for the client's owner. What each role may do (the table itself) is Claude's draft.
- Better Auth 1.7.30 has no passkey step-up option (it is in the 1.8 beta), so stage 5 builds our own with @simplewebauthn/server.
- PostgreSQL 16 in the cloud copy behaves like Neon's 17 here.
