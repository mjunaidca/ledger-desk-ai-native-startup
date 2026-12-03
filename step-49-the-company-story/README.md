# Step 49: The Company Story

Everything you have built is evidence. In this step you turn it into the story of your company, for the people who will decide its future: customers, partners, investors and future colleagues. You write a case study of your first client, with their written permission; an investor or partner memo built only from your own evidence, improved in Gilsdorf rounds and reviewed by a second AI; a data room; and a portfolio a stranger can check. And you choose where to go next.

> 🚀 **For your venture:** "A three-shop retailer used to close its books six weeks late; with Ledger Desk it closes by the fifth working day, signed by a qualified accountant, for less than its part-time bookkeeper cost." That sentence, with the client's permission and the numbers behind it, is worth more than any pitch deck.

**Time:** about 10 hours.

## Learn first

- [Sell the work, not the software](https://agentfactory.panaversity.org/from-skills-to-income/sell-the-work-not-the-software/) and [Starting an AI-native services firm](https://agentfactory.panaversity.org/from-skills-to-income/starting-an-ai-native-services-firm/). The story an AI-native services firm tells.
- [From Skills to Income](https://agentfactory.panaversity.org/from-skills-to-income/overview/). Where your skills, product and company lead next.
- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup), its closing section on how a founder's job changes as the company grows, and its resources.

## Why this step matters

A founder is always telling the company's story: to the next customer, a partner, an investor, a first hire. A story built only from evidence you can show is persuasive and safe. A story that runs ahead of the evidence wins a meeting and loses the relationship. Building it from your own files, with a second AI checking every claim, keeps you on the right side of that line.

## The trap to avoid

Claims your evidence doesn't support. Under pressure to impress, numbers round up, pilots become customers, and "a shop said it would pay" becomes revenue. Every claim in this step links to its evidence, and Claude and a second AI check each link.

## What you will learn

- Write a case study a client approves
- Write an investor or partner memo only from your own evidence
- Build a data room someone else can navigate
- Build a portfolio a stranger can check
- Choose your next step: programmes, incubators, partners or investors

## What you will build

In `venture/docs/story/`:

- `case-study.md`: your first client's problem, what you did, and the result in numbers, approved in writing by the client (a redacted approval in `venture/evidence/`). If they won't be named, anonymize it and say so.
- `memo.md`: a two-page memo for an investor or partner (whichever you need next): the problem, the evidence, the product, the numbers (contribution, price, CAC, LTV, payback, runway), the moat, the team, and what you are asking for. Every claim links to its evidence. Improved in Dr. Gilsdorf rounds and reviewed by a second AI.
- `data-room.md`: an index of the documents an investor or enterprise buyer would ask for (the gate documents, metrics, contribution statements, the security pack, redacted contracts), with where each lives and who may see it. Sensitive originals stay outside the public repo.
- `portfolio.md`: what a stranger can check about you and the company: your certifications, the product (the directory listing or a demo link), the case study, a reference (by role, with permission), and your public work.
- `next.md`: where you go next (founder programmes, incubators, the startup programmes of the model providers, partners or investors), with why each fits, from their official pages.

## Key concepts

- **Case study**: A client's story with real numbers, approved by the client.
- **Memo**: A short written argument for your company, built from evidence.
- **Data room**: The organized set of documents a serious buyer or investor reviews.
- **Portfolio**: What a stranger can verify about you without taking your word.

## Outline

1. Your first client's story
2. A memo from evidence only
3. A second AI checks every claim
4. The data room
5. A portfolio a stranger can check
6. Where you go next

## Prerequisites

- [Step 48](../step-48-the-financial-model/)
- Your first client's agreement to a case study (or to an anonymized one)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Every claim links to evidence; a claim with no evidence comes out.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it asks which claim you can't prove. As your **developer**, it assembles the data room from your evidence. As your **domain expert**, it checks that the case study reads true to a professional in the field. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 49, and write your "Done when" sentence at the top of `step-49-the-company-story/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-49-the-company-story/README.md, venture/CLAUDE.md, venture/product/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. The case study.**

```text
From venture/evidence/pilots/, my contribution statements and the client's contract of success, draft venture/docs/story/case-study.md: the client's problem, what we did, and the result in numbers, each number linked to its evidence. Use roles, not names, until the client approves. Flag any claim the evidence doesn't fully support.
```

Send it to the client for written approval, and save a redacted copy of their approval.

**3. The memo, from evidence only.**

```text
Draft venture/docs/story/memo.md, two pages, for [an investor / a partner]: problem, evidence, product, numbers (contribution, price, CAC, LTV, payback, runway), moat, team and the ask. Every claim must link to a file in venture/docs/ or venture/evidence/. Then grade it out of 10 in three areas (every claim evidenced, clear to a stranger, persuasive without overstating) and improve it for at most three rounds. Remove anything you can't link to evidence.
```

Give the memo and the evidence it links to a second AI, as the [method](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) describes, and ask it specifically to find claims the evidence doesn't support. Let Claude weigh its review.

**4. Data room, portfolio and next steps.**

```text
Draft venture/docs/story/data-room.md: an index of the documents an investor or enterprise buyer would ask for, where each lives, and who may see it, keeping sensitive originals outside the public repo. Then portfolio.md: what a stranger can verify about me and the company. Then next.md: founder programmes, incubators, model providers' startup programmes, partners or investors that fit my company, from their official pages (link each), with why each fits.
```

**5. Talk it through with your co-founder.** Hear your story as a sceptic. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Hear my pitch as a sceptical investor. After I paste it, ask me the three hardest questions you can, and for each answer tell me whether I backed it with evidence. Then list every claim in the memo that runs ahead of the evidence. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**6. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-49: <what you did>`, tag it `step-49-done` in **History**, and click **Push origin**.

## Testing targets

- Every claim in the memo and the case study links to evidence
- The client approved the case study in writing

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-49-the-company-story/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] `case-study.md`, approved by the client in writing (redacted approval in `venture/evidence/`), or anonymized and said so
- [ ] `memo.md` with every claim linked to evidence, improved in Gilsdorf rounds and reviewed by a second AI for unsupported claims
- [ ] `data-room.md` and `portfolio.md`, with sensitive originals kept outside the public repo
- [ ] `next.md` names where you go next and why
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-49-done` and pushed

## References

- [Sell the work, not the software](https://agentfactory.panaversity.org/from-skills-to-income/sell-the-work-not-the-software/)
- [From Skills to Income](https://agentfactory.panaversity.org/from-skills-to-income/overview/)
- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup)

---

← [Step 48: The Financial Model](../step-48-the-financial-model/) · [Roadmap](../README.md#roadmap) · [Step 50: Capstone, Demo Day](../step-50-capstone-demo-day/) →
