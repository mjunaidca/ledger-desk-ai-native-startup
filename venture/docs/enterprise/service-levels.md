# Service levels we can offer a larger firm

*Step 47, 24 December 2026. The founder agreed the third line on 26 December 2026. Nothing here is in a contract. A lawyer reads the remedies first.*

Only two files stand behind this page: [our measured service levels](../../product/docs/service-levels.md) and [the load report](../../product/docs/load-report.md). All of it was measured on our test service with made-up firms. **No real month has run.**

## What we can offer today

The third line is agreed by the founder: a month that has reached nobody within 4 hours is free. No page for customers promises it until a lawyer has read it.

| Service level | Behind it | If we miss it |
| --- | --- | --- |
| **Nothing reaches the books without the firm's reviewer** | The product refuses anything else; tested on every change | We stop the work, tell the firm as soon as we know, and correct it with the firm's reviewer. That month is free |
| **The price agreed in writing** | Our AI cost never changes the bill | The difference is credited |
| **A started month is with a person, or we have called, within 4 hours** | 20 of 20 made-up months in two load tests, the slowest in 61 seconds. Small clients, ten at once | That month is free |

The 4 hours count from the start of the month to the first moment it waits for a person. Months the firm stopped itself, or that wait for the firm's answer, don't count.

**How fast we tell a firm** that a wrong entry or a leak happened: within one hour after we have seen it. That is our own rule since 26 December 2026 ([runbook](../../product/docs/runbook.md), incident 5), and it is in no contract. **We don't promise how fast we see it,** at night above all: one person, an alert for serious messages that was tried once and not seen on the phone, and no notice period agreed with a lawyer. The [support playbook](support-playbook.md) lists what must be in place first.

**One weak point in the third line:** we learn of a late month from an outside check that should run every 15 minutes. In its first four hours it ran once. Until a better check is in place, "we have called" rests on the firm calling us.

## What they will ask for, and what we must answer

| They ask | Honest answer | What would let us say yes |
| --- | --- | --- |
| **99.5% of closes on time** | **Not supported.** 20 out of 20 is good, and far too few. With no failure at all it would take about 600 months to back 99.5% with 95% confidence | Real months, counted. Report the count, not a percentage, until then |
| **99.9% uptime** (or any figure) | **Not supported.** We have no record of uptime, because the outside check runs too rarely | An outside monitoring service that asks every few minutes, for at least a quarter |
| **Answers within X seconds** | **Not promised.** Ten questions at once: middle 18 seconds, slowest 31. The first after a quiet spell: 42 | Keep the privacy check awake (about $28 a month) or run a second one |
| **It works with our 40 clients** | **Not supported.** Ten months at once were measured, not forty. The status board takes 1.3 to 2.0 seconds for three clients on staging, and was never timed with forty ([measurements](../../../step-47-enterprise-ready/evidence/status-board-staging.md)) | The load test again at forty |
| **24-hour support** | **No.** One person | A second person |
| **Data restored within X hours** | A restore was rehearsed on 23 December 2026 on a copy of production. No time is promised | A timed drill at a real firm's size |
| **Accuracy of X%** | **Not promised.** No real entry has been decided by a real reviewer | The first three real months |

The 600 is the "rule of three": 3 divided by 0.005.

## How a firm sees whether we kept them

Each month the founder runs [`service-levels.sql`](../../product/docs/service-levels.sql) and sends the firm its own months: how many started, how many reached a person in 4 hours, how many the firm stopped itself (these are not late), and the slowest. **The report doesn't show our calls or any credit,** because the product records neither: the founder adds them by hand, from their own notes and from Stripe. The query gives one line for each firm and calendar month, by the day each month's work started. Send a firm **only its own lines**. Our own sample clients stand apart, at the end.

## Never write

- "Guaranteed", "always available", "99.9%", or "SOC 2 compliant".
- A speed or an accuracy number without the test it came from.

## Assumed by Claude

- The first two remedies are Claude's proposals. The call in the third line is Claude's too: the founder agreed that a month which reaches nobody in 4 hours is free. The founder's step 37 rule already credits a month in full when a dispute is right.
- The $28 a month comes from `privacy-filter-eval.md`, by way of the load report.
- (26 December 2026) The hour counts from when we have seen the fault. The founder's words were "Makes sense to tell", to the question whether we tell the firm within the hour.
