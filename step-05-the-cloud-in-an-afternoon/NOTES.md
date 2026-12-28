# Step 5 notes

**Done when:** we have a TypeScript Worker here `venture/toolkit/cloud-afternoon/` with three routes: `/hello`, `/count/<company>` and `/rows`; three tests pass (company A sees only A's rows, A asking for B's rows gets nothing, no company set gets nothing), and the owner-role tests failed first when FORCE ROW LEVEL SECURITY was removed; `cloud.png` shows the deployed `/rows`; and every resource is deleted, as `CLEANUP.md` records.

**Status (9 December 2026):** tagged `step-05-done` (commit 5d16a64, 4 December 2026). 8 of 8 wall tests pass, and the 3 owner-role tests failed first with FORCE off ([evidence/wall-tests-mac.md](evidence/wall-tests-mac.md)); the final run before deletion is in [evidence/final-test-run.txt](evidence/final-test-run.txt). Every cloud resource is deleted ([CLEANUP.md](CLEANUP.md)); spend was $0. Practice questions: 10 of 10, answered after the tag. No defence is due in this step. Open: three gaps that can't be shown on a deleted database (worker-role tests never seen failing, `WITH CHECK` and `INSERT` untested, the NULL "no company" case); each is carried to step 20 as a test to write first, in `venture/docs/learn-next-tracker.md`.

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## Alert first

Rule for this step: we turn on a billing notification in the Cloudflare dashboard and note the Neon plan's limits, both here, and nothing deploys until both are set.

- **Cloudflare:** a budget alert, "Billing Budget Alert", at **$5 USD**, emailed to me (Account settings > Alerts), set on 3 December 2026 before the first deploy. Evidence: `alert-cloudflare.png`, the saved alert's edit page (Claude covered my email address before saving it). The edit page shows no product filter.
- **Neon:** a separate free organization, `ledger-desk-academy`, with one project of the same name (Postgres 18, AWS us-east-2), made only for this academy (see the decision log). Free plan limits from [Neon's plans page](https://neon.com/docs/introduction/plans) (updated 1 December 2026): 100 CU-hours of compute per project per month, compute up to 2 CU and scaling to zero after 5 minutes idle, 1 GB of storage per project (20 GB across the org), 5 GB of data transfer out per project per month, 10 branches per project. Hitting a limit suspends compute or blocks writes until the next month; it never deletes data and never bills. Neon's API for this project showed the same 1 GB and 2 CU limits and a quota reset on 1 January 2027.
- **Order:** the alert was set before the first deploy; its screenshot and the Neon limits were recorded after the deploy (3 December 2026). "Set before the deploy" rests on my word and the thread: my first screenshot of the alert form went to Claude at 19:27 UTC, the deploy ran at about 20:15 UTC.

## What I did
We made a CF Worker for a multi-tenant setup.

Facts behind it:
- `venture/toolkit/cloud-afternoon/`: a TypeScript Worker, `ledger-desk-toolkit`, with `/hello`, `/count/<company>` (a Durable Object named `company:<company>`) and `/rows` (Neon table `notes`, row-level security enabled and forced, policy `USING` and `WITH CHECK` on `app.company_id`, set per transaction with `set_config(..., true)`).
- Two database roles, neither with BYPASSRLS: `toolkit_owner` owns the table, `toolkit_worker` is the Worker's login with only `SELECT` and `INSERT`. `scripts/setup-db.ts` makes them with random passwords and writes them into the git-ignored `.dev.vars` without printing them.
- No company set: the Worker refuses with 400 before any query, and the database returns zero rows if a query runs anyway (both are tested).
- Tests on my Mac against Neon: with FORCE off, the 3 owner-role wall tests failed (shop A saw shop B's rows; no company saw all 4 rows) and the 3 worker-role tests passed; with FORCE on, 8 of 8 passed (`evidence/wall-tests-mac.md`). Final run before deleting Neon: 8 of 8 at 20:23 UTC, with SHA-256 checksums of all 17 code files (`evidence/final-test-run.txt`).
- Deployed with `wrangler deploy`; the three routes answered live, and shop A asking for shop B got `[]` (`evidence/deployed-routes.md`, `cloud.png`, `rows-no-company.png`).
- Deleted everything, one resource at a time, as `CLEANUP.md` records (8 rows), including my first stray Neon project.

## Deviations (one paragraph each)
Facts for each; I confirmed them as written on a card.
1. **Two roles, and fail-first only for the owner.** Prompt 5 asks for each test to fail when FORCE is removed. Postgres applies policies to any role that doesn't own the table whether or not FORCE is set, so the worker-role tests can't fail that way. I chose an owner role and a worker role, with the tests run as both: the 3 owner tests failed without FORCE; the 3 worker tests passed both times, which proves the Worker's real login is walled even without FORCE. Neon's own `neondb_owner` can bypass row-level security, so no test uses it.
2. **An error before the query, not only zero rows.** The README's rail is zero rows when no company is set. I added a 400 in the Worker before any query, because an empty list can look like "$0 sales". Zero rows stays as the database's guard and is tested.
3. **Tests can't run after cleanup.** The wall tests need the live database, which the step deletes. The final run (8 of 8) was saved with checksums of every code file just before the delete; the tagged commit's files match them.
4. **Alert evidence after the deploy.** The $5 Cloudflare alert was set before the first deploy, but its screenshot and the Neon plan limits were recorded after it.
5. **Built in Claude's container, run on my Mac.** Claude wrote and first tested the code in its cloud container against a local Postgres set up like Neon; every test result in the evidence ran on my Mac against Neon.
6. **`cloud.png` is a terminal.** A browser can't send the `x-test-company` header, so `cloud.png` shows the curl calls against the deployed address.
7. **A separate Neon org.** The toolkit used a new free Neon org, `ledger-desk-academy`; my first try made a project in my personal org, deleted in `CLEANUP.md` row 6.

## Known gaps
- The worker-role wall tests were never seen failing: removing FORCE can't make them fail (deviation 1), and the database is now deleted. Showing it would need `DISABLE ROW LEVEL SECURITY` on a rebuilt database.
- `WITH CHECK` and the worker's `INSERT` grant are not tested: nothing writes through the Worker yet.
- The "no company set" test runs on a connection that set a company in an earlier transaction, so the setting reads as an empty string, not NULL. Both give zero rows; a fresh connection would test the NULL case.

### What later steps show for these gaps (added 25 December 2026, from files in this fork)

The three gaps stay true for step 5's own toolkit, whose database is deleted. The product has its own tests for the same walls, in step 30's suite ([`every-table.node.ts`](../venture/product/test/cross-tenant/every-table.node.ts)), which asks the database for every table and every role, the Worker's own login included:

- **Gap 1, a wall test seen failing for a role that doesn't own the table.** On 22 December 2026 the policy's firm check was broken on purpose and the suite noticed it ([step 30's `guards-broken.txt`](../step-30-tenant-walls-and-deletion/evidence/guards-broken.txt), the line "database: every firm table is walled by the firm set in the transaction"). That log names the failing suite, not each role, so it does not show the Worker's login by name.
- **Gap 2, `WITH CHECK` and writes.** The test "writing a row in firm B's name, with firm A set" tries the write as every role, in every table with a firm column, and expects a refusal.
- **Gap 3, no company set.** The test "reading, with firm A set and with no firm set" reads as every role with no firm set. It does not name the NULL case and the empty-string case apart, and no test writes with no firm set, so that part is still open.

The table of these gaps in [`venture/docs/learn-next-tracker.md`](../venture/docs/learn-next-tracker.md) ("Tests carried forward to step 20") was brought up to date on 25 December 2026: gap 1 is not done as written but covered by step 30's suite, gap 2 is covered, and gap 3 only in part. *(Corrected on 27 December 2026: this line still said "Not done yet" for all three.)*

## Spend
- Cloudflare: Workers Free plan, $0; budget alert at $5 never fired.
- Neon: Free plan, $0; about 5 minutes of compute used before the project was deleted.
- Claude: my Max plan; no API key was used in this step.

## Ported to the Cloudflare CLI (`cf`), 10 December 2026 (about 15:45 UTC; confirmed by me, 26 December 2026)

Cloudflare made `cf` 1.0 its recommended CLI on 8 December 2026, and the academy switched step 5 to it on 10 December. This happened after the tag, so the tagged `step-05-done` snapshot stays on Wrangler, which the academy grades the same.

- **What changed in `venture/toolkit/cloud-afternoon/`:**
  - `cf` 1.0.0 is a dev dependency.
  - `cloudflare.config.ts` replaces `wrangler.jsonc`, which is deleted.
  - The `dev` and `deploy` scripts call `cf`.
  - `tsconfig.json` type-checks the new config.
  - Three comments and the README now say `cf` (the secret is `cf workers secrets update`, not `wrangler secret put`).
- **Wrangler stays** (4.171.0): with no Vite plugin, `cf` builds through it ("Delegating to Wrangler").
- **What `cf migrate` did:** it wrote the config and flagged no required work. It turned the old `migrations` block (tag v1) into `exports.durableObject({ storage: "sqlite" })`. It suggested reaching the counter through `ctx.exports` instead of the `COUNTER` binding; Claude kept the binding so `src/` didn't change.
- **Ran with `--force`.** `cf migrate` refuses while `git status` shows changes anywhere in the repo, and other threads had uncommitted work in it. `--force` only skips that check. Nothing outside this folder was touched.
- **Checks** (`evidence/cf-port-2026-12-10.txt`):
  - Typecheck passes.
  - `npx cf build` passes.
  - `npx cf deploy --prebuilt --dry-run` uploads nothing and shows the one Durable Object binding (203 KiB).
  - `npx cf dev` answered `/hello`; `/count/shop-a` counted 1, 2, 3 while `/count/shop-b` stayed at 1; a bad company name got 400; `/rows` with no company got 400.
- **Nothing broke that worked before.** The 2 Worker tests pass. `test/wall.test.ts` can't run, because `.dev.vars` and the Neon database were deleted at cleanup; it failed the same way before the port. The wall tests' proof is still the final run in `evidence/final-test-run.txt`.
- **Not done:** no real deploy, because the toolkit Worker was deleted at cleanup. Nothing at Cloudflare or Neon changed.

### The `nodejs_compat` setting had no reason written down (found 28 December 2026, Pakistan time)

`cloudflare.config.ts` switches on `nodejs_compat`, which lets a Worker use Node's own functions. It came over with the port, and no file said why it is there. The line changes nothing here: [Cloudflare's page](https://developers.cloudflare.com/workers/configuration/compatibility-flags/) says those functions are on by themselves for a date of 4 August 2026 or later, and the toolkit's date is 3 December 2026.

Claude then ran the toolkit on a cloud machine with those functions switched off by name. `/hello`, the counter and the refusal without a company still answered as they should ([output](evidence/nodejs-compat-check-2026-12-28.txt)). Reading Neon couldn't be tried, because the step's database is deleted. The line stays, because this is the code that was deployed and graded, and the file now says that it is not needed.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| Cloudflare, Workers Free plan | $0.00 | this step's `NOTES.md`, "Spend" |
| Neon, Free plan | $0.00 | this step's `NOTES.md`, "Spend" |
| Claude | Covered by my Max plan; no API key was used | this step's `NOTES.md`, "Spend" |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Gilsdorf grades
Claude's review and a second, independent review are in `review.md`.

My grades:
- Correctness 8/10: 8 of 8 tests pass and the owner tests failed without FORCE (`evidence/wall-tests-mac.md`); the worker-role tests were never seen failing and nothing tests writes (Known gaps).
- Safety, isolation and privacy 9/10: the wall is proven as both roles, no secrets in any file, email covered in the screenshot, $0 spend, everything deleted (`CLEANUP.md`).
- Clarity 8/10: evidence files and `CLEANUP.md` are clear; most of these notes were drafted by Claude.

## What I would do differently
Before writing the wall tests, I would decide which role owns each table. Postgres skips row-level security for the table's owner unless FORCE is on, and I found that out mid-step, which is why the worker tests could never fail first. From now on, every table that holds a company's data gets row-level security, enabled and forced, and the app logs in as a role that doesn't own the table.

<!-- Rewritten by Claude at my request on 2026-12-04, from my words: "I will decide which Postgres features to use when designing the next thing. And will always use RLS". -->
 And will always use RLS

## Practice questions (answered 4 Dec 2026, after the tag)

Answered on my own, no AI, before opening the answers. Claude placed my letters and scored them against the answer key (letters and domain lines only).

My answers: 1 A, 2 C, 3 B, 4 C+D, 5 A, 6 B, 7 D (guess), 8 B, 9 C, 10 A
Practice: 10 of 10
Score: 10/10 (right but guessed: 1, Q7)
Missed: none

## Assumed by Claude

- (28 December 2026, Pakistan time) That the line changes nothing rests on Cloudflare's page, read that day. Nothing was deployed for it.
- The status paragraph was moved below "Done when" unchanged, and the `Practice: 10 of 10` line repeats the score already written under it. Both are layout only.
- Step 30's suite is read from its code and its evidence files as they are on 25 December 2026; Claude did not run it for this note.
- Breaking the policy's firm check is taken as the same kind of proof gap 1 asked for (a wall test that fails when the wall is gone), though the tracker's wording was "row-level security disabled on one table".
- The `cf` port section and the line under "Alert first" were confirmed by me on 26 December 2026.

## Reflection
- **What I learned:** with FORCE off, Postgres skips policies and the owner sees every shop's rows.
- **What was hard, and how I got past it:** understanding the Postgres RLS part; the FORCE-off test run and its failures got me past it. Once done, it feels easy and makes Postgres more reliable to use.
- **What I will learn next:** 3 more Postgres features and their limitations, by 7 December 2026.