# Step 27: The PMF Verdict

This is the MVP stage's exit test. After at least three iteration cycles, you put your pilot's numbers against the targets you wrote in step 25: retention, revenue and referral. You run the Sean Ellis survey and report it with its sample size, and the effort test: are you still pushing every customer, or has the product started pulling? Claude makes the strongest case against your traction. If the numbers miss, you work through three diagnostic questions. Then you decide: **launch**, **adjust and run more cycles**, **pivot**, or **return to the Idea stage**. Every one of them can pass.

> 🚀 **For your venture:** if both pilot shops closed two months on time, one is paying and one referred a neighbour, you have signals. If one stopped answering after the first month, that is a signal too, and the honest verdict may be "adjust and run more cycles".

**Time:** about 6 hours, plus the defence.

## Learn first

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup), the MVP stage: iterating toward evidence rather than completeness, and pivoting when the evidence demands it; and its exit criteria, the product-market fit signals of retention, revenue and referral.
- [36.8 Measuring improvement](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-self-improvement-platform/measuring-improvement/). Reading your verified autonomy rate honestly.
- [The numbers and the risks](https://agentfactory.panaversity.org/from-skills-to-income/the-numbers-and-the-risks/). What the numbers must say before you grow.

## Why this step matters

The Launch stage spends money on growth. Growing a product that hasn't found its fit is the most expensive mistake a startup can make, because each new customer makes the problem bigger. A verdict written against targets you set before the pilot, with the case against it in the same document, is the cheapest protection there is.

## The three diagnostic questions

If the numbers miss, ask before you decide:

1. **Is one segment responding differently?** Maybe one kind of customer is pulling and the others aren't.
2. **Is it a positioning problem or a product problem?** Do they not understand what it does, or does it not do enough?
3. **What would have to be true** for the next cycles to reach the targets, and is that plausible?

## What you will learn

- Compare results with targets set in advance, without moving the targets
- Run and report the Sean Ellis test honestly, with its sample size
- Judge whether the product pushes or pulls
- Diagnose a miss before deciding
- Make and defend a decision from evidence

## What you will build

`venture/docs/pmf-verdict.md`:

1. **The numbers against the targets**: activation, Day 7 and Day 30 retention, revenue and referral, each against its step 25 target, with any false positive called out.
2. **The Sean Ellis result** with its sample size (a small sample is reported as small, not as a percentage alone).
3. **The effort test**: what you still do by hand to keep each customer, and whether it is shrinking.
4. **The verified autonomy rate** from the pilot, against the step 25 baseline.
5. **The case against**: Claude's strongest argument that you don't have fit, and your answer.
6. **The diagnosis**, if the numbers miss: the three questions answered.
7. **The decision**: launch, adjust and run more cycles, pivot, or return to the Idea stage, with what would reverse it.

Improved in Gilsdorf rounds, reviewed by a second AI, and defended in **Defence 4**.

## Key concepts

- **Product-market fit signals**: A named group that returns, pays or refers without being pushed.
- **Sample size**: How many people answered; it decides how much a percentage means.
- **Effort test**: Whether you are still pushing the product, or it has started pulling.
- **Moving the goalposts**: Changing a target after seeing the result. Not allowed here.

## Outline

1. Numbers against targets
2. The survey and its sample
3. Push or pull
4. The case against
5. If the numbers miss
6. The decision
7. Defence 4

## Prerequisites

- [Step 26](../step-26-first-users/), with at least three iteration cycles logged

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** This is a milestone step: a second AI reviews the verdict before you decide.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it argues the verdict both ways. As your **developer**, it has no code to write in this step. As your **domain expert**, it checks whether the results would matter to a professional in the field. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 27, and write your "Done when" sentence at the top of `step-27-the-pmf-verdict/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-27-the-pmf-verdict/README.md, venture/CLAUDE.md, venture/product/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Gather the numbers.** Send the Sean Ellis survey to every pilot user who has completed two jobs, then run the weekly report for the whole pilot.

```text
Read venture/docs/metrics.md (with its date), the pilot's weekly reports, the survey answers (anonymized) and venture/evidence/pilots/. Create venture/docs/pmf-verdict.md with sections 1 to 4 from this step's README. Compare each number with its target exactly as written in metrics.md; don't reinterpret a target. Report the survey with its sample size, and call out any false positive described in metrics.md.
```

**3. Hear the case against.**

```text
Make the strongest case that my product does not have product-market fit, from my evidence only, as a sceptical investor would. Then, if any number missed its target, help me answer the three diagnostic questions from this step's README in section 6, with evidence. Add your case to section 5 and help me write an honest answer.
```

**4. Decide and improve.** Write the decision yourself in section 7, with what would reverse it. Then:

```text
Grade pmf-verdict.md out of 10 in three areas: the numbers are real and against targets set in advance, the case against is weighed fairly, and the decision follows from the evidence. Give evidence for each grade and improve it for at most three rounds. Don't change my decision; tell me plainly if you think it doesn't follow.
```

**5. A second opinion.** Give the verdict and the anonymized evidence to a second AI, as the [method](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) describes, without Claude's grades. Paste its review back and let Claude weigh it.

**6. Record Defence 4.** Up to five minutes (see [SUBMITTING.md, section 10](../SUBMITTING.md#10-defend-your-project)): the numbers against the targets, your decision, the strongest argument against it, and one thing you changed because of it. Put the link at the top of `NOTES.md`.

**7. Talk it through with your co-founder.** Argue the other verdict. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Argue for the opposite of the verdict I'm leaning towards, with our own evidence, as strongly as you can. Then tell me which number in metrics.md would have to change for you to agree with me, and whether you think I'm deciding from evidence or from hope. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**8. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-27: <what you did>`, tag it `step-27-done` in **History**, and click **Push origin**. Make sure the defence link is at the top of `NOTES.md` before you tag.

## Testing targets

- Every number is compared with a target committed before the pilot
- The decision states what would reverse it

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-27-the-pmf-verdict/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] `pmf-verdict.md` has all seven sections, with each number against its step 25 target
- [ ] The Sean Ellis result is reported with its sample size
- [ ] The case against is in the document, with your answer, and a second AI reviewed it
- [ ] The decision follows from the evidence and says what would reverse it; if you adjust, pivot or go back, `NOTES.md` says how you continue
- [ ] Defence 4 recorded and linked at the top of `NOTES.md`
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-27-done` and pushed

## References

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup)
- [36.8 Measuring improvement](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-self-improvement-platform/measuring-improvement/)

---

← [Step 26: First Users](../step-26-first-users/) · [Roadmap](../README.md#roadmap) · [Step 28: Pay Down the Debt](../step-28-pay-down-the-debt/) →
