# Ledger Desk: memo for a first partner firm

*Step 50, revised 27 December 2026. Read and approved by the founder the same day. Written for the partner of an accounting firm that could be the first to try Ledger Desk.*

> **Read and approved by the founder on 27 December 2026. Not sent.**

**In short:** Ledger Desk is an AI worker that prepares a client's month-end for an accounting firm. A person approves every entry and signs. It runs today on made-up books. It has **no customers, no revenue and no signed pilot**. We ask one firm for 20 minutes, to watch one made-up month and tell us where it fails.

## The ask

1. Watch one made-up client's month, for 20 minutes.
2. Let one reviewer run a made-up month and tell us where it is wrong or slow.
3. If it is worth more, agree in writing what a good result is, using our [one-page template](../contract-of-success.md). A real client's books come only after a lawyer has read our terms.

We are not asking for money. The [current plan](../finance/raising.md) is to raise none until three firms have each paid for a second month.

## The problem

Before a firm can sign a client's month, someone has to compare the books with outside statements and explain each difference. We believe this takes [an hour or more per client](../idea-gate.md) at many firms. **That is still a belief**, and our [test log](../../evidence/tie-out-test-log.md) for it is empty. Three newer talks [speak against it](../../evidence/interviews/synthesis-2.md): checking was the slowest part in none of the three firms, and waiting for the client was in all three. Where a time to check was given, it was 10 to 20 minutes.

What we heard earlier, in [five talks](../../evidence/interviews/synthesis-1.md) with people the founder already knew:

- Local firms already use AI chat tools, with their own prompts and templates.
- They worry about reliability. In separate sessions with our prototype, one said that [reviewing entries one by one is the same as making them](../idea-gate.md). Another said we should [sell a correct close, not an automated one](../idea-gate.md). Both are the founder's reports.

These five prove no demand: none was in the group our tests count. We also wrote to [132 firms](../funnel.md) before we changed buyer: 117 trades businesses and 15 accounting practices. **Nobody replied.**

## The product

The worker reads one client's month, drafts missing entries, and [checks twelve balances](../scope.md): seven against outside statements and five against the books' own lists. It lists what is missing or doesn't agree. A reviewer approves and signs on our page with a passkey. The AI [never approves, signs or moves money](https://ledger-desk-prod.mr-junaid-ca.workers.dev/how-it-works).

It works on our own site, and inside Claude or ChatGPT through one connector. Anyone can [create an account](https://ledger-desk-prod.mr-junaid-ca.workers.dev/) and run a made-up client. Real books open only after we approve a firm.

## The evidence

Every test below used made-up books and made-up firms.

| What we can show | How it was tested | What it doesn't show |
| --- | --- | --- |
| It found [3 of 3 planted mistakes](../../evidence/pilots/week-01.md) in each of three rehearsals | We planted the mistakes. We or an AI played the firm | That it finds mistakes in real books |
| [84 checks](../../evidence/production/cross-tenant-2026-12-24.txt) that one firm can't reach another's data: 0 went wrong | Production, made-up firms, 24 December. Some checks are attempts on the other firm, others a firm's normal requests. The [run of 23 December](../../../step-34-every-client-every-release/NOTES.md) marked 4 of the 84 failed: the test didn't expect a third made-up firm. No data crossed | That a leak is impossible, or that later work holds |
| [40 of 40](../../../step-34-every-client-every-release/evidence/production/connector-eval-2026-12-23.md) test requests handled correctly in the connector | Our own test set, on production, 23 December, version `21052f6`. Tries on staging the same day got 36, 38 and [38](../../../step-34-every-client-every-release/evidence/connector-eval-2026-12-23-third.md), and we changed the worker after each. One miss was left as it was. So we had already worked on these requests | How it handles your staff's questions |
| [10 of 10 months](../../product/docs/load-report.md) started together reached the reviewer's turn | Staging | Speed or uptime for a real firm |
| A backup restored with [all 2,474 rows](../../product/docs/restore-drill.md) counted | A copy of production, 23 December, and again from the same snapshot two days later | Recovery of a real firm's books |

**What is missing:** no lawyer has read our terms, no outsider has tested our security, and we hold [no certification](../security/security-page.md). It [doesn't connect to QuickBooks](https://ledger-desk-prod.mr-junaid-ca.workers.dev/how-it-works). We have never timed a real reviewer, so we don't claim it [saves time](../gtm/messages.md). We have never compared it with a plain AI chat on real cases. On 26 made-up cases written by an AI [it did worse](../../../step-45-your-moat/evidence/hard-cases/README.md): 5 right, against 20 for plain Claude.

On 30 other cases written by an AI [the result was unclear](../../../step-45-your-moat/evidence/three-way-test/README.md): 29 right with our rules, 30 without them, and 30 for plain Claude. Those cases were too easy to tell, and the two sets can't be compared. So we don't claim it is [better](../moat.md).

## The numbers

**We have 0 customers. Only the AI and Cloudflare bills are measured, and those on made-up books. The rest are estimates and assumptions, priced for US practices.**

| | Today | Source |
| --- | --- | --- |
| Price | $25 for a signed client month up to 200 transactions, $37 above, and $0.25 for each transaction over 400. First month free. Nobody has paid it | [Pricing](../pricing.md) |
| AI cost | $0.033 to $0.046 for a rehearsal month, measured on small made-up books | [Unit economics](../unit-economics.md) |
| Contribution, estimated | $17.55 of a $25 month (100 transactions). $25.84 of a $37 month (400 transactions) | [Fleet and price](../finance/fleet-and-price.md) |
| Cost to win a customer (CAC) | None: no customer won. Cold email took about $25 of the founder's time | [Funnel](../funnel.md) |
| Lifetime value (LTV) and payback | None: no customer has stayed or left | [Unit economics](../unit-economics.md) |
| Break-even, estimated | 7 client files a month to cover the bills once a first firm has started ($134.55, with the founder's Claude plan left out). 17 with the plan ($354.55). 103 to pay the expert and the founder too ($2,219.88). It takes half the files to be $25 ones and half $37 ones | [Fleet and price](../finance/fleet-and-price.md) |
| A year with no customer | It costs $280.56 beyond the Claude plan, and $2,920.56 with it. No lawyer is paid in that year: the founder decided on 26 December 2026 that the lawyer waits until a firm is close to signing | [Plan](../finance/plan.md) |
| Runway | The founder can commit $500 for the year, beyond the Claude plan. It covers the running bills for a whole year with no firm ($280.56). It does not cover the month a first firm starts ($1,151.80, of which $500 is forming a company and $500 a lawyer reading the terms). Both one-off figures are unchecked guesses | [Plan](../finance/plan.md#the-working-plan) |

## The moat

**We have none proven yet.** We are building three things a rival would have to copy: [143 rule documents](../founders.md) approved by a qualified chartered accountant (as the founder reported), a record of each month's proposals, approvals and signatures, and tests for the hard cases. That last list has [0 of the 20 real cases](../moat.md) it needs.

The main threat is Intuit, which put [QuickBooks inside Claude](../pmf-verdict.md) this month. Our bet is that a firm will pay for a month a reviewer can check and sign. No firm has told us so. Two companies already sell AI month-end work to accounting firms, [Double and Basis](../market.md#8-read-again-on-27-december-2026), one with thousands of users by its own account, the other with outside security reports. That the AI prepares and a person signs does not set us apart from them.

## The team

One founder, who [studied chartered accountancy and did not qualify](../../founder-bio.md), builds with AI. A [qualified chartered accountant](../founders.md) approved the rules, unpaid. That was agreed as about two hours a week for two to three weeks.

**Your own reviewer signs a real pilot's month** (the founder's decision, 26 December 2026), as the [contract of success](../contract-of-success.md) says. That person is a qualified accountant who prepared none of the month's entries. The [review contract](../review-contract.md) that our expert signed still says Ledger Desk names and pays the reviewer, so our expert has to agree to the change before a real month.

## Assumed by Claude

- The reader is a partner firm, because the current plan is to raise no money yet. The founder can change this to an investor.
- 20 minutes is enough to watch one month. It comes from a draft and hasn't been timed.
- A firm's own reviewer has to be a qualified accountant, because the role in `founders.md` asks for one.
