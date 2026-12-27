# Step 23 notes

**Done when:** on staging, start_month in Claude web (ChatGPT later, once Claude works the native way) returns a task handle at once, a close.ready_to_approve and a close.waiting_for_you event tells ChatGPT by webhook and our test client by poll that the month is waiting, and both tools ask a confirmation that a replayed, changed or expired answer can't reuse, with those tests passing.

*(Picked by me on 16 December 2026 at 07:49 UTC, option a, from sentences Claude built only from my blank picks: "a and b later once a is proven to work native way / a and b / a and b / c both toold". Placed by Claude unchanged.)*

**Where the product runs:** staging https://ledger-desk-staging.mr-junaid-ca.workers.dev. Production came later, in step 26: https://ledger-desk-prod.mr-junaid-ca.workers.dev.

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## What could go wrong (mine, before building)

1. We spend too much time thinking it's a security breach rather than a headless app design.
2. MCP App becomes confusing to use and complex.

*(My words from the thread, before the build on 16 December 2026; I chose these two at 07:49 UTC.)*

## My two risks against what was found

| My risk | What happened |
| --- | --- |
| 1. Too much time on security instead of headless design | Partly happened: the step's main decision was about where a yes may be given, and live tests then showed the apps themselves decide most of the design (forms in Claude web, none in ChatGPT) |
| 2. The MCP App becomes confusing | Avoided this step: no new screen; Claude web shows our question as its own form, ChatGPT as its own allow prompt |

## Practice questions

10 of 10, answered on 16 December 2026 at 07:43 UTC, without AI. Missed: none.

Practice: 10 of 10

*(The line above repeats the paragraph before it in the layout the academy's checker reads; no new fact. Claude's log, 25 December 2026.)*

## Where it stands (16 December 2026, 03:00 UTC)

| Part of my Done when frame | Now |
| --- | --- |
| `start_month` in Claude web returns a task handle at once | Done on staging. August 2026 for the made-up client: the form, then a native task; Claude polled it with `tasks/get` (`claude.png`, `evidence/claude-web/03-task-accepted-august.jpg`, `evidence/client-matrix-from-log.txt`: 34 `tasks/get` calls) |
| The same in ChatGPT, "later once a is proven to work native way" | ChatGPT declares no Tasks support, so it gets the fallback: the month starts and `get_job_status` follows it. July 2026 started this way (`chatgpt.png`) |
| `close.ready_to_approve` and `close.waiting_for_you` events | Done and tested: IDs and one sentence only, per role and assigned client, firm-walled (`test/long-work/events.test.ts`, `webhook-delivery.test.ts`) |
| ...tell ChatGPT by webhook | **Not done yet.** Our webhook works end to end in tests through the firm's real coordinator (signed post the receiver verifies, no repeat on a retried queue message, unsubscribe). But live, ChatGPT only called `events/list` and never `events/subscribe`, so no webhook has gone to ChatGPT |
| ...and our test client by poll | Tested in the Workers runtime, and **shown live on staging on 27 December 2026** ([the run](evidence/live-2026-12-27/poll-run.txt)) |
| Both tools ask a confirmation that a replayed, changed or expired answer can't reuse | `start_month`: done and seen live (a form in Claude web, a code in ChatGPT). Sealed `requestState` bound to firm, person, tool and arguments, five minutes, checked by the SDK and by us (`test/long-work/confirm.test.ts`, `start-confirm.test.ts`). The approve step: approving happens only on the passkey page (my pick C), so the chat never confirms it; the page re-checks role and assignment on every request, and now the door does too |
| Tests passing | 1037 Workers and 408 database tests, typecheck and architecture check, 16 December 2026, 02:49 UTC |

**As it was on 25 December 2026 (read on main at `f09aebf`):** two parts of my Done when have never been shown live. No webhook has gone to ChatGPT, and no poll from our own signed-in test client has been run against staging. Both are proven only by tests in the Workers runtime (`venture/product/test/long-work/events.test.ts`, `webhook-delivery.test.ts`). No file in the repo records an app calling `events/subscribe` or a live `events/poll` since 16 December. My learn-next line below names 25 December 2026 for this; the repo holds no evidence for it yet.

What would show each:

**27 December 2026: the poll is shown live.** A made-up reviewer signed in through the connector's normal sign-in and polled staging before and after a made-up month came to wait. The first answers were empty, then two events came, and one more poll with the returned cursor brought nothing. All 8 checks passed ([the run](evidence/live-2026-12-27/poll-run.txt), [what it shows](evidence/live-2026-12-27/README.md)). The webhook to ChatGPT is still not done: webhooks are switched off on staging and on production.

**The same day, later: a webhook to our own test receiver is shown live** ([the run](../venture/evidence/staging-2026-12-27/webhook-3.txt)). Webhooks were on for that test only. Staging posted a signed notice that a made-up month was waiting. The receiver acted on it and lost its answer on purpose. The same notice came again 30 seconds later, with the same ID, and was dropped. It took three tries: in the first two, the receiver's temporary address could not be reached ([1](../venture/evidence/staging-2026-12-27/webhook.txt), [2](../venture/evidence/staging-2026-12-27/webhook-2.txt), [the script's repair](../venture/evidence/staging-2026-12-27/staging-webhook-fix.diff)). No AI app has received one.

- *ChatGPT by webhook:* ChatGPT's own `events/subscribe` call in staging's connector log (it has only called `events/list`), then one signed post from us to the address it gave, with the `webhook-id`, the time and the answer's status code in our delivery log, after a made-up client's month comes to wait. If ChatGPT still never subscribes, the honest line stays "not done yet: ChatGPT does not subscribe", with the dated log lines that show it only lists.
- *Our test client by poll:* a small script signed in as a made-up firm's reviewer through the connector's normal sign-in, calling `events/poll` on staging before and after a made-up month comes to wait: the first answer empty, the second with `close.waiting_for_you` or `close.ready_to_approve` for that month, and the saved request and answer (IDs and one sentence only) in `evidence/`. A second poll with the returned cursor must bring nothing new.

### Which fallbacks each app needed (from our own log of what each app declares)

| App | Tasks | Forms (elicitation) | Events | Fallback used |
| --- | --- | --- | --- | --- |
| Claude web chat (client `claude-code 2.1.348`) | Yes | Form and URL | No | Events: `what_needs_me` |
| Claude's connector service (`Anthropic/ClaudeAI 1.0.0`) | No | No | No | `get_job_status`, the code, `what_needs_me` |
| ChatGPT (`openai-mcp 1.0.0`) | No | No | Lists them, never subscribed | `get_job_status`, the code (ChatGPT showed it in its own "Allow ChatGPT to use Ledger Desk?" prompt), `what_needs_me` |

## What was done

- Long work as an MCP Task: the month's Workflow run ID is the task handle; `tasks/get`, `tasks/update`, `tasks/cancel`, and `get_job_status` for apps without Tasks. A handle is read only inside the caller's own firm.
- Events: `events/list`, `events/poll` and webhook `events/subscribe`/`unsubscribe` (Standard Webhooks signing, a challenge the endpoint must echo, https public names only, the person and role re-checked at every delivery). The Workflow nudges the queue when a month comes to wait; delivery runs from the queue, so no tool call waits on a post.
- Confirmation before starting a month: a form on the 2026 revision, a code otherwise. A month already started, or a person who may not start it, gets the old answer with no question.
- A reviewer removed or demoted after approving: the door refuses to post and marks the proposal invalid.
- Live, Claude web refused our task result as an "unsupported result type": the 2026 Tasks schema wants the task fields flat, and we had nested them. Fixed (the old shape's test failed first), redeployed, then August ran as a native task.
- The code question first said "refused" in its status, and ChatGPT showed a red "Waiting for your confirmation" badge. It now says "ok" (test failed first), seen live after the fix on June 2026, which was not started (`evidence/chatgpt/04-after-fix-question-not-refused.jpg`).
- Every new guard broken on purpose and its test seen failing, then restored: 22 breaks this step.
- Staging: five deploys, the last `7cec2fec` (`evidence/staging-deploy/`). Spend: four months started on the made-up client, each under staging's $1 budget, within my "spend 5 usd no issue".

## Deviation: where webhook subscriptions live

The step's design keeps no subscription store of its own. Ledger Desk keeps each webhook subscription in the firm's existing coordinator object (`firm:<firmId>`) under a `hook:` key, as step 22 did for review marks. A new Durable Object class needs a remote migration, and those wait for my approval. The coordinator refuses any call naming another firm, and `test/long-work/webhook-delivery.test.ts` runs against the real object.

## Deviation: the approve step's confirmation

My Done when frame says both tools ask a confirmation. With pick C, approving is never confirmed in the chat: the chat only links to the passkey page, which asks with the reviewer's passkey and re-checks role and assignment on every request. So the second "confirmation" is the passkey page, not a chat form. The tests for it are step 20's (`test/approval/`) and this step's door test (`test/long-work/authority.test.ts`).

## The Codex review (16 December 2026, `evidence/codex-review/`)

| Finding | Severity | What was done |
| --- | --- | --- |
| Where the app has no form, the model gets the code and can confirm its own request | High | Not fixed: a known limit of pick C. It is why approving and signing stay on the passkey page. Seen live: Claude Code's connector passed the code itself. A start posts nothing and can be stopped |
| The webhook address check does not prove the address is public; a public name can point to a private address | High | Not fixed. Only https, a name, no port, no local names. Whether a Worker's outbound fetch can reach a private address is **unverified** (Cloudflare's docs to be checked in step 24's security review) |
| A poll cursor named another client's month | High | Fixed: cursors are sealed; a changed cursor is refused (`test/long-work/review-fixes.test.ts`, failed on the old code) |
| The Workflow does not re-check the person who started the month | High | Not fixed, by design: the month runs as the client's service identity (the scheduled run has no person), and nothing posts until a reviewer approves; the door re-checks that reviewer. A removed preparer's started month still uses the model until it waits. Written up for step 24 |
| Two deliveries at once can post twice, and an unsubscribe during a post could be undone | Medium | Undoing fixed: a delivery moves the position only if the subscription is still there and where it was found (test failed on the old code). Two posts of the same event can still happen; both carry the same `webhook-id`, so the app drops the repeat |
| An expired month told the person to start it again, which the door refuses | Medium | Fixed: it now says nothing was posted and a person at the firm looks at it (test failed on the old code) |
| A finished task's result was only the status sentence | Medium | Fixed: it says where the workpapers are, with the state (test failed on the old code) |
| `claude.png` and `chatgpt.png` missing | Low | Fixed: each shows the question and the started month |

**Later (25 December 2026, from `venture/docs/security-review.md` on main at `f09aebf`):** the rows marked "Not fixed" above were true on 16 December at this step's tag. Step 24 then changed each one; its rows say "Fixed in code 16 Dec 2026, on staging since 15:35 UTC":

- *The model gets the code and can confirm its own request* (F-13): the code is gone. An app with no form gets the address of our own page (`/start`), where the signed-in person presses Start (`venture/product/test/long-work/start-confirm.test.ts`). Left over: an app that says it shows a form and answers it without asking is trusted.
- *The webhook address check* (F-12): `global_fetch_strictly_public` is on and more names are refused (`venture/product/src/net/public-host.ts`). Left over: a public name that points at a private address cannot be seen by a Worker; the endpoint must still echo our challenge.
- *The Workflow does not re-check the starter* (F-14): each step up to the approval link now checks that the person who started the month is still in the firm, in a role that may start, and assigned (`venture/product/test/month/resume-month.test.ts`).
- *Two deliveries at once can post twice* (F-15): one delivery round at a time holds a subscription in the firm's coordinator, and a post has a 10-second limit.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| Four months started on staging | Not recorded as a figure; each stayed under staging's $1 budget | this step's `NOTES.md` |
| Other calls to AI models and paid services | Not recorded | Nothing in this step's files gives a figure |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Self-grade against the rubric (Claude's, 16 December 2026; Gilsdorf round 1)

| Part | Points | Grade | Evidence and what is missing |
| --- | --- | --- | --- |
| Real evidence | 2 | 2 | Live screenshots in Claude web and ChatGPT, our own log of what each app declares, five deploy logs |
| Builds what the step asks | 2 | 1.5 | Tasks, events, confirmations, removal mid-run, firm walls: built. Not seen live: any app subscribing to events, and a poll from our own test client |
| Tested and measured | 2 | 2 | Every Testing target has tests that pass; 22 guards broken on purpose. "Approved in Claude and ChatGPT" this step was not redone (no reviewer link was opened live; step 22 showed the page) |
| Honest reasoning | 1 | 1 | The first pick, Claude's argument and the final "ok" recorded as given; what is not done says so |
| Safety, isolation, privacy and spend | 2 | 2 | Firm and client walls on handles, status and events, tested; no record contents in events; spend inside my $5; no secret in any file (scan clean) |
| NOTES in my own words | 1 | 1 | Done when (picked from options built from my picks), my two risks, practice questions 10 of 10 and three reflection lines, all mine |
| **Total** | **10** | **9.5** | To reach 10, events must be seen live by an app or our own client (my learn-next line, by 25 December 2026) |

Gilsdorf round 1: 9.5 out of 10 (the same grade as the table's total, in the layout the academy's checker reads).

## Assumed by Claude

- The `claude-code 2.1.348` client is Claude web's chat on my Mac (the chat showed "Muhammad's MacBook Pro"); `mcp-poller-worker 1.0` is Claude's background poller.
- ChatGPT may subscribe to events outside a chat; nothing in the log shows it so far.
- The rubric halves are Claude's reading; the rubric itself gives whole points per part.
- "Approve step" in my frame is read as the passkey page, because of pick C.
- 25 December 2026: "never shown live" rests on a search of the repo on main at `f09aebf` (no file records a subscribe or a live poll after 16 December); staging's log was not read today. The step 24 lines are copied from the security review, not checked live or re-run.

## Reflection

- What I learned: I have learned how to manage long running work and update clients and take approvals. *(My words of 16 December 2026, 07:47 UTC.)*
- What was hard and how I got past it: The hard part was Claude web refused our task shape; I got past it by making it match the 2026 schema. *(My words of 16 December 2026, 07:51 UTC.)*
- What I will learn next: I will try event-based webhooks in 2 AI apps by 25 December 2026. *(My words of 16 December 2026, 07:51 UTC, placed by Claude with the date written out.)*
