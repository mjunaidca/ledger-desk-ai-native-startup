# The home page's opening month, on staging and production, 20 December 2026

The change heard in rehearsal cycle 1 and picked by the founder ("1a"): the home page opens each client on the month that waits for a person, not always on last month. Code: `product/src/month/opens-on.ts`, `GET /api/v1/clients/:clientId/month`, `product/web/src/components/months.tsx`. No database part. Made-up people only.

**Not on a commit:** both deploys were built from the working folder on top of `4715efb`, before the founder's commit. `docs/deploy.md` asks for the same commit; the founder's next commit holds this code.

| Step | What | Result | File |
| --- | --- | --- | --- |
| 1 | All tests | 1,416 Workers and 649 database tests, both typechecks, the architecture check: all pass. The first run had 1 failure: the screens' bundle had an old fingerprint of its sources; rebuilt, the screens themselves were unchanged | |
| 1 | Guards broken on purpose | 5 of 5 caught | `../../../../step-26-first-users/evidence/opens-on-guards-broken-2026-12-20.txt` |
| 3 | Before, on staging's old version `204788fe` | Copperleaf October waiting; the page opened on 2026-11, no signing page offered; **2 actions** at the fewest | `staging-before.txt` |
| 3 | Staging deploy | `2358326d-f93e-41a8-abe1-b82fca521d95` (was `204788fe`) | `staging-dry-run.txt`, `staging-deploy.txt` |
| 4 | After, the same waiting month | opened on 2026-10, signing page offered at once; **1 action**; signed; 3 of 3 planted breaks | `staging-after.txt` |
| 4 | The usual month, a fresh firm; the red-team tool probe | all passed, $0.032539; 44 checks, 0 not as they should be | `staging-e2e.txt`, `staging-redteam-tools.txt` |
| 5 | Production deploy, the founder's yes ("you have all approvals") | `761e730b-0f98-42d7-b018-d6ca66fe451b` (was `f9fb68bf`) | `prod-dry-run.txt`, `prod-deploy.txt`, `prod-smoke.txt` |
| 5 | Cross-tenant suite, with 10 new checks for the new route | 84 checks, 0 not as they should be; firm 2 refused firm 1's Copperleaf | `../cross-tenant-2026-12-20-run-2.txt` |
| 5 | Production's log | 606 entries, all "ok", no exception | `prod-log-cpu.txt` |

## Two things to know

**The upload used more CPU this time: 109 ms**, against 44 ms in cycle 1 and 48 ms on staging, for the same package. The Free plan's published limit is 10 ms, and Cloudflare has cut off requests over it before (19 December). It finished "ok". Why it was higher is not known.

**Chrome could not always reach `workers.dev` from the Mac's network that day.** Four runs of the cross-tenant suite stopped at the sign-in page before any check (`prod-cross-tenant-run-1` to `run-4`). Measured: Chrome to production failed in about half the tries and to staging in some, while Chrome loaded three other sites 15 times of 15 and Node reached production 15 of 15. The cause is not known. The scripts now send the test browser's requests through Node when `LD_NODE_NET=1` is set. A real reviewer on such a network would see the page fail to load, which is one more reason for our own domain before a real firm.
