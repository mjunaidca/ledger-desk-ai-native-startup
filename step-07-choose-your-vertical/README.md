# Step 7: Choose Your Vertical

The Idea stage starts with a choice most founders make too fast: what, exactly, your company does, and for whom. In this step you name one body of work, not an industry, and screen it with eight tests, each scored with evidence. You choose a beachhead, the narrowest first group of buyers you can win, and you make the business-model decision this whole academy turns on: will you sell finished work, or software? You also turn `venture/CLAUDE.md` into your company's instructions, so every later session starts from the same facts.

> 🚀 **For your venture:** "AI for accounting" is an industry. "Keeping the books for independent retailers with one to three shops, and closing them by the fifth working day of each month" is a body of work you can test, price and deliver. Ledger Desk starts there.

**Time:** about 5 hours.

## Learn first

- [Sell the work, not the software](https://agentfactory.panaversity.org/from-skills-to-income/sell-the-work-not-the-software/), and the three pages after it: [How AI-native firms change whole industries](https://agentfactory.panaversity.org/from-skills-to-income/how-ai-native-firms-change-industries/), [Starting an AI-native services firm](https://agentfactory.panaversity.org/from-skills-to-income/starting-an-ai-native-services-firm/) and [The numbers and the risks](https://agentfactory.panaversity.org/from-skills-to-income/the-numbers-and-the-risks/). The academy's required reading, and the case for selling the result instead of the tool.
- [From Skills to Income](https://agentfactory.panaversity.org/from-skills-to-income/overview/). The routes from what you can build to what people pay for, including founding a company.
- **Read first, in full:** [*The Founder's Playbook: Building an AI-Native Startup*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup), Anthropic's guide that this academy follows. Above all its opening section on how being a founder is changing. Why choosing what to build now matters more than being able to build it.

## Why this step matters

Every later step is aimed at the vertical you choose here: your interviews, your price, your worker's tools, your moat. A vertical that is too broad gives you interviews that don't agree and a product that fits nobody. One that fails a test you didn't check (no budget holder, no data, no expert) fails months later, after you have built. Checking eight things now is cheap.

## The trap to avoid

Choosing the idea you are most excited about instead of the one the evidence supports. Excitement is useful fuel, and a poor judge. Here Claude argues against your vertical before you score it, so you meet the strongest objection while it is still cheap to change course.

## What you will learn

- Tell a body of work from an industry
- Score a vertical on eight tests, each with evidence
- Pick a beachhead you can reach and win
- Decide between selling finished work and selling software, with reasons
- Write your company's `CLAUDE.md` and keep a decision log

## What you will build

`venture/docs/vertical-decision.md` (a draft, finalized at the Idea gate in step 15):

1. **The body of work**, in one sentence: what is done, for whom, how often.
2. **The eight tests**, each scored 0 (fails), 1 (unclear) or 2 (passes), with the evidence for the score:
   1. It is one body of work you can name, not an industry.
   2. It recurs, often enough to matter.
   3. It costs the buyer real time or money today.
   4. A buyer with a budget can say yes without a committee.
   5. You can reach at least twenty buyers in a month.
   6. A person can check the output, so the work can be reviewed and signed.
   7. You can get the data the work needs, with the rights to use it.
   8. A committed domain expert is on the team (required: a 0 here stops the vertical).
3. **The beachhead**: the narrowest first group, and why you can reach and win it.
4. **Work or software**: sell finished work (a service, priced per result, done by AI Workers with your expert reviewing), or sell software (a tool the customer runs). The reasons, and what would change your mind.
5. **Claude's case against**, and your answer to its strongest objection.
6. **The entry route**: [piggyback first or native first](../docs/piggyback-protocol-pivot.md#two-routes-chosen-in-step-7). Answer the four PPP questions (API maturity, marketplace presence, fragmentation, AI applicability) for the systems your buyers already run, name those systems and their marketplaces, and choose the route with your reasons.

And `venture/CLAUDE.md`, rewritten for the company: the vertical, the beachhead, the business model, the rules every session follows, and where things live.

## Key concepts

- **Vertical**: One body of work for one kind of buyer.
- **Beachhead**: The narrowest group of first customers you can reach, serve and win.
- **Selling the work**: Charging for a finished result (books closed, invoices settled), not for a tool.
- **Budget holder**: The person who can say yes and pay.
- **Decision log**: One dated line per decision, with the reason and the evidence.

## Outline

1. A body of work, not an industry
2. The eight tests
3. Claude argues against it
4. Your beachhead
5. Work or software
6. The company's `CLAUDE.md`

## Prerequisites

- [Step 6](../step-06-measure-an-ai-worker/), or a pass on all seven toolkit tests in [Step 00](../step-00-readiness-check/)
- The required reading above, done before you start

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Write your "Done when" sentence in `NOTES.md` before the first prompt.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it argues against your favourite vertical. As your **developer**, it has no code to write yet. As your **domain expert**, it explains how the work is done, priced and regulated in each vertical you consider. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 7, and write your "Done when" sentence at the top of `step-07-choose-your-vertical/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-07-choose-your-vertical/README.md, venture/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Name the work.**

```text
I want to build [your idea, or Ledger Desk]. Ask me questions, one at a time, until we can write the body of work in one sentence: what is done, for whom, how often, and what the buyer gets at the end. Push back if my answer is an industry rather than a body of work. Don't write any file yet.
```

**3. Hear the case against it first.**

```text
Before I score this vertical, argue against it as a sceptical investor who has seen a hundred AI startups in this space. Give me the five strongest reasons it fails, most serious first, each with what evidence would prove you wrong. Don't soften them.
```

**4. Score the eight tests.**

```text
Read docs/piggyback-protocol-pivot.md. Create venture/docs/vertical-decision.md with the six sections in this step's README. For each of the eight tests, ask me for my score and my evidence, and challenge any score of 2 that rests on an opinion rather than evidence. Where I don't know yet, score it 1 and write the question that step 9, 10 or 12 must answer. Put your strongest objection from the last prompt in section 5 and help me write an honest answer.
```

**5. Choose the beachhead and the model.**

```text
Help me pick a beachhead: list three candidate groups within this vertical, and for each, how I would reach twenty of them in a month and why they would buy first. Then lay out selling finished work against selling software for this vertical, using the required reading: who pays, how the price is set, what the expert does, and what scales. I'll decide; write my decision and reasons in sections 3 and 4.
```

**6. Rewrite the company's instructions.**

```text
Rewrite venture/CLAUDE.md as my company's instructions: the vertical, the beachhead, the business model, the rules every session follows (from step 1), and where decisions, evidence and code live. Keep it under 60 lines. Add today's decisions to venture/docs/decision-log.md.
```

**7. Talk it through with your co-founder.** Argue against your own shortlist. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Be a sceptical co-founder. For each vertical on my shortlist, make the strongest case against it, then ask me the one question whose answer would change my choice. Tell me which of the eight tests my favourite is weakest on, and don't let me pick what I like over what the evidence favours. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**8. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-07: <what you did>`, tag it `step-07-done` in **History**, and click **Push origin**.

## Testing targets

- Every score in the eight tests has evidence or a named open question
- Test 8 (a committed expert) is scored with the expert's agreement

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-07-choose-your-vertical/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] `vertical-decision.md` has all six sections, including the entry route with the four PPP questions answered, and every score has evidence or an open question for a later step
- [ ] Claude argued against the vertical before you scored it, and its strongest objection is answered in the file
- [ ] The work-or-software decision gives its reasons and what would change it
- [ ] `venture/CLAUDE.md` describes the company, and the decision log has today's decisions
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-07-done` and pushed

## References

- [Sell the work, not the software](https://agentfactory.panaversity.org/from-skills-to-income/sell-the-work-not-the-software/)
- [From Skills to Income](https://agentfactory.panaversity.org/from-skills-to-income/overview/)
- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup)

---

← [Step 6: Measure an AI Worker](../step-06-measure-an-ai-worker/) · [Roadmap](../README.md#roadmap) · [Step 8: The Founding Pair](../step-08-the-founding-pair/) →
