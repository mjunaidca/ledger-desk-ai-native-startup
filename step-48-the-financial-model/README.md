# Step 48: The Financial Model

A company needs a plan for its money as much as for its product. In this step you build a twelve-month financial model from your own numbers: a fleet of workers and its price, your fixed costs and the volume at which you break even, when building your own platform pays and when renting one is better, your runway, and the choice between bootstrapping and raising money. You assemble the First Reference Worker from your own platform, with its limits stated. And you plan the three ways an AI-native firm earns, and when each pays.

> 🚀 **For your venture:** at what number of shops does Ledger Desk cover its accountants, its hosting and its founders' pay? How many months of money are left at today's growth? Would an investor's money buy growth you can't get otherwise, or only a bigger bill?

**Time:** about 8 hours.

## Learn first

- [37.6 A fleet and its price](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-economics-of-digital-ftes/a-fleet-and-its-price/), [37.7 Build or rent, once more](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-economics-of-digital-ftes/build-or-rent-once-more/) and [37.9 The First Reference Worker](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-economics-of-digital-ftes/the-first-reference-worker/).
- [The numbers and the risks](https://agentfactory.panaversity.org/from-skills-to-income/the-numbers-and-the-risks/). The economics and risks of an AI-native services firm.
- [From Skills to Income](https://agentfactory.panaversity.org/from-skills-to-income/overview/). The routes from skills to income, and when each pays.
- [Founding across borders](../docs/founding-across-borders.md). Where your company is registered, and the taxes and currency costs your model must include.

## Why this step matters

Most startups don't fail because the product is bad. They run out of money before the good product finds enough customers. A model built from your own contribution statements and funnel, with its assumptions labelled, tells you how long you have, what has to go right, and whether outside money would speed you up or only make the stakes higher.

## The three earning routes

An AI-native firm can earn in three ways, and they pay at different times:

1. **Services** earn soonest: the work done for customers, priced per result.
2. **Recurring revenue** builds over time: subscriptions, plans and renewals as customers stay.
3. **Training and enablement** follow deployments: teaching customers' and partners' teams to work with your workers, once you have deployments to teach from.

Your model shows which you rely on, when, and how they add up.

## What you will learn

- Price a fleet of workers, and see how fixed costs spread
- Find your break-even volume
- Decide when to build your own platform and when to rent
- Build a twelve-month model with runway
- Weigh bootstrapping against raising
- Assemble a reference worker from your platform, with its limits

## What you will build

- `venture/product/reports/financial-model.ts` (or a spreadsheet exported to CSV, if you prefer, with its formulas explained): twelve months of customers, revenue by earning route, contribution from your step 35 statements, fixed costs (founders, the expert's review time, hosting, tools), break-even volume, cash and runway, with tests on the core calculations and every assumption labelled measured or assumed.
- `venture/docs/finance/fleet-and-price.md`: your fleet of workers, its price as 37.6 works it out, and build or rent as 37.7 does, for your numbers.
- `venture/docs/finance/plan.md`: three scenarios (slow, expected, fast), runway in each, the earning routes and their timing, and the bootstrapping or raising decision with its reasons and what would change it.
- `venture/docs/finance/reference-worker.md`: the First Reference Worker assembled from your own platform, as 37.9 describes, with what it can and can't do yet stated plainly.

## Key concepts

- **Fleet**: The set of workers a company runs, priced together.
- **Break-even**: The volume at which contribution covers fixed costs.
- **Runway**: How many months of cash are left at the current rate.
- **Build or rent**: Whether to run your own platform or pay for a hosted one, decided by numbers.
- **Reference worker**: A worker you can show as the standard of what your platform produces.

## Outline

1. A fleet and its price
2. Fixed costs and break-even
3. Build or rent, with your numbers
4. Twelve months, three scenarios
5. Runway, bootstrapping or raising
6. Three earning routes
7. Your reference worker

## Prerequisites

- [Step 47](../step-47-build-go-to-market/)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Label every assumption; a model is only as honest as its labels.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it challenges each assumption as an investor would. As your **developer**, it builds the model tests first. As your **domain expert**, it checks that your assumptions match how the field works. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 48, and write your "Done when" sentence at the top of `step-48-the-financial-model/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-48-the-financial-model/README.md, venture/CLAUDE.md, venture/product/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Fleet, price, build or rent.**

```text
Read book lessons 37.6 and 37.7, venture/docs/unit-economics.md and the contribution statements. Help me write venture/docs/finance/fleet-and-price.md: my fleet, its price worked out as 37.6 does, and build or rent as 37.7 does, with my numbers, every assumption labelled measured or assumed.
```

**3. The model, tests first.**

```text
Write venture/product/reports/financial-model.ts, tests first on the core calculations (contribution, fixed costs, break-even, cash and runway): twelve months of customers from my funnel, revenue by the three earning routes, contribution from my statements, fixed costs I give you, break-even volume, and runway. Run three scenarios (slow, expected, fast) from assumptions I set, and show me each month's cash in a table.
```

**4. The plan and the reference worker.**

```text
Help me write venture/docs/finance/plan.md: the three scenarios, runway in each, the earning routes and when each pays, and the case for bootstrapping and for raising, with what would change the decision. I decide. Then, from book lesson 37.9 and my platform, draft venture/docs/finance/reference-worker.md: the First Reference Worker assembled from our platform, with what it can and can't do yet.
```

**5. Talk it through with your co-founder.** Challenge the model before you choose how to fund it. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Challenge our financial model as an investor who has seen many. Ask which assumption the whole model rests on, show me the slow scenario if that assumption is wrong, and only then ask me whether we should bootstrap or raise. Don't let me answer before the numbers. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**6. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-48: <what you did>`, tag it `step-48-done` in **History**, and click **Push origin**.

## Testing targets

- The financial model's tests pass
- Three scenarios with runway, from labelled assumptions

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-48-the-financial-model/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] A tested twelve-month model with break-even and runway, every assumption labelled
- [ ] `fleet-and-price.md` with build or rent decided by your numbers
- [ ] `plan.md` with three scenarios, the three earning routes and their timing, and the bootstrapping or raising decision
- [ ] `reference-worker.md` states the reference worker's limits plainly
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-48-done` and pushed

## References

- [37.6 A fleet and its price](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-economics-of-digital-ftes/a-fleet-and-its-price/)
- [37.9 The First Reference Worker](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-economics-of-digital-ftes/the-first-reference-worker/)
- [The numbers and the risks](https://agentfactory.panaversity.org/from-skills-to-income/the-numbers-and-the-risks/)

---

← [Step 47: Build Go-to-Market](../step-47-build-go-to-market/) · [Roadmap](../README.md#roadmap) · [Step 49: The Company Story](../step-49-the-company-story/) →
