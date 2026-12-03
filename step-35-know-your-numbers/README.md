# Step 35: Know Your Numbers

The Launch stage asks whether your growth is repeatable with unit economics you know and can defend. In this step you build them from real data. You write a monthly contribution statement per worker and per customer from your usage rows, checked against the provider bills (Contribution I and II, as Part IV's Chapter 37 defines them). You build a sensitivity runner for the assumptions that move it most, find the biggest line (usually people's review time), set a price floor at 50 and 70 percent margins, and work out your customer acquisition cost, lifetime value and payback from your pilot and outreach records.

> 🚀 **For your venture:** for each shop, last month's fee minus the model calls, runtime and accountant review minutes its close took. If the accountant's review is two-thirds of the cost, the next step to a better margin isn't a cheaper model, it's a worker that needs less review.

**Time:** about 8 hours.

## Learn first

- [Chapter 37. The Economics of Digital FTEs](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-economics-of-digital-ftes/overview/), sections [37.1 Contribution, not profit](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-economics-of-digital-ftes/contribution-not-profit/), [37.2 The worked example](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-economics-of-digital-ftes/the-worked-example/), [37.3 The biggest line is people](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-economics-of-digital-ftes/the-biggest-line-is-people/), [37.4 Pay for accepted work](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-economics-of-digital-ftes/pay-for-accepted-work/) and [37.8 Build the contribution report with Claude Code](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-economics-of-digital-ftes/build-the-contribution-report/).
- [Lab 37: Run the books, set the price](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-economics-of-digital-ftes/lab/).
- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup), the Launch stage's exit criteria: CAC, LTV and payback as numbers you know and can defend.

## Why this step matters

A worker that costs more than it earns is a hobby, not a business. Founders often find out which theirs is only when the money runs out. A monthly contribution statement from real usage, checked against the bills, tells you every month, per customer, whether you are building a business, and which line to work on.

## Why this technology for a startup: a contribution statement from usage rows

- **What it is.** A report, built by code from the usage rows of step 25, that subtracts each customer's direct costs (model calls, runtime, review time) from what they pay (Contribution I), then the costs of running the workers and the platform (Contribution II).
- **Why a founder uses it.** It is the truth about your unit economics, per customer and per worker, every month.
- **What it solves.** Prices set by hope; margins nobody measured; growth that loses more money with each customer.
- **Alternatives.** A spreadsheet from the bills (no per-customer view), or accounting software alone (it sees costs, not jobs).

## What you will learn

- Build Contribution I and II per customer and per worker from usage rows
- Reconcile them with the provider bills
- Run sensitivity on review rate, model mix and context length
- Find the biggest line and what would shrink it
- Set a price floor at a target margin
- Work out CAC, LTV and payback from your own records

## What you will build

In `venture/product/`:

- `reports/contribution.ts`: a monthly contribution statement per customer and per worker from usage rows (revenue, model cost, runtime, review minutes at the reviewer's cost, Contribution I; then worker and platform costs, Contribution II), with tests, modelled on 37.8.
- A reconciliation with the month's provider bills (Cloudflare, Neon, each model provider), explaining every difference over five percent.
- `reports/sensitivity.ts`: what happens to contribution when the review rate, model mix or context length changes.

In `venture/docs/`:

- `unit-economics.md`: the statement for the last pilot month, the biggest line and what would shrink it, a price floor at 50 and 70 percent margins, and CAC, LTV and payback from your pilot and outreach records, each with how it was worked out and how sure you are (a small number of customers is said to be small).

## Key concepts

- **Contribution I**: A customer's revenue minus the direct costs of their jobs.
- **Contribution II**: Contribution I minus the costs of running the workers and platform.
- **Price floor**: The lowest price that still reaches a target margin.
- **CAC**: Customer acquisition cost: what you spent to win each customer.
- **LTV**: Lifetime value: the contribution you expect from a customer over the time they stay.
- **Payback**: How many months of a customer's contribution it takes to recover their CAC.

## Outline

1. Contribution, not profit
2. The statement from usage rows
3. Checked against the bills
4. The biggest line
5. Sensitivity
6. A price floor
7. CAC, LTV and payback

## Prerequisites

- [Step 34](../step-34-production-ready/), with at least one month of pilot usage

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Every number in `unit-economics.md` comes from code or a bill, not from a guess.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it challenges the line in your numbers you trust least. As your **developer**, it builds the statement and checks it against the bills. As your **domain expert**, it explains your field's busy seasons and how they change costs. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 35, and write your "Done when" sentence at the top of `step-35-know-your-numbers/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-35-know-your-numbers/README.md, venture/CLAUDE.md, venture/product/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. The statement.**

```text
Read book lessons 37.1 to 37.3 and 37.8, and Lab 37. Write venture/product/reports/contribution.ts, tests first, that builds a monthly contribution statement per customer and per worker from the usage table: revenue, model cost, runtime, review minutes times the reviewer's hourly cost, Contribution I, then worker and platform costs and Contribution II. Run it on last month's production usage and show me the result, aggregated, with no customer names.
```

**3. Check it against the bills.** Download last month's bills from Cloudflare, Neon and each model provider. Don't commit them.

```text
Here are last month's bill totals by provider and service: [paste totals only]. Reconcile them with the contribution statement's costs and explain every difference over five percent. Fix the statement if it's wrong; tell me if the bill includes something the statement can't see.
```

**4. Sensitivity, the floor and the acquisition numbers.**

```text
Write reports/sensitivity.ts for review rate, model mix and context length, and run it. Then help me write venture/docs/unit-economics.md: the statement, the biggest line and what would shrink it, a price floor at 50 and 70 percent margins, and CAC, LTV and payback from my pilot and outreach records in venture/evidence/. Show each calculation, and say plainly how few customers it rests on.
```

**5. Talk it through with your co-founder.** Stress-test your numbers. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Be the investor reading our contribution statement. Ask me what drives CAC, LTV and payback, and which number I'm least sure of. Then show me how payback changes if that number is 30 percent worse, and ask me what I would do. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**6. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-35: <what you did>`, tag it `step-35-done` in **History**, and click **Push origin**.

## Testing targets

- The contribution report's tests pass, and it reconciles with the bills within five percent or explains why
- CAC, LTV and payback each show their calculation

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-35-know-your-numbers/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] A monthly contribution statement per customer and per worker, built by tested code from usage rows
- [ ] Reconciled with the provider bills, with differences over five percent explained (bills themselves not committed)
- [ ] `unit-economics.md` names the biggest line, a price floor at 50 and 70 percent margins, and CAC, LTV and payback with their calculations
- [ ] Tenant isolation: per-customer figures are computed under each company's row-level security or by a service identity that is audited, and committed reports are aggregated with no customer names
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-35-done` and pushed

## References

- [Chapter 37](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-economics-of-digital-ftes/overview/)
- [Lab 37](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-economics-of-digital-ftes/lab/)

---

← [Step 34: Production Ready](../step-34-production-ready/) · [Roadmap](../README.md#roadmap) · [Step 36: Get Paid](../step-36-get-paid/) →
