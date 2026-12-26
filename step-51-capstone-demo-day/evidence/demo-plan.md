# Demo Day: a plan for ten minutes

*Step 51, 24 December 2026, brought up to date on 26 December. Drafted by Claude. It says what to show and in which order. The words are the founder's.*

**Only made-up firms are shown.** There is no customer who could give permission. Say so in the first minute.

## Two recordings, each with one whole month

The step asks for the core job done from Claude and from ChatGPT. Each app gets one made-up month of its own, from its start to the signature.

| | First: ChatGPT's month | Then: Defence 7, with Claude's month |
| --- | --- | --- |
| Firm | "Made-up ChatGPT Month" | "Made-up Claude Month" |
| Length | About 4 to 5 minutes | Up to ten, with the month in the first half |

| | |
| --- | --- |
| Client | `mock_sample_2` |
| Month | November 2026, not started before the recording. **Each can be done once** |
| Where | Staging, on the same build as production. Never mix the two: a passkey made on one doesn't work on the other |
| Who | The founder's own account, as reviewer, with a passkey made on staging |
| Ran before | "Made-up Test Firm 29", which ran [a whole month](../../step-29-the-worker-platform/evidence/staging/month-2026-12-21.txt) on 21 December, by a script |
| Spare | "Made-up Try-out Firm 102952". Its month is already under way, so it shows a signature and no approval. Nobody touches it before the recordings |

**An approval does not finish a month.** The month then posts, waits for a separate signature, and only then ends. In the script's run the approval came at 72 seconds, the wait for a signature at 87, the signature at 103 and the end at 114. A person needs longer.

## The month, the same list for both apps

| # | Do | It worked when |
| --- | --- | --- |
| 1 | Ask the app which clients are mine | It names the firm for this recording |
| 2 | Start November for the client | The app asks first, then says it started |
| 3 | Ask what needs me | One question: line L4, $87.50 |
| 4 | Answer it: fuel for the van, account 62100, with the sample receipt | An entry is drafted, and nothing is posted |
| 5 | On our own page, **approve** with the passkey | The entry shows $87.50 |
| 6 | Write what happens to the 2 open balances, then **sign** with the passkey | 10 balances signed, 2 left open |
| 7 | Ask the app where the month stands | Signed, with 2 open items |

## Defence 7, minute by minute

| Minutes | Show | Have open |
| --- | --- | --- |
| 0:00 to 0:50 | The three questions, answered | [three-questions.md](../../venture/docs/three-questions.md) |
| 0:50 to 2:10 | **Live, from the start:** in Claude, start the month, ask what needs me, and answer the question (1 to 4) | Claude |
| 2:10 to 4:10 | Approve, wait, write about the open items, sign, wait until it says finished (5 and 6) | Our own page: this part needs no AI app, so it also shows the product on its own |
| 4:10 to 4:35 | Ask where the month stands, in ChatGPT, once it is connected to this firm. In Claude if it isn't (7) | ChatGPT |
| 4:35 to 6:00 | The five tests in a sentence, then the trail: four gates, what each changed | [five tests](../../venture/docs/universal-ai-application.md), [evidence-trail.md](../../venture/docs/evidence-trail.md) |
| 6:00 to 7:00 | The numbers: what is measured, what is estimated, what is zero | [scale-gate.md](../../venture/docs/scale-gate.md), part 3 |
| 7:00 to 8:00 | The moat, and the week away | The same page, parts 1 and 2 |
| 8:00 to 9:15 | The gate decision, and the best argument against it | The founder's own section |
| 9:15 to 10:00 | Three things for ninety days | [next-90-days.md](../../venture/docs/next-90-days.md) |

## What could go wrong

| Risk | Before | If it happens |
| --- | --- | --- |
| The connector asks to sign in again | Sign in to both apps an hour before | Use the web page |
| The app names another firm | Choose the firm on our page, then disconnect the connector and connect it again | Stop before the month is started |
| The month breaks halfway | Nothing can be rehearsed in it, because it can be done once | Keep the recording. Go on with the spare, and say which part is missing |
| The month stays at "posting" | Record ChatGPT's month first: it shows how long this takes | Go on to the trail and come back to sign. Don't ask ChatGPT yet |
| The board is slow | Ask about one client, not all | Keep talking; don't reload |
| The internet or an AI app is down | Take pictures the same day | Show them, and say they are pictures |
| Another tab shows private mail or a real name | A clean browser window, notifications off | Stop and record again |

**The build planned for the recordings:** `e2b036c3`, on staging and production until the last release of 26 December, which changed only the support form. The test of one firm against another ran on that build on 26 December ([NOTES](../NOTES.md#tenant-isolation)). The paid connector check passed on GitHub for the release's own commit ([run](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51934787389)), so it isn't paid for again.

## Assumed by Claude

- The two firms are made on staging just before the recordings. When this was written, Claude had not seen them there.
- The times are a plan. Nobody has timed a person doing it.
- Staging is the place to show, because nothing there touches a real person.
