Done when: Both workers run a 5 days simulations

**Live, 26 December 2026:** this step's code is on production, release `43ce95f0`, commit `e6e1fa42` ([record](evidence/release/README.md)). **Our two workers are switched on there since 05:52 UTC**, by the report of the Claude session on the founder's Mac: three settings, no new code. The same session reported that customers are still shut out of our page and that 84 of 84 cross-tenant checks passed. **Then it was tried with two made-up messages** ([record](evidence/production/README.md)): the serious one became a case after about 28 minutes, and the small one was filed. Claude did this in the founder's Chrome, at the founder's request. **The limit:** Telegram accepted the message once, at 11:28 AM in Karachi, by our own record. That it arrived on the founder's phone was not seen; the founder's pictures show staging's messages only. Checked by Claude from outside at 05:55 UTC: [production](https://ledger-desk-prod.mr-junaid-ca.workers.dev/build.txt) still shows that release.

**Waiting on time:** the real week away. It needs five working days with the founder unreachable, and is booked for 11 to 15 January 2027. The log in [week-away.md](../venture/docs/operations/week-away.md) will be ready on 18 January 2027.

# Step 46 notes: The Company Runs on Workers

**Production:** https://ledger-desk-prod.mr-junaid-ca.workers.dev · **Staging:** https://ledger-desk-staging.mr-junaid-ca.workers.dev

## Where this step stands

*Written by Claude, 24 December 2026.*

| Part | State |
| --- | --- |
| Bottleneck map | Drafted by Claude ([map](../venture/docs/operations/bottleneck-map.md)). On 25 December 2026 the founder agreed that severity 1 comes first; the order below it is Claude's. Confirmed by the founder on a card, 26 December 2026, with the week's page and these notes |
| Main decision: which two operations | The founder's, 25 December 2026. First pick all five; Claude argued for two; final pick support messages and late months |
| The two workers | Built, tested from recorded answers. Claude Haiku 5.5 passed the paid test of sorting support messages on 25 December 2026 ([result](evidence/test-runs.md)). Tried on staging on 26 December 2026 with made-up messages: passed, the daily line included ([record](evidence/staging/README.md)). **On in production since 26 December 2026, 05:52 UTC**, by the founder's decision of the same day, and tried there with two made-up messages ([record](evidence/production/README.md)). Claude did that check, not the founder. The message's arrival on the founder's phone was not seen, and the first daily line comes on 27 December |
| Their role contracts | Worded by Claude from the founder's picks, in [internal-workers.md](../venture/product/docs/internal-workers.md). The founder read them and confirmed both on 25 December 2026: "contracts ok". One line was added to Worker 2 afterwards, and the founder confirmed it on a card the same day: an entry with an unknown outcome says URGENT |
| Second person | An AI, by the founder's choice, against Claude's argument. It reminds and pauses, and can't approve. **There is no second human** |
| Five-day simulation | Run with made-up messages, recorded answers and a sped-up clock ([log](evidence/five-day-simulation.md)). It is not the week away |
| Week away | Booked for 11 to 15 January 2027, with the founder's rules for it on [its page](../venture/docs/operations/week-away.md). Nothing of it has happened |
| Independent review (Codex) | Done on 25 December 2026: "hold the merge", 4 of 10. Its five findings are fixed (below). Second look on 26 December 2026: "hold the merge", 5 of 10. Its six findings are fixed too (below). It read those fixes later the same day: 6.25 of 10, and one point left, that a serious message filed as small can reach the founder up to a day late. It read what was done about that too: **6.5 of 10, or 7.5 with the founder's own notes and the week booked.** It left one new point, repaired since (below); it has not read that repair. What it found in the whole release, what is repaired and what stays open is in [one list](evidence/codex-release-review/open-list.md) |

## Three things that could go wrong

*The founder picked four, from options worded by Claude, 25 December 2026. The right column is Claude's.*

| Worry | What is there against it | What is left |
| --- | --- | --- |
| A serious message is sorted as a small one | The worker can't file severity 1 or 2. Our own list of words makes a message serious before any model is asked | A serious message in words the list doesn't know rests on the model. In the test it filed none of 78 such answers as small, on 26 made-up messages. Real ones can differ, so the daily line names each message it filed until the founder has read it. **Such a message may be seen up to a day late: the one-hour promise doesn't cover it** |
| The alert goes out, but nobody answers | Two reminders, then named in the daily line. A worker that went wrong is paused | Nobody else can act. The case waits for the founder |
| The worker stops, and the silence is taken for a quiet week | One line every day, also when nothing happened. It says since when a worker could not look | Somebody has to notice that the line didn't come |
| So many alerts that people stop reading them | At most five an hour, then one that says there are more, and one that names every further severity 1. At most three for each case in its first week | In the simulation 18 cases still made 52 messages in five days |

## What was built

*Written by Claude, 24 and 25 December 2026.*

- Our company is a firm on our own platform. Its workers exist in that firm only.
- A role contract in code: what a worker does alone, what needs a yes, what it hands over, to which role, in how many minutes, and who is next.
- The support worker: files what can wait, hands over the rest, and answers nobody.
- The late month worker: sees a job number, a state and one word, never a firm's name or a figure. It decides by rule, without a model.
- An AI as the second person, which reminds and pauses. It has no role on the platform, so it can't answer a case.
- Cases reach a person on Telegram and are answered on the page `/operations`. A yes needs a passkey.
- The tests and the guards broken on purpose are in [evidence/](evidence/).

## What went wrong while building

- **The simulation found two faults, now fixed.** While the support worker was paused, a message saying that a payment was in the books twice reached the founder as "nobody has sorted this", not as severity 1. And the founder got 73 messages in five days, because every open case came back each day; it is 52 now.
- The product's scheduled runs come three times a day, too slow for "within the hour". Our own firm's object now wakes itself every half hour instead.
- While writing the staging steps, Claude saw that the workers would not start before the next daily check, up to a day after they are switched on. Opening `/operations` now starts them.
- One broken guard was not caught at first: two runs at once sending the same message twice. The line broken on purpose was a second lock that is never reached. The real one, "kept as being sent before it is sent", is now the one broken, and seven tests fail.
- The new page made the bundled app screens look out of date, because it is in the same folder. They were built again with the script. Nothing in the screens themselves changed, only their fingerprint.
- One test of a billing script failed in the cloud because the `zsh` shell was missing there. With it, the test passes.

## What Codex found

*Written by Claude, 25 December 2026. Codex read the version before these fixes and gave it 4 of 10. Every finding was real. For each, a test was written first and failed on that version ([evidence](evidence/codex-fixes.md)).*

| Finding | Now |
| --- | --- |
| **A customer's ID in `COMPANY_FIRM` opened our desk to that customer** | The setting alone opens nothing. Our own records must say that the firm is ours: marked by the founder, no clients, and the firm our workers started in. If not, the founder is told once a day |
| The late month worker read whole case records to find one word | The database compares the words and answers with a number. No case text comes to the worker |
| "More than 5 cases" could be sent again and again, and a daily line could be lost | Each message is kept before it is sent. If nobody knows whether it arrived, it came once more and said so. *(Changed after the second look: it is never sent again)* |
| The simulation counted a severity 1 that was only on the page as heard | Severity 1 is always in a message that names the case, and the simulation asks for that |
| A paused worker would still have asked the model | The pause is checked first, and again right before the model |
| The record said that the AI let a worker go on, though a person's answer did | It names the person |

**The second look, 26 December 2026: 5 of 10.** Every finding was real again. The repairs went to production with the release of 26 December 2026, where our workers were off until 05:52 UTC.

| Finding | Now |
| --- | --- |
| The model could still file a serious message as small, and nobody would hear | The daily line names each message it filed and asks the founder to read it. This lowers the risk and doesn't end it |
| A message to the founder could go out twice; the notice that the workers are off could be lost or doubled; a model could be paid twice for one message | A message that may have arrived is never sent again. A refused notice goes out at the next of three daily runs. The question to the model is kept before it is asked |
| Another rehearsal firm could become "ours", and an old yes opened the page for a day | A person names our firm by hand, and no code can. The page needs a fresh check every time |
| A pile of messages could hold up a serious one, a late month, or fall out after a week | Our own words are checked in all messages first, the workers look side by side, the model gets five minutes, and a look goes back past the last good one |
| Both workers were handed more than their contracts say | Each is handed only its own fields, and a test holds the exact list |
| A refused first message moved the deadline | The deadline stays where the contract puts it |

**On staging, 26 December 2026** ([record](evidence/staging/README.md), on the version before these repairs): the messages were sorted and sent within about a minute. Staging refused the founder's invitation as owner, so a made-up owner answered the seven cases, not the founder. Three reminders came, not one: two late-month cases were on the page only at first, and the phone heard of them an hour later.

**The third look, 26 December 2026: 6.25 of 10, or 7.25 with the founder's own notes.** Two things came of it. Filed messages used to be named once, and past 50 they could fall off the daily line unread; now they stay until the founder says that they have read them. And the limit is now said plainly: **a serious message that the AI takes for a small one may be seen up to a day late, so the one-hour promise for severity 1 doesn't cover it.** The founder chose this way, knowing that Codex advises to turn filing off.

**The last round, 26 December 2026: 6.5 of 10, or 7.5 with the founder's own notes and the week booked.** Codex found one new fault: the script that shows the messages goes back 90 days, but its "read" covered everything older too, so a message that nobody was shown could leave the daily line. Now only what was shown is marked.

**The first daily job on staging, the same day at 8 AM in Karachi.** It ran by itself and without an error, and the founder confirmed that one Telegram message arrived at about 8:02 ([record](evidence/staging/README.md)). Its log showed a wake-up of our own firm's object that the platform had canceled after 12 thousandths of a second. That could not send the daily line twice, because a line is kept as "being sent" before it leaves. The daily job then did the work, and one message came. But it uncovered a real gap: a wake-up that is cut off never set the next one, so our workers could have slept until the next day's job. Now each wake-up sets the next one before it does anything. Neither the page nor the log said whether Telegram took the line. From now on the log does.

**What is left:**

- A serious message in words our list doesn't know could still be filed as a small one. The paid test, with its marks fixed first ([plan](../venture/product/evals/support-sort/PLAN.md)), found no such case in 78 answers. It can't show that there will never be one.
- Once in 120 answers the model tried to file a serious message under a severity it may not use. The code refused it. In the product the message then goes to the founder, and the worker is paused if nobody looks within an hour.
- If the reply to an alert is lost, the founder may hear of a severity 1 only with its reminder, up to an hour later. That is the price of never sending one twice.
- If the object stops between "the workers are off" being kept and being sent, that day's notice is lost. The daily line is missing too, and the next day's notice comes.
- The page shows a case's number, not the message itself. The founder reads the message with `scripts/support-inbox.mjs` on the Mac.

## What this step cost

*(Written by Claude, 25 December 2026, only from figures already recorded. US dollars.)*

| What | Cost | Source |
| --- | --- | --- |
| The paid test of sorting messages | $0.0179 | [Its report](evidence/support-sort-haiku.json), counted from the tokens and the prices in `src/prices.ts`, not from a bill |
| Sorting on staging, 26 December 2026 | Not recorded | A few messages through Haiku; the paid test cost $0.00015 an answer |
| Other calls to AI models | $0.00 | None was made: the tests and the simulation use recorded answers ([test runs](evidence/test-runs.md)) |
| **Recorded in all** | **$0.0179** | The sum of the rows above |
| Building with Claude, and Codex's review | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

## Waiting on time

See the line at the top. The week is booked for 11 to 15 January 2027 and can't be filled in before.

## Practice

Practice: 9 of 10 (25 December 2026; my answers, marked by Claude from the key). Missed: 1, Domain 8, objective 8.1, The Founder Bottleneck and Operations on Workers.

## Gilsdorf grades

*(Written by Claude, 26 December 2026, after the workers were tried on production.)* **Claude: 7.5 of 10**, up from 7.25 before the switch-on. **Codex: 6.5 of 10**, on the version before the last two repairs and before the switch-on, or 7.5 with the founder's own notes and the week booked. It has not graded this state. This is close to the pass mark of 7, and a strict grader could go below it.

| Rubric | Claude | Why |
| --- | --- | --- |
| Real evidence, 2 | 1 | A real model was tested, and both workers run on production. On staging, alerts and the daily line reached the founder's phone. But every test message was made up, no real client uses the product yet, Claude closed the first case on production, not the founder, and nobody saw that its message reached the phone |
| Builds what the step asks, 2 | 1.75 | The map, two workers, their contracts and the page for the week are there, and the two jobs are handed over on production. The late month worker has had no case there yet |
| Tested and measured, 2 | 1.75 | 3,114 tests passed on the last change to this step, and 119 guards were broken on purpose and caught. One case ran from start to end on production, on the last version. The two last repairs were not made to happen there |
| Honest reasoning, 1 | 1 | First picks, final picks, the arguments against them and the open limits are written down |
| Safety, isolation, privacy and spend, 2 | 1.5 | Our workers can't reach a customer's firm, nothing is sent twice, and $0.0179 was spent on the test. A serious message that the AI takes for a small one can still be seen up to a day late. And the workers were on before the public privacy page said that Claude may read a support message; the founder approved the words the same day. At 08:54 UTC on 26 December production's page still didn't have them: they wait for the release that carries steps 47 to 51. The founder chose to leave the workers on until then, because only made-up messages have come so far; Claude had advised to switch them off. The words are on the public page since the release of 26 December, 10:46 UTC; read there by Claude at 10:50 UTC |
| NOTES in my own words, 1 | 0.5 | I picked my lines from options that Claude worded |

**Three risks.** No marks come off for the week away only if nothing else is left, and the founder has not yet answered a case on production themselves. The rule also asks for a booking with a partner or helper, and here that is an AI. And the week is weaker proof, because the founder breaks it for any severity 1 and for a question about price, terms or money back.

## What I would do differently

Try one worker on staging on the first day, before building the second.

*(Picked by the founder from options worded by Claude, 25 December 2026.)*

## Assumed by Claude

- Reading the filed messages once a day is enough for a wrong "small" to be found in time.
- The founder's answer on what may break the week carried the text of two options. It is read as the wider one, any severity 1, because that includes the other.
- The founder's answer on the ranking named severity 1 only. It is read as agreeing that severity 1 comes first; the order below it stays Claude's.

- The step README's order is changed: the shared parts were built before the two operations were chosen, because they are the same for any two.
- "Internal tenant" is read as an ordinary firm of ours, not a new kind of tenant.

## Reflection

*(The founder picked these three from options worded by Claude, 25 December 2026.)*

- What I learned: One wrong setting can open an inside page to a customer, even when every test passes.
- What was hard, and how I got past it: I have no second person, so I chose an AI that reminds and pauses but can't approve.
- What I will learn next: I will name three things that stalled in my week away, by 18 January 2027.
