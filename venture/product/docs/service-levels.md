# Service levels and alerts

Status: **the promises are chosen; no real firm has a month here yet.** Drafted by Claude on 23 December 2026 from the founder's answers of that day.

## The promises

In this order. When two collide, the higher one wins, and the firm is told. Order and time: suggested by Claude, accepted by the founder.

| | What we promise a firm | Measured by | The setting | Where it stands |
| --- | --- | --- | --- | --- |
| **1. Accurate** | Nothing reaches the books until the firm's reviewer approves it, and a balance that doesn't agree is shown, never smoothed over | Of the entries the AI proposed and a reviewer decided, how many were accepted as proposed | Approval before posting: always, the product refuses anything else. Accepted as proposed: **no number promised yet**; the first real months give the starting point | No real month yet |
| **2. The agreed price** | The firm pays the price agreed in writing, whatever the AI cost us | The AI's cost of each month | We look into any month above $1.00. The product itself stops only at the firm's budget for all its work in a calendar month ($5.00 unless set) | A whole made-up month cost $0.039 on staging (step 24's run) |
| **3. On time, never silent** | A started month is with the reviewer, or we have called the firm, within 4 hours | From the start to the first moment it waits for a person. A month that never got there counts as broken, unless the firm itself stopped it in those 4 hours | 4 hours. We are alerted at 30 minutes, so that we know first | Made-up months took 10 to 45 seconds on staging, one at a time. Ten at once: slowest 61 and 54 seconds in two runs ([load report](load-report.md)) |

**How to measure:** [`service-levels.sql`](service-levels.sql), once a month and after an incident. It takes the costs and the reviewer's decisions from the usage rows, and the times from the month's own steps in the case file, because a month with no entries leaves no usage row about reaching a person. Our own sample clients are counted apart, and so is a month the firm stopped itself in its first 4 hours (`stopped_by_the_firm`). **The report doesn't show calls or credits,** because the product records neither: the founder adds them by hand.

## A known limit: the first message after a quiet spell

The check that hides personal details sleeps after ten quiet minutes and takes about 40 seconds to wake. Since 23 December 2026 a typed question waits up to 40 seconds for it. In the second load test the first question after a quiet spell was answered in 42 seconds. If waking takes longer, the question is still refused, never passed on unchecked, and the person is asked to send it again. A message from a phone waits only 15 seconds, so there the first one is usually still refused.

- We promise nothing about how fast a **typed question** is answered. Measured with ten at the same moment: middle 18 seconds, slowest 31 ([load report](load-report.md)).
- Months were not held up by it: all twenty in the two runs reached a person within 61 seconds.

## Alerts: only what a customer would feel

| Symptom | How it is seen | The setting now |
| --- | --- | --- |
| People can't open or use Ledger Desk | The front door or sign-in doesn't answer a visitor as it should, or the records or sign-in database can't be read | Any |
| A month is late | It was started and has not reached a person | 30 minutes |
| A month was not prepared | It stopped in the last day because the AI could not do the work, or asked a question instead. A stop the firm chose itself is not counted | Any |
| An entry may or may not be in the books | Its outcome is unknown | Any |

**Not alerts:** an error that a second try absorbed, a slow database call, a busy processor, a firm's budget being used up.

**How it reaches the founder.** GitHub opens the status page about every 15 minutes (`.github/workflows/status-watch.yml`). If a symptom is still there 75 seconds later, the run fails and GitHub mails the person who last changed the schedule. The page it links to says what is wrong and names no firm. So an alert comes up to about 17 minutes after the symptom, or later when GitHub is busy.

**What nobody would notice yet**

- A sign-in page that answers but lets nobody in. Checking that needs a real sign-in every 15 minutes, with a password kept at GitHub.
- A month a reviewer approved whose next step never woke. The decision is on record and is read again when the wait ends, but until then it looks like a month waiting for its reviewer.
- A month that was not prepared more than a day ago and that nobody carried on. It stays on the firm's own home page.
- The privacy filter being down. Asking it every 15 minutes would keep it awake and cost money all day. People see a refusal and can say so.
- An outage during which GitHub is down too.
- A right-looking but wrong answer. No alert can see that; the reviewer and the evals do.

## Assumed by Claude

- Thirty minutes for the alert: well before the 4 hours, and long after a made-up month's 45 seconds. Real months will be larger.
- "The promised amount" is the price the firm pays, not our AI cost. The $1.00 is Claude's setting, about 25 times what a made-up month cost.
- No accuracy number is promised, because there is no real month to base one on.
