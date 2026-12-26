# Bottleneck map: what still runs through the founder

*Step 46, 24 December 2026. Drafted by Claude from the [founder audit](founder-audit.md), the [cadence](cadence.md), the [bug triage](bug-triage.md), the [runbook](../../product/docs/runbook.md) and the decision log. Asked on 25 December 2026 what stops first, the founder said: severity 1. That agrees with rank 1. The order below it is Claude's.*

## The finding

**Claude's reading, for the founder to check:** today a week away would cost little, because there are 0 firms. What stalls is the building and the search for a first firm. On the day the first firm starts a month, that turns round: four things would each stop on one person, and nobody else can act on any of them.

So the map has two columns for the cost: a week away **now**, and the same week **with one firm on the service**. It is ranked by the second one, because that is the week this step is about.

## The map

| Rank | What runs through the founder | How often | A week away now | A week away with one firm |
| --- | --- | --- | --- | --- |
| 1 | **Every severity 1** (another firm's data, a wrong figure, something done twice): the call, the message to the firm, the release of the fix | None yet, 0 firms | Nothing | The firm waits a week for an answer that is promised within the hour. It may act on a wrong figure |
| 2 | **Going back to an earlier release, and every production release** | At least once for each step that ships; not counted | Finished work waits | A broken release stays up. Only the founder has the Cloudflare, Neon and GitHub access |
| 3 | **A month that is late or stopped**: seeing the alert, finding the cause, telling the firm | None yet | Nothing | The alert email reaches only the founder. The 4 hours promised in the service levels pass unseen |
| 4 | **Messages from strangers and firms**: the support form, feedback in the product, replies to email | 0 replies from 117 owners; the form is new since 24 December | A first interested firm could wait a week. **The form tells nobody when a message arrives** | The same, and a severity 1 could be sitting in the form |
| 5 | **Promises**: prices, pilot terms, a disputed bill | Rare | A yes from a first firm would wait | A dispute stays open. The bill itself is made by code |
| 6 | **Talks with people the founder knows** | 5 interviews so far; all came this way | The search for a first firm stops. This is the largest cost today | The second firm comes a week later |
| 7 | **Reading changes, committing, merging** | 72 commits and 30 merges in 14 days | Building stops after the first piece that needs a merge | The same |
| 8 | **Product choices** | About 21 log rows a day | Small ones go on under the audit's rule; the rest wait | The same |
| 9 | **The three-month check with a sponsor**, and the price that may follow | None yet; the first is due three months after a first signed month | Nothing | Nothing in most weeks. Missed once, a firm can leave without anyone having asked why |
| 10 | **The month's money**: contribution statement, bills paid, model cost | Once a month | Nothing: all zeros | A loss is seen a week later |
| 11 | **Monthly checks of the service** (the alert's schedule, the outside check, the backup) and the academy's updates | Monthly and weekly | A dead alert goes unseen for a week longer | The same, and it now matters: rank 3 rests on that alert |

**Not on the list, because it doesn't run through the founder:** approving bookkeeping rules (the expert alone), and checking and signing a month (the firm's own reviewer).

## What a worker can't take, whatever is chosen

- **The access.** Ranks 1 to 3 need a second **person** who can sign in. The founder decided on 23 December 2026 that this person is chosen before the first real firm starts. No worker replaces that.
- **The yes.** Releases, promises and severity 1 stay with a person. A worker can make sure that the right person hears in time, and prepare what they need.
- **The talks.** The audit keeps them with the founder.

## Which two go to workers

Ranks 3 and 4: the late months and the support messages. The founder chose them on 25 December 2026, after a first pick of all five. The facts on each option are in [options.md](../../../step-46-the-company-runs-on-workers/options.md). The rank above says what a stall costs, not what a worker would do well.

## Assumed by Claude

- "With one firm" means one real firm with one client's month running, as in the pilot terms. No such firm exists.
- The order of ranks 1 to 5 is Claude's judgment from the promises in the runbook and service levels. No loss has been measured, so no dollars are given.
- "Nobody else can act" follows from the runbook, which names no second person yet.
