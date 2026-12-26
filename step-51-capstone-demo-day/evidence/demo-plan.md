# Demo Day: a plan for ten minutes

*Step 51, 24 December 2026, brought up to date on 26 December. Drafted by Claude. It says what to show and in which order. The words are the founder's.*

**Only made-up firms are shown.** There is no customer who could give permission. Say so in the first minute.

## The one month to show

| | |
| --- | --- |
| Where | Staging, on the build that is graded. Never mix it with production: a passkey made on one doesn't work on the other |
| Firm | "Made-up Test Firm 29", which ran [a whole month](../../step-29-the-worker-platform/evidence/staging/month-2026-12-21.txt) on 21 December |
| Client | `mock_sample_2` |
| Month | **To choose the day before:** one that isn't started yet. November 2026 is finished there |
| Who | The made-up reviewer, with a passkey made on staging |

**An approval does not finish a month.** The month then posts, waits for a separate signature, and only then ends. In that run the approval came at 72 seconds, the wait for a signature at 87, the signature at 103 and the end at 114.

| Minutes | Show | Have open |
| --- | --- | --- |
| 0:00 to 1:00 | The three questions, answered | [three-questions.md](../../venture/docs/three-questions.md) |
| 1:00 to 2:30 | **Live:** in Claude, ask where the client's month stands; the screen appears; open the approval link; **approve** with the passkey | Claude, and our own page on staging |
| 2:30 to 4:00 | Wait until the page says it is waiting for a signature. Answer the open items, then **sign** with the passkey. Wait until the month says it is finished | Our own page: this part needs no AI app, so it also shows the product on its own |
| 4:00 to 4:30 | Ask ChatGPT where the same month stands. It should say finished and signed | ChatGPT |
| 4:30 to 6:00 | The trail: four gates, what each changed | [evidence-trail.md](../../venture/docs/evidence-trail.md) |
| 6:00 to 7:00 | The numbers: what is measured, what is estimated, what is zero | [scale-gate.md](../../venture/docs/scale-gate.md), part 3 |
| 7:00 to 8:00 | The moat, and the week away | The same page, parts 1 and 2 |
| 8:00 to 9:15 | The gate decision, and the best argument against it | The founder's own section |
| 9:15 to 10:00 | Three things for ninety days | [next-90-days.md](../../venture/docs/next-90-days.md) |

## What could go wrong

| Risk | Before | If it happens |
| --- | --- | --- |
| The connector asks to sign in again | Sign in to both apps an hour before | Use the web page |
| No month is waiting for approval | Start one the day before, leave it at approval, and look at it an hour before | Show a month already signed on the same build, and its evidence |
| The month stays at "posting" | Practise once on the same build and time it | Go on to the trail and come back to sign. Don't ask ChatGPT yet |
| The board is slow | Ask about one client, not all | Keep talking; don't reload |
| The internet or an AI app is down | Take pictures the same day | Show them, and say they are pictures |
| Another tab shows private mail or a real name | A clean browser window, notifications off | Stop and record again |

**The day before:** run the cross-tenant test and the connector check on the version you will show, and put both results in [NOTES](../NOTES.md). The connector check costs about $0.40 ([last run](../../step-34-every-client-every-release/evidence/production/connector-eval-2026-12-23.md)) and needs the founder's yes.

## Assumed by Claude

- Staging is the place to show, because a rehearsal there touches nobody. The founder may prefer production's made-up client; then every line in the table changes together.
- The screens look different since 26 December's design release on staging. Practise once on the new ones.
- The made-up firm and its reviewer's passkey are still on staging. Claude did not open staging to check.
