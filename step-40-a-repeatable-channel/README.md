# Step 40: A Repeatable Channel

The Launch stage's exit test asks for growth that is repeatable and comes through a channel. In this step you choose one acquisition channel, from what your interviews and pilots told you about where your buyers are, and run it as at least three measured experiments. Claude runs the outreach and follow-ups on a schedule from your tracker. You work out the cost of winning a customer through that channel, and build a funnel from first contact to paying customer.

> 🚀 **For your venture:** for Ledger Desk, the strongest channel might be accountants who refer their small clients, or a local retailers' association, or the directory listing, or a listing in the QuickBooks or Xero app store once step 44's adapter passes the vendor's review (the piggyback move of the [Piggyback Protocol Pivot](../docs/piggyback-protocol-pivot.md)). Pick one, run it properly for a month, and know what each new shop cost you.

**Time:** about 8 hours of work, over four to six weeks.

## Learn first

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup), the Launch stage: growth that is repeatable and channel-driven, and its warning against expanding before you are ready.
- [34.3 How work arrives: web events and schedules](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/workers-delegate-workflows-execute/how-work-arrives/). The schedule your outreach runs on.
- [docs/privacy-and-evidence.md](../docs/privacy-and-evidence.md). Outreach lists with real names stay outside Git; follow your country's rules on unsolicited messages.

## Why this step matters

Many startups grow their first customers through the founder's own network and then stall, because nothing they did can be repeated. One channel you understand (what it costs, how long it takes, what converts) is worth more than five you tried once. It is also what lets you tell an investor how money becomes customers.

## The trap to avoid

Expanding before you are ready, as the playbook warns: five channels at once, new segments, new countries, before one channel works. Each looks like growth, and together they hide whether anything is working. One channel, measured, first.

## What you will learn

- Choose a channel from evidence, not fashion
- Run it as experiments, each with a hypothesis and a measure
- Run outreach and follow-ups on a schedule, with Claude, from an anonymized tracker
- Work out CAC by channel
- Build a funnel from first contact to paying customer

## What you will build

- `venture/docs/channel.md`: the channel you chose and why (with evidence from your interviews and pilots), and the ones you didn't.
- `venture/evidence/channel/experiment-NN.md`: at least three experiments, each with a hypothesis ("accountants who already serve retailers will refer at least two shops each"), what you did, the numbers, and what you learned.
- Outreach on a schedule: messages and follow-ups drafted by Claude from your templates and sent on a schedule (a Cron Trigger in your product, or a scheduled Claude task), from a tracker that holds no personal details in Git. You approve each batch before it goes.
- `venture/docs/funnel.md`: each stage from first contact to paying customer, with numbers and conversion rates, and CAC for the channel (what you spent, including your own time at a stated rate, divided by customers won).

## Key concepts

- **Channel**: A repeatable way buyers find you: referrals, outbound, a directory, an incumbent's marketplace, a community, content.
- **Experiment**: A small, measured test of a channel, with a hypothesis written first.
- **Funnel**: The stages from first contact to paying customer, with the numbers at each.
- **CAC by channel**: What it costs to win one customer through one channel.

## Outline

1. Choose one channel
2. Three experiments
3. Outreach on a schedule
4. The funnel
5. CAC by channel

## Prerequisites

- [Step 39](../step-39-plugins-and-the-directories/)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Every message to a real person is approved by you before it is sent.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it argues against the channel you prefer. As your **developer**, it builds the funnel and the outreach schedule. As your **domain expert**, it explains where professionals in the field look for tools and who they trust. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 40, and write your "Done when" sentence at the top of `step-40-a-repeatable-channel/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-40-a-repeatable-channel/README.md, venture/CLAUDE.md, venture/product/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Choose the channel.** Decide first, yourself: write in `venture/docs/decision-log.md` the channel you would bet on and why, from your interviews and pilots, and commit it before you ask your AI.

```text
Read my interview syntheses, my pilot iteration log and venture/docs/unit-economics.md. List the channels my buyers could be reached through, with the evidence for each from my own files, what each would cost, and how fast it would show results. Don't recommend one: compare them with the choice I logged in venture/docs/decision-log.md, tell me where the evidence argues against it, and ask me one question at a time. I decide, and write my choice in venture/docs/channel.md.
```

**3. Plan three experiments.**

```text
Help me design three experiments for my channel, each with a hypothesis, what I will do, the number that would confirm or refute it, and the time it takes. Write experiment-01.md to -03.md in venture/evidence/channel/ with the plan sections only.
```

**4. Outreach on a schedule.**

```text
Set up outreach for the channel: message templates, a follow-up cadence of at most two follow-ups, and a schedule (a Cron Trigger in venture/product/ or a scheduled Claude task, whichever I choose) that drafts each batch from my tracker and waits for my approval before anything is sent. The tracker in Git holds IDs, segments and status only; contact details stay outside the repo. Follow the rules on unsolicited messages in my country; tell me where I must check them.
```

**5. The funnel and CAC.** After the experiments:

```text
Fill in the results of each experiment from my tracker and usage data, then write venture/docs/funnel.md: each stage from first contact to paying customer with its numbers and conversion rate, and CAC for this channel, counting my own time at the rate I give you. Tell me honestly whether the channel looks repeatable, and what would make it so.
```

**6. Talk it through with your co-founder.** Keep the channel honest. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Before each experiment, ask me for my hypothesis and the number that would prove it wrong, and write them in this step's NOTES.md. After it, compare the result with the prediction, and tell me honestly whether to stop, double down or change the channel. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**7. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-40: <what you did>`, tag it `step-40-done` in **History**, and click **Push origin**.

## Testing targets

- Three experiments, each with a hypothesis written before it ran
- CAC for the channel, with its calculation

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-40-a-repeatable-channel/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] `channel.md` explains the choice of one channel from your own evidence
- [ ] At least three experiments, each with a hypothesis, numbers and what you learned
- [ ] Outreach runs on a schedule, and you approve each batch; no contact details in Git
- [ ] `funnel.md` gives each stage's numbers and CAC by channel, with the calculation
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-40-done` and pushed

## References

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup)
- [34.3 How work arrives](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/workers-delegate-workflows-execute/how-work-arrives/)

---

← [Step 39: Plugins and the Directories](../step-39-plugins-and-the-directories/) · [Roadmap](../README.md#roadmap) · [Step 41: The Founder Operating System](../step-41-the-founder-operating-system/) →
