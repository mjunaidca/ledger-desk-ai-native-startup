# Step 47: Build Go-to-Market

One working channel got you through the Launch stage. Scaling needs a go-to-market function: knowing your segments, saying the right thing to each audience, selling the same way every time, and a pipeline that keeps running when you are busy. In this step you build it, with Claude doing much of the recurring work on a schedule, measured against the channel from step 40.

> 🚀 **For your venture:** Ledger Desk now sells to three segments (independent retailers, small service businesses, and accounting firms that resell it), each with its own message, its own proof and its own path to a signed order form.

**Time:** about 10 hours.

## Learn first

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup), the Scale stage: building a real go-to-market function, and why founders find it hard.
- [Two ways customers use your product](https://agentfactory.panaversity.org/from-skills-to-income/two-ways-customers-use-your-product/). Direct customers, and customers who reach you through their AI app.
- [docs/privacy-and-evidence.md](../docs/privacy-and-evidence.md). Prospect lists, contact details and case results stay out of Git, and companies are named only with written permission. Follow the rules on unsolicited messages where you and your prospects live.

## Why this step matters

Founder-led selling works until the founder is the limit. A go-to-market function written down (who you sell to, what you say, how a deal moves, what you measure) is what lets a first salesperson, a partner, or a scheduled worker sell as well as you do. It is also what investors look at when they ask how you will grow.

## The trap to avoid

Expanding before you are ready. A channel that worked for one segment tempts you to open five more at once, with five messages and no proof for any of them. The playbook warns against this at Launch, and it gets more expensive at Scale. Add a segment only when you have its proof, its message and its numbers, and let each new channel beat the step 40 baseline before it gets more money or time. Automation makes the same mistake faster, so every message to a real person is still approved by a person.

## What you will learn

- Define market segments from your own customer data
- Write a message for each audience: buyers, users, partners and investors
- Set a brand voice that Claude and new people can follow
- Write a sales playbook from first contact to signed order form
- Run a content and outbound pipeline on a schedule, and report on it

## What you will build

In `venture/docs/gtm/`:

- `segments.md`: your segments from customer and pipeline data, each with its size, its buyer, its proof (anonymized case results) and its contribution.
- `messages.md`: for buyers, users, partners and investors in each segment, the problem in their words, the result you deliver, the proof and the next step.
- `brand-voice.md`: how the company sounds, with examples of right and wrong, written so Claude can follow it (make it a skill in `venture/skills/`).
- `sales-playbook.md`: each stage from first contact to signed order form, its exit criteria, the materials used, and the objections you hear with your answers.
- A content and outbound pipeline: content drafted by Claude in the brand voice and approved by you, outbound from step 40 extended to each segment, run on a schedule, with every message to a real person approved before it is sent.
- `pipeline-report.md`: a weekly report of the pipeline by segment and stage, and CAC by channel against step 40.

## Key concepts

- **Go-to-market**: How a company finds, wins and keeps customers, written down and repeatable.
- **Segment**: A group of customers with the same problem, buyer and proof.
- **Message**: What you say to one audience in one segment.
- **Brand voice**: How the company sounds, in a form others can follow.
- **Pipeline**: Deals in progress, by stage.

## Outline

1. Segments from your own data
2. A message for each audience
3. A brand voice others can follow
4. The sales playbook
5. A pipeline that runs on schedule
6. Measured against your channel

## Prerequisites

- [Step 46](../step-46-enterprise-ready/)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Content and messages go out only after you approve them.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it challenges each message as a sceptical buyer. As your **developer**, it builds the pipeline on a schedule. As your **domain expert**, it writes messages in the words your buyers use, for your expert to check. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 47, and write your "Done when" sentence at the top of `step-47-build-go-to-market/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-47-build-go-to-market/README.md, venture/CLAUDE.md, venture/product/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Segments and messages.**

```text
From my customer and pipeline data (aggregated, no names) and venture/docs/unit-economics.md, help me define two or three segments in venture/docs/gtm/segments.md, each with size, buyer, proof and contribution. Then draft messages.md: for buyers, users, partners and investors in each segment, the problem in their words (quote anonymized interview lines), the result, the proof and the next step. Flag any claim we can't prove.
```

**3. Voice and playbook.**

```text
From my best existing writing (the security page, the case results, my emails, anonymized), draft brand-voice.md with rules and right and wrong examples, and turn it into a skill in venture/skills/brand-voice/. Then draft sales-playbook.md from my pilots and step 40 funnel: each stage, its exit criteria, materials and the objections we hear with our answers.
```

**4. The pipeline on a schedule.**

```text
Extend the step 40 outreach to each segment, and add a content pipeline: each week, Claude drafts content in the brand voice from our real results, and I approve before anything is published or sent. Then build a weekly pipeline report by segment and stage, with CAC by channel compared with step 40. Run it once and show me.
```

**5. Talk it through with your co-founder.** Hand the playbook to a first salesperson. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Play our first salesperson on their first day, with only our go-to-market documents. Ask me the questions you would need answered to sell well, and tell me which of them the documents should have answered. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**6. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-47: <what you did>`, tag it `step-47-done` in **History**, and click **Push origin**.

## Testing targets

- Every claim in the messages has proof, or is flagged
- The pipeline report runs on schedule

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-47-build-go-to-market/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] Segments, messages for each audience, a brand voice skill and a sales playbook in `venture/docs/gtm/`
- [ ] A content and outbound pipeline on a schedule, with every message to a real person approved by you
- [ ] A weekly pipeline report by segment and stage, with CAC by channel against step 40
- [ ] No prospect's or customer's personal details in Git, no company named without written permission, and outreach follows the unsolicited-message rules where you and your prospects live ([privacy and evidence](../docs/privacy-and-evidence.md))
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-47-done` and pushed

## References

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup)
- [Two ways customers use your product](https://agentfactory.panaversity.org/from-skills-to-income/two-ways-customers-use-your-product/)

---

← [Step 46: Enterprise Ready](../step-46-enterprise-ready/) · [Roadmap](../README.md#roadmap) · [Step 48: The Financial Model](../step-48-the-financial-model/) →
