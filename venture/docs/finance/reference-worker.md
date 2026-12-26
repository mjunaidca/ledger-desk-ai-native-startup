# The First Reference Worker

*Step 49, 24 December 2026. Drafted by Claude from the product's code, tests and saved evidence. Nothing new was built for this page: lesson 37.9 asks for a worker assembled from what the platform already has.*

**What it is.** One Ledger Desk worker that prepares one made-up client's month, waits for a reviewer, posts what was approved, once, and hands over the signed workpapers. It shows the platform's parts working together, so an investor, a firm or a new colleague can see what is real.

**What it is not.** It has never worked for a real firm. Every company, client and figure in it is made up.

## What it can do, and how far each part is shown

| Part, from lesson 37.9 | State | What shows it |
| --- | --- | --- |
| Starts again after a crash, and does nothing twice | **Works** in tests with made-up books | A post is cut off three ways, and the entry is in the books once or not at all ([step 19 notes](../../../step-19-workers-delegate-workflows-execute/NOTES.md)). Tests: `test/month/workflow.test.ts`, `resume.test.ts` |
| Waits for a person | **Works** on staging, with a made-up firm. **A wait of days has not been shown** | A month stops until the reviewer approves with a passkey ([a month on staging](../../../step-29-the-worker-platform/evidence/staging/month-2026-12-21.txt)). That run took 114 seconds from start to end. The Workflow is built to wait for days |
| Hands the process to a Workflow | **Works** | `src/month/monthly-close.ts`; [a whole month on the dev database](../../../step-19-workers-delegate-workflows-execute/evidence/month-on-neon-dev.txt) |
| Starts from an outside event or a schedule | **Works** in tests | `test/month/web-event.test.ts` and `schedule.test.ts`: the same event twice is counted once. No real books system sends us events yet |
| Rules held in code, not in the prompt | **Works** | A tool off the list, another client or another month is refused ([broken on purpose](../../../step-29-the-worker-platform/evidence/guards-broken.txt)) |
| A model for each job | **Partly.** Sonnet chats and prepares, Haiku checks search answers, Whisper turns voice into words | `src/platform/models.ts`. No cheaper model did Sonnet's job as well ([trial](../model-trial.md)), so the routing saves little today |
| Deletion that can be checked | **Works**, on production, with a made-up firm | [Deletion test 30](../../../step-30-tenant-walls-and-deletion/evidence/production/): content first. The last stage may run only 30 days later, so it is **not done yet** |
| Several firms at once, apart | **Works** on staging at ten months together | [Load report](../../product/docs/load-report.md): 10 of 10 months, no other firm's data seen |
| Measured cost | **Partly.** AI cost is measured: $0.033 to $0.046 for a rehearsal month, on small made-up books | [unit-economics.md](../unit-economics.md). Support, runtime and database per file are estimates |
| Measured value | **Not done yet** | Needs a firm that tells us its hours before and after |
| One improvement it learned, approved by a person | **Works** on staging, once, with made-up books | An approved lesson came back as the right suggestion ([the showing](../../../step-44-releases-and-typed-tools/evidence/staging-third/README.md)) |
| Taking a learned improvement back | **Works** in tests. Not needed on a real firm yet | Step 44 ([its notes](../../../step-44-releases-and-typed-tools/NOTES.md)) |

## What it can't do

1. **It has no real customer.** Nobody outside has used it for their own work.
2. **It can't write to QuickBooks.** It posts to our own ledger, or gives approved entries back as a file. Step 45 built a QuickBooks connection. It passed our 17 shared checks in Intuit's practice companies, on one run ([runs](../../../step-45-your-moat/evidence/sandbox/README.md)). It is switched off, and has no page to connect it.
3. **It has learned only on made-up books.** One lesson went all the way through on staging. A lesson reaches the reviewer, never the month's AI worker, and no real firm has one.
4. **It has not been checked by an accountant on real books.** The rulebook is approved by a qualified accountant. The worker's results on a real client are not checked by anyone, because there are none.
5. **It can be wrong.** An entry in the wrong account can still pass when the totals agree. That is why a person approves.
6. **It can be slow to answer.** The check that hides personal details sleeps after a quiet spell, and the first question can then take about 40 seconds.
7. **It takes no money yet.** Billing is built and switched off.
8. **It gives no tax advice**, and leaves US tax decisions to the firm.
9. **Its harness is experimental** ([build or rent](fleet-and-price.md#build-or-rent-the-harness)).

## Show it

In `venture/product`, with no key and no money spent:

```sh
npx vitest run test/month test/platform test/deletion test/long-work test/controls test/controls-words.test.ts test/cross-tenant test/usage
```

**On 24 December 2026, on code `d645ba7`, in a cloud computer:** 743 of 743 tests passed. They ran as three commands, not one, because the month tests alone take about two minutes there.

The database tests need PostgreSQL 17, which that computer doesn't have, so they were **not run** there: `npm run test:ledger`.

**There is no single demo to follow.** The line above runs many tests. It does not take one made-up month from the start to signed workpapers where a visitor can watch. The nearest thing is the staging run linked above.

Lesson 37.9 suggests one command, `npm run reference`, that shows it all. We don't have it.

## Assumed by Claude

- The bookkeeping worker is the right one to call the reference worker. It is the only one we have.
- "Works" means shown with made-up data by the file in the last column. Claude read those files; it did not run staging or production for this page.
