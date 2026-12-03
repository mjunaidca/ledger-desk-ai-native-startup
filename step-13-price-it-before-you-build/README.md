# Step 13: Price It Before You Build

Most founders set a price after they build, and find out too late that each job costs more than they charge. In this step you build a small cost model in TypeScript, with tests, before any product exists: model tokens per job by kind of work, runtime, and the minutes a person spends reviewing each job. You set a first price per result from what your interviewees say they spend today, work out the contribution for one customer on paper, and find the line that matters most.

> 🚀 **For your venture:** a shop owner told you they pay a bookkeeper a fixed amount a month, or lose a weekend to it. If Ledger Desk charges less than that, and each closed month costs it a fraction in model calls and accountant review, there is a business. If not, better to know now.

**Time:** about 5 hours.

## Learn first

- [32.3 The model is the biggest bill](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/choosing-the-foundation/the-model-is-the-biggest-bill/). Why tokens, not servers, decide what a worker costs.
- [32.4 Price your own worker](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/choosing-the-foundation/price-your-own-worker/). The cost model this step is modelled on.
- [37.1 Contribution, not profit](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-economics-of-digital-ftes/contribution-not-profit/). What a worker earns after the costs it causes.
- [The numbers and the risks](https://agentfactory.panaversity.org/from-skills-to-income/the-numbers-and-the-risks/). The economics of a services firm that sells the work.

## Why this step matters

A price is a hypothesis too, and the cheapest time to test it is before you build. A cost model with honest labels (measured, quoted by an interviewee, or guessed) shows which guess your business depends on, so you can check it in the next conversation instead of discovering it in your first month's bill.

## Why this technology for a startup: a cost model as code

- **What it is.** A small TypeScript module that computes the cost of one job from its parts (tokens per kind of work, model prices, runtime, review minutes) and the contribution at a given price, with tests.
- **Why a founder uses it.** Numbers in code can be tested, changed in one place and run for many scenarios, and steps 16, 18 and 35 replace its guesses with measurements.
- **What it solves.** Prices set by feel, and costs nobody added up.
- **Alternatives.** A spreadsheet (fine for a first look, but hard to test and easy to break), or no model at all.

## What you will learn

- Break one job into its costs: model calls, runtime and a person's review
- Label every number as measured, quoted or guessed
- Set a first price per result from what buyers spend today
- Work out contribution for one customer
- Find the line that matters most, and how to test it

## What you will build

`venture/toolkit/cost-model/`:

- `model.ts`: the kinds of work in one job (for Ledger Desk: categorizing transactions, matching bank lines, chasing exceptions, preparing the month's reports), each with tokens in and out per item, items per job, and the model it runs on; runtime per job; review minutes per job and the reviewer's hourly cost; prices in one place with the date you read them.
- `model.test.ts`: tests that a job's cost is the sum of its parts, that a price below cost shows a negative contribution, and that changing one assumption changes only what it should.
- `venture/docs/first-price.md`: the first price per result and how you set it (what interviewees spend today, quoted from your interview files), Contribution I for one customer for one month, the line that matters most, and every assumption labelled **measured**, **quoted** or **guessed**.

## Key concepts

- **Cost per job**: Model calls, runtime and review time for one finished result.
- **Price per result**: What the customer pays for one finished result, not for seats or hours.
- **Contribution I**: Revenue from a customer minus the costs that customer causes.
- **Sensitivity**: How much the contribution moves when one assumption changes.

## Outline

1. One job, broken into its parts
2. Tokens, runtime and review minutes
3. Labels: measured, quoted, guessed
4. A first price from what buyers spend
5. Contribution for one customer
6. The line that matters most

## Prerequisites

- [Step 12](../step-12-talk-to-real-people/), at least five interviews in (you may start this step while waiting for the rest)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Write the tests in the spec before Claude writes `model.ts`, as in step 3.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it plays a buyer who thinks your price is too high. As your **developer**, it builds the cost model to your tests. As your **domain expert**, it explains how the work is priced and billed in your field today. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 13, and write your "Done when" sentence at the top of `step-13-price-it-before-you-build/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-13-price-it-before-you-build/README.md, venture/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Break the job down.**

```text
Read book lessons 32.3 and 32.4, venture/docs/problem.md and my interview files. Help me list the kinds of work in one job of my venture [for Ledger Desk: one month of books kept and closed for one small shop], with how many items of each a typical customer has, which need a model and which can be plain code, and which a person reviews. Ask me, rather than guess, where my interviews or my expert have the answer. Don't write code yet.
```

**3. Specify and test, then let Claude build.** Write `SPEC.md` in `venture/toolkit/cost-model/` with the parts of a job and three tests you want, and commit it. Then:

```text
Read venture/toolkit/cost-model/SPEC.md. Write model.test.ts from it first and show me the tests failing, then model.ts until they pass. Keep prices in one object with the date read, and label every input as measured, quoted or guessed. Use the step 6 eval report for the tokens per item where it applies, and label those as measured. Don't change my spec.
```

**4. Price it and find the line that matters.**

```text
Run the model for one typical customer for one month. Then help me write venture/docs/first-price.md: a first price per result based on what my interviewees said they spend now (quote the interview IDs), Contribution I at that price, and a sensitivity table that changes each assumption by half and by double. Tell me which line moves the contribution most, and the question I should ask in my next interview to test it.
```

**5. Talk it through with your co-founder.** Defend your price. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Negotiate with me: you are a buyer from my target profile who thinks my price is too high, and you push back with what you pay today. Then step out of the role and tell me which line of my cost model you would attack as an investor, and whether my price still leaves a margin if that line is wrong. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**6. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-13: <what you did>`, tag it `step-13-done` in **History**, and click **Push origin**.

## Testing targets

- The cost model's tests pass, including a negative contribution below cost
- Every assumption is labelled measured, quoted or guessed

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-13-price-it-before-you-build/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] `venture/toolkit/cost-model/` has `SPEC.md`, `model.ts` and passing tests
- [ ] `first-price.md` sets a price per result from what interviewees spend today, with interview IDs
- [ ] Every assumption is labelled as measured, quoted by an interviewee, or guessed
- [ ] The line that matters most is named, with how you will test it
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-13-done` and pushed

## References

- [32.4 Price your own worker](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/choosing-the-foundation/price-your-own-worker/)
- [37.1 Contribution, not profit](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-economics-of-digital-ftes/contribution-not-profit/)
- [The numbers and the risks](https://agentfactory.panaversity.org/from-skills-to-income/the-numbers-and-the-risks/)

---

← [Step 12: Talk to Real People](../step-12-talk-to-real-people/) · [Roadmap](../README.md#roadmap) · [Step 14: The Prototype as a Prop](../step-14-the-prototype-as-a-prop/) →
