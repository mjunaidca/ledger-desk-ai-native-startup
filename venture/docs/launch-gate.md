# Launch gate

*Step 42, 24 December 2026. Evidence gathered by Claude. The decision at the end is the founder's.*

| Part | Claude's proposal | In one line |
| --- | --- | --- |
| 1. Repeatable growth with known unit economics | **Not met** | 0 customers, so no cost per customer, no lifetime value, no payback |
| 2. A product that holds production load | **Partly met** | Load and restore are shown on made-up firms; no person has done the drill |
| 3. Operations that run without the founder | **Not met yet** | The rules are written; the weekly brief has run on its schedule once, on staging |

## 1. Repeatable growth

| For | Against |
| --- | --- |
| One channel was tried and counted: 117 trades owners were sent a first message ([funnel](funnel.md)) | 0 replied, 0 calls, 0 pilots, 0 paying |
| | The emails asked about late payment and did not offer Ledger Desk, so they don't show whether anyone would buy ([channel](channel.md)) |
| | Only 15 of the 132 firms were accounting practices, the buyers the product now serves |
| | Whether strangers' inboxes received the emails is not known ([funnel](funnel.md)) |
| Prices are set, $25 and $37 a client month, on an estimate ([unit economics](unit-economics.md)) | No real client month exists, so contribution is an estimate, never measured. On that estimate, $25 falls under the founder's 70 percent floor between about 117 and 200 transactions |
| 5 interviews were held | All 5 came from people the founder knows ([channel](channel.md)); that is not a channel yet |

## 2. Production load

| For | Against |
| --- | --- |
| Ten times the planned pilot held after one fix: 10 of 10 months, 49 of 49 questions, no other firm's data seen ([load report](../product/docs/load-report.md)) | On staging, with made-up firms. Production was not loaded |
| Service levels are written, and an alert is set to look at the product about every 15 minutes ([service levels](../product/docs/service-levels.md)) | No real firm has a month against them. The alert's schedule did not start in its first four hours; its first scheduled run came later and passed. Nobody has seen its failure mail arrive ([load report](../product/docs/load-report.md)) |
| | With many firms the status page itself was once too slow and said the product was down. It was fixed; about 100 firms would bring it back, by an estimate that was not measured |
| Production's snapshot was restored to a new branch. Every table's row count matched, and so did one made-up client's month, row by row in nine tables ([restore drill](../product/docs/restore-drill.md)) | The restore from day-old data was done on 25 December 2026 from the snapshot of 23 December, 09:29 UTC, and everything matched ([output](../../step-35-production-ready/evidence/restore-drill/day-old-restore-2026-12-25.txt)) |
| A drill was run from the runbook and the firm's own screen ([incident drill](../product/docs/incident-drill.md)) | An AI played the helper and had the bookkeeper's answers. No person has done it, and there is no second person with access |
| | Defence 5 was not recorded on 24 December 2026. It was [linked](../../step-35-production-ready/NOTES.md) the next day |

## 3. Operations without the founder

| For | Against |
| --- | --- |
| [Cadence](operations/cadence.md), [spec template](operations/spec-template.md) and [bug triage](operations/bug-triage.md) are written | Used for hours, not weeks. No real report has met the triage |
| The [weekly brief](operations/spec-weekly-brief.md) is built, tested on made-up firms and on staging since 24 December 2026 ([release](../../step-42-the-founder-operating-system/evidence/staging/release.txt)) | It has run on its schedule once, on 25 December 2026 ([record](../../step-42-the-founder-operating-system/evidence/staging/first-scheduled-run.txt)). Once is not a habit, its firms are made up, and production did not send it on that day. *(26 December 2026: production is set to send one too; its first is due on Monday 28 December)* |
| The [audit](operations/founder-audit.md) sorts two weeks of work | Rebuilt from records, not a log kept at the time |
| | Every release and every severity 1 still needs the founder |

## The strongest case against going on to Scale

Scale multiplies what already works. Nothing has been shown to work with a customer: nobody has paid, nobody has finished a real month, and strangers did not answer. The later steps would add learning, enterprise features and a financial model to a product with no firm in it, and each would be tested against made-up firms again. Meanwhile the only thing that produced a conversation, asking people the founder knows, has never been run as a channel.

## The strongest case for going on

The academy lets a founder learn the next stage while the evidence is still missing, as long as the gate says so. The product side is further ahead than the selling side, and real firms can be asked after the holidays.

## Decision

**Go on to Scale, with growth not met.**

> The product is ahead of the selling, and firms are hard to reach over the holidays. I go on knowing that growth isn't met. The best argument against me is that I'm scaling something no customer has used.

*(Picked by the founder, 24 December 2026. Claude had shown the evidence and both cases first and recommended none.)*

**What sends me back to Launch:** "going back if nothing works till 30th Jan" *(the founder's words, 24 December 2026)*. What counts as "works": one real firm starts a month *(picked by the founder, the same day)*.

**Moved on 26 December 2026:** the day is now **28 February 2027**. If no real firm has started a month by then, the company goes back to Launch. The company is parked until Part II is done, by 10 January, so almost nobody would have been asked before 30 January, and a miss would have shown nothing. The dates were proposed by Claude and agreed by the founder: "yes all good". The founder's line above stays as it was written ([scale gate](scale-gate.md#the-decision)).

This decision doesn't change the table at the top: the Launch exit test is not passed.

## Assumed by Claude

- "Partly met" is not one of the README's words. It means some of the part's evidence exists and some doesn't.
- "49 of 49" adds the load report's 10 questions at once and 39 more.
