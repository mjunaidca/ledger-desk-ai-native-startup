# Stage 4: one role table, and C+ in code

Drafted by Claude, confirmed by me.

Main decision C+ (my pick, 14 December 2026): the chat and its buttons drive the month; only the month's Workflow writes to the books.

What changed:
- The chat's tools are now nine: `start_month`, `month_status`, `list_breaks`, `get_workpaper`, `ask_month`, `approval_links`, `record_expense`, `reclassify_line`, `sign_workpaper`. `approve_batch` and `decide_exception` are gone; `open_approval` is only the Workflow's own step.
- `start_month` in a chat starts the month's Workflow (through `startMonthAs`, which reads the person's role and assignment again) and proves nothing itself. With no Workflow to start, it refuses.
- `approval_links` shows the links the Workflow has opened and opens none.
- Who may use each tool is one table, `src/auth/roles.ts`, checked before anything else in `runTool`, with the role read from our records.
- The chat's own approval links, their deadlines, its reconciliation and its "post" path were removed from `src/worker/close-worker.ts`.

| File | What it shows |
| --- | --- |
| `red-before-c-plus.txt` | The 15 new tests run before the code: 13 failed, 2 already passed (an unassigned client was already refused by the door, and the role was already read from our records) |
| `broken-on-purpose.txt` | Four guards removed one at a time: role table ignored (5 failed), assignment not checked on a start (1), `open_approval` put back in the chat (2), the chat proving by itself (1); restored, all pass |
| `hard.test.before-c-plus.ts` | The step 18 hard tests as they were, before they moved with the posting to the Workflow |
| `after-fix.txt` | Full runs: 616 Workers, 234 database tests, typecheck, architecture checks |

Found while building: when the model writes "Sent for approval" and nothing was sent, the model's sentence still reaches the reply (notes keep the model's words). `approval_links` now always adds a sentence written in code that nothing is waiting, so the reply is never only the model's claim. The model's wrong sentence is still shown beside it.

Still to do (later stages): a person reaching the chat through sign-in (stage 6: /api/v1 hands the signed-in caller to the conversation; until then tests set it), and `list_months` and `send_document` for the client's owner (stage 7).

## Assumed by Claude
- What each role may do in `src/auth/roles.ts` is my draft, for you to challenge in the talk-it-through.
- The live fifty-jobs test (`test/live/fifty-jobs.live.ts`, paid, not in `npm test`) is out of date under C+ and marked so; rewriting it is a step 20 leftover.
