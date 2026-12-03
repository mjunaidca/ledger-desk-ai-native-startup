# Step 11: Plan Customer Discovery

Interviews are the Idea stage's most valuable evidence, and the easiest to waste. In this step you plan them: whom to talk to, where to find them, whom to reach first, and what to ask. You write your interview guide by hand first, then have Claude audit it for questions that lead, ask about the future, are too broad or invite a polite answer. You draft outreach and follow-ups, set up an anonymized tracker, and write the consent script and privacy rules you will follow for every conversation.

> 🚀 **For your venture:** "Would you use an AI bookkeeper?" gets a polite yes and tells you nothing. "Tell me about the last time you closed a month. What took longest?" gets a story, and the story is the evidence.

**Time:** about 5 hours.

## Learn first

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup), the Idea stage: planning and designing customer discovery, and outreach and scheduling.
- [Agree the checks](https://agentfactory.panaversity.org/managing-ai-workers/the-review-contract/agree-the-checks/). The same discipline you use on AI work, used on your own interview guide.
- [docs/privacy-and-evidence.md](../docs/privacy-and-evidence.md). This academy's rules for real people's data: what goes in Git, what never does.

## Why this step matters

Ten interviews with the wrong people, or the right people asked the wrong questions, give you confident evidence for a wrong idea. A careful plan doesn't take long, and it decides whether the next three weeks of conversations teach you anything.

## The trap to avoid

Questions about the future. People are poor at predicting what they will do and kind to whoever is asking. Ask about the past ("the last time", "walk me through", "what did you do then"), about what they already spend, and about what they have tried. Never pitch in a discovery interview.

## What you will learn

- Write a target profile and find where those people can be reached
- Write interview questions about the past, and probes for when people deflect
- Audit a guide for leading, future-facing, broad or socially desirable questions
- Write outreach that gets a reply, and a follow-up cadence
- Keep a tracker with no personal details, and ask for consent properly

## What you will build

In `venture/docs/discovery/`:

- `target-profile.md`: titles, company types and sizes, seniority, where to reach them, and who to reach first and why. One profile per persona if you have more than one (for example, owners and their outside bookkeepers).
- `interview-guide.md`: written by hand first, then audited by Claude, with the audit's findings and what you changed. Questions about the last time, the current alternative, what it costs, and what they have tried; probes for the moments people deflect; no pitch.
- `outreach.md`: message drafts for each channel, and a follow-up cadence.
- `consent.md`: what you say before an interview (who you are, why, how notes are kept, that they can stop at any time, and a request to record only if they agree).

And `venture/evidence/discovery-tracker.csv`: interview ID, role, segment, company size band, channel, status and date. Never a name, an email, a phone number or a company name. Your outreach list with real names stays **outside the repo**, in a place only you can open.

## Key concepts

- **Target profile**: The kind of person whose problem you are testing, described precisely enough to find them.
- **Leading question**: A question that suggests its answer.
- **Probe**: A follow-up that turns a vague answer into a story ("What happened then?").
- **Consent**: Agreement, asked before the conversation, to take notes or record.
- **Anonymized tracker**: A list of interviews with no detail that identifies a person or company.

## Outline

1. Whom to talk to, and where they are
2. A guide written by hand
3. Claude audits it
4. Outreach and follow-ups
5. Consent and privacy
6. An anonymized tracker

## Prerequisites

- [Step 10](../step-10-market-and-competitors/)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** From this step on, every prompt that touches real people reminds Claude of the privacy rule.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it audits your interview guide for leading questions. As your **developer**, it builds the tracker. As your **domain expert**, it plays an interviewee from your target profile so you can rehearse. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 11, and write your "Done when" sentence at the top of `step-11-plan-customer-discovery/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-11-plan-customer-discovery/README.md, venture/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Write the target profile.**

```text
From venture/docs/vertical-decision.md, problem.md and market.md, help me write venture/docs/discovery/target-profile.md: titles, company types and sizes, seniority, where these people gather (online and in person), and a priority order for whom to reach first with a reason for each. If there is more than one persona, give each its own section. Don't name any real person or company.
```

**3. Audit your guide.** Write `interview-guide.md` yourself first: about ten questions, from your three riskiest assumptions in `problem.md`.

```text
Audit my venture/docs/discovery/interview-guide.md. For each question, say whether it is leading, about the future, too broad, or likely to get a socially desirable answer, and suggest a rewrite about the last time it happened. Add two probes for the moments people deflect. Check that every one of my three riskiest assumptions is tested by at least one question and that nothing in it pitches my idea. Show the findings as a table I can accept or reject; don't rewrite the file until I say which.
```

**4. Outreach, consent and the tracker.**

```text
Draft venture/docs/discovery/outreach.md: a short message for each channel in my target profile, asking for 20 minutes to learn about how they handle [the problem] today, not to sell anything, and a follow-up cadence (when to follow up, at most twice). Draft consent.md from this step's README. Then create venture/evidence/discovery-tracker.csv with the columns in this README and no rows. Remind me that real names and contact details stay outside the repo, and never write any here.
```

**5. Talk it through with your co-founder.** Rehearse an interview before the real ones. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Rehearse an interview with me. You play a busy person from my target profile who is polite but not very interested. I'll ask my questions; answer as a real person would, vague answers included. Afterwards, tell me which of my questions asked for opinions or the future instead of the past, and how to rephrase each. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**6. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-11: <what you did>`, tag it `step-11-done` in **History**, and click **Push origin**.

## Testing targets

- Every riskiest assumption is tested by at least one question about the past
- The tracker has no column that could hold a name, email, phone or company name

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-11-plan-customer-discovery/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] `target-profile.md`, `interview-guide.md`, `outreach.md` and `consent.md` are in `venture/docs/discovery/`
- [ ] The guide was written by hand first, and the audit's findings and your changes are recorded
- [ ] `discovery-tracker.csv` is anonymized, and your outreach list with real names is kept outside the repo
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-11-done` and pushed

## References

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup)
- [docs/privacy-and-evidence.md](../docs/privacy-and-evidence.md)

---

← [Step 10: Market and Competitors](../step-10-market-and-competitors/) · [Roadmap](../README.md#roadmap) · [Step 12: Talk to Real People](../step-12-talk-to-real-people/) →
