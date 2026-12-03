# Step 6: Measure an AI Worker

A worker you can't measure is a worker you can't sell, price or improve. In this step you measure the tiny worker from step 2: you write a golden set of twenty cases from your venture with the right answer for each, check its answers with code first and a model judge second, work out the cost of each call from its tokens, and run the same set on a cheaper model to compare quality and cost. These are the words Part IV of the book assumes you know. This step ends the Founder's Toolkit with your first project defence.

> 🚀 **For your venture:** your price, your margin and your promise to customers all rest on two numbers: how often the worker is right, and what each job costs. For Ledger Desk: twenty bank lines, the category an accountant would choose for each, and the cost of categorizing all twenty on two models.

**Time:** about 6 hours, plus the defence.

## Learn first

- [24.2 Golden sets](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/golden-sets/). Cases with known right answers, and how to pick them.
- [24.4 LLM-as-judge](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/llm-as-judge/). When a model may grade a model, and when code must.
- [21.12 What each call costs](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/tokens-caching-and-what-a-call-costs/). Tokens in, tokens out, and the price of a call.
- [29.1 Tokens and why output varies](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/tokens-and-why-output-varies/) and [29.3 Tiers: quality, latency and cost](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/tiers/). Why the same job costs more on one model than another.
- [32.3 The model is the biggest bill](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/choosing-the-foundation/the-model-is-the-biggest-bill/). Why model choice, not hosting, decides a worker's cost.

**Official docs:**

- [Define success criteria and build evaluations](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests). Writing tests for a model's output.
- [Pricing](https://platform.claude.com/docs/en/about-claude/pricing). The prices you use for the cost of each call.
- [Promptfoo: getting started](https://www.promptfoo.dev/docs/intro/). The academy's eval framework: test cases, providers, assertions, a report and side-by-side models.
- [Promptfoo: assertions](https://www.promptfoo.dev/docs/configuration/expected-outputs/) and [model-graded checks](https://www.promptfoo.dev/docs/configuration/expected-outputs/model-graded/). Code checks first, a judge only where code can't decide.
- [Promptfoo: custom providers](https://www.promptfoo.dev/docs/providers/custom-api/). Calling your own TypeScript worker from an eval.

## Why this step matters

"It seems to work" is how founders end up with a product that is right 80 percent of the time and priced as if it were right every time. A golden set and a cost per job turn opinions into numbers you can defend to a customer, an investor and yourself. You will build on them in steps 13, 16, 25 and 35.

## Why this technology for a startup: evaluation and cost per job

- **What it is.** A golden set is a fixed list of cases with known right answers. Code checks catch what can be checked exactly; a judge model grades what can't, against a rubric. The cost per job is the sum of each call's input and output tokens times the model's prices.
- **Why a founder uses it.** It is how you know whether a change made the worker better, and whether a cheaper model is good enough.
- **What it solves.** Guessing at quality and cost; choosing a model by fashion.
- **Alternatives.** Trying a few examples by hand (you see what you hope to see), or trusting a public benchmark (it isn't your work).

## What you will learn

- Write twenty cases that cover the common, the awkward and the dangerous
- Check with code first, and use a judge only where code can't
- Keep some cases held out, so you don't tune the worker to the test
- Work out the cost of a call and of a job from its tokens
- Compare two models on the same set, on quality and cost

## What you will build

In `venture/toolkit/tiny-worker/`:

- `golden/cases.jsonl`: twenty cases from your venture (made up, or anonymized and approved by your expert), each with an input and the right answer; five marked held out.
- `promptfooconfig.yaml` and `provider.ts`, in [Promptfoo](https://www.promptfoo.dev/docs/intro/), the academy's eval framework: the worker as a custom TypeScript provider, run on every case, checked with code where it can (the category is exactly right) and by a judge model only where it can't (is the reason sound?). It writes `eval-report.md` with the score, the failures, and the tokens and cost of each case. The cases stay in your own `golden/cases.jsonl`, so you could move them to another framework unchanged.
- The same eval on a cheaper model, and a short comparison: quality, cost per job, and which you would choose and why.

## Key concepts

- **Golden set**: Cases with right answers, fixed before you start improving.
- **Held-out cases**: Cases you never look at while improving, so the score stays honest.
- **Code check**: A check written in code; exact, cheap and always preferred.
- **Judge**: A model grading another model's answer against a rubric, used only where code can't check.
- **Cost per job**: What one complete piece of work costs in model calls.

## Outline

1. Twenty cases, with your expert
2. Code checks first
3. A judge for what code can't check
4. The cost of each call
5. A cheaper model, compared
6. Your defence

## Prerequisites

- [Step 5](../step-05-the-cloud-in-an-afternoon/)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** This is a milestone step: ask a second AI to review your work before you commit.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it challenges whether a cheaper model is good enough. As your **developer**, it builds and runs the eval. As your **domain expert**, it drafts golden-set cases and the expected answers for your expert to correct. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 6, and write your "Done when" sentence at the top of `step-06-measure-an-ai-worker/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-06-measure-an-ai-worker/README.md, venture/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Write the golden set with your expert.**

```text
Help me write venture/toolkit/tiny-worker/golden/cases.jsonl: twenty cases for my worker's job [for Ledger Desk: categorize a bank line], with fifteen common cases, three awkward ones and two that would be costly to get wrong. All data must be made up or anonymized. Leave the "expected" field empty: my expert and I fill in every right answer ourselves. Mark five cases held_out: true.
```

Fill in every expected answer with your expert. Don't let Claude fill them.

**3. Build the eval.**

```text
Read the evaluation docs and book lesson 24.4. Read the Promptfoo getting-started, custom-provider and assertion docs. Set up Promptfoo in venture/toolkit/tiny-worker/ with promptfooconfig.yaml and provider.ts (the worker as a custom TypeScript provider), loading the cases that aren't held out from golden/cases.jsonl. Check the category with a code assertion, and only for the reason use a model-graded rubric (sound, weak, wrong). Work out each case's cost from its input and output tokens and the published prices, kept in one prices.ts file with the date you read them. Have a small script turn Promptfoo's results into eval-report.md with the score, each failure with the worker's answer and the right one, and the total and per-case cost. Run it once with npx promptfoo eval, and show me the results view.
```

**4. Compare a cheaper model.**

```text
Add a cheaper model from the pricing page as a second provider, so Promptfoo runs both side by side on the same cases, then run the held-out cases for both models. Add a comparison to eval-report.md: score, cost per job, and the failures the cheaper model added. Tell me which you would choose for this job and what evidence would change your mind, but let me decide.
```

**5. Prepare your defence.** Read [SUBMITTING.md, section 10](../SUBMITTING.md#10-defend-your-project). Record up to five minutes: the worker runs; one call from its trace, with its cost worked out aloud; one test or case that failed and what you changed; and one thing Claude wrote that you changed or refused, and why. Put the link at the top of `NOTES.md`.

**6. Talk it through with your co-founder.** Decide what quality is good enough to charge for. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Look at our golden-set scores and our price per job with me. Which number would worry an investor, and which would worry a customer? Ask me what quality bar we need before we charge, and challenge me if I set it by what we got rather than what customers need. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**7. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-06: <what you did>`, tag it `step-06-done` in **History**, and click **Push origin**. Make sure the defence link is at the top of `NOTES.md` before you tag.

## Testing targets

- The eval runs on both models and writes `eval-report.md`
- The held-out score is reported separately from the rest

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-06-measure-an-ai-worker/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] `golden/cases.jsonl` has twenty cases with answers set by you and your expert, five held out
- [ ] Code checks are used wherever the answer can be checked exactly; the judge only for the rest
- [ ] `eval-report.md` gives the score, each failure, and the cost per case and per job on two models
- [ ] `NOTES.md` says which model you would choose for this job, and why
- [ ] Defence 1 recorded and linked at the top of `NOTES.md`; a second AI reviewed the work without Claude's grades
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** any decision this step asked of you is in `venture/docs/decision-log.md`, with the options you weighed and who decided it, and the main one is yours
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-06-done` and pushed

## References

- [24.2 Golden sets](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/golden-sets/)
- [32.3 The model is the biggest bill](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/choosing-the-foundation/the-model-is-the-biggest-bill/)
- [Define success criteria and build evaluations](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)

---

← [Step 5: The Cloud in an Afternoon](../step-05-the-cloud-in-an-afternoon/) · [Roadmap](../README.md#roadmap) · [Step 7: Choose Your Vertical](../step-07-choose-your-vertical/) →
