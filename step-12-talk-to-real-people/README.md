# Step 12: Talk to Real People

This is the step that separates founders from people with ideas. You hold at least ten real interviews with people from your target profile, keep anonymized notes, and debrief each one the same day: what confirmed your hypothesis, what challenged it, what surprised you. After every five, you write a synthesis with two lists, the evidence for and the evidence against, and ask Claude whether any imbalance reflects the data or your hopes.

> 🚀 **For your venture:** ten shop owners and bookkeepers, each telling you about the last month they closed. Some will tell you the problem is real and painful. Some will tell you they solved it years ago. Both are worth hearing.

**Time:** about 15 hours of work, spread over two to six weeks of waiting for people's calendars.

## Learn first

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup), the Idea stage: post-interview analysis, and keeping both lists honest.
- [docs/privacy-and-evidence.md](../docs/privacy-and-evidence.md). What you may keep, where, and for how long.

## Why this step matters

Everything you decide at the Idea gate (step 15) rests on these conversations. Real interviews are the evidence a grader, a partner and an investor will trust, and the evidence that will most often surprise you. A founder who has heard ten people describe the problem in their own words writes a better product, a better price and a better pitch than one who hasn't.

## The trap to avoid

Hearing what you hope. It is easy to remember the owner who said "I'd pay for that tomorrow" and forget the three who shrugged. Write the evidence against with the same care as the evidence for, and let Claude check the balance. And never invent an interview: a fabricated interview fails the step outright, and the academy grades the honesty of your evidence, not whether your idea worked.

## What you will learn

- Hold an interview that gets stories, not opinions
- Take notes that are useful and anonymized
- Debrief the same day, with your step 4 skill
- Synthesize evidence for and against, every five interviews
- Notice when you are hearing what you hope

## What you will build

- At least **ten real interviews** with people from your target profile (five is the floor for a pass, with the reason you couldn't reach ten in `NOTES.md`).
- `venture/evidence/interviews/INT-01.md` to `INT-10.md`: anonymized notes (role, segment, company size band, date; never a name or company name), short quotes, and the debrief from your `interview-debrief` skill.
- `venture/evidence/interviews/synthesis-1.md` and `synthesis-2.md`, after every five: evidence for, evidence against, patterns by segment, and Claude's check on the balance.
- The tracker, updated after each conversation.

Recordings and raw notes with any identifying detail stay **outside the repo**. A grader may ask to see one interview's consent and raw notes privately, on a call.

## Key concepts

- **Debrief**: A short write-up the same day: confirmed, challenged, surprised.
- **Synthesis**: The pattern across interviews, with evidence for and against side by side.
- **Disconfirming evidence**: What your interviewees said that cuts against your hypothesis.
- **Segment**: A group within your target profile that may answer differently.

## Outline

1. Before each interview
2. In the conversation
3. Notes that are useful and anonymous
4. The same-day debrief
5. Every five: evidence for and against
6. Hope or data?

## Prerequisites

- [Step 11](../step-11-plan-customer-discovery/)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Claude helps you prepare and analyse. The interviews are yours alone.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it asks what surprised you after each interview. As your **developer**, it keeps the tracker and the synthesis tidy. As your **domain expert**, it helps you understand the terms and workflows people mention, which you then check with them. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 12, and write your "Done when" sentence at the top of `step-12-talk-to-real-people/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-12-talk-to-real-people/README.md, venture/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Prepare.** Send your outreach and book the conversations. Before each one, read your guide and consent script. While you wait for replies, you may start step 13 or 14, but you may not pass step 15 until your interviews are in.

**3. Debrief each interview the same day.** Write your raw notes outside the repo. Then:

```text
Here are my notes from today's interview, already anonymized (role, segment, size band, date, no names or company names): [paste]. Check them again for anything that could identify the person or their company and flag it. Then use the interview-debrief skill to write venture/evidence/interviews/INT-NN.md, and update the row in venture/evidence/discovery-tracker.csv. Quote only short phrases, exactly as I wrote them. Don't add anything I didn't write.
```

**4. Synthesize every five.**

```text
Read INT-01 to INT-05 in venture/evidence/interviews/ and venture/docs/problem.md. Write synthesis-1.md with two lists, evidence for and evidence against each of my three riskiest assumptions, each point linked to the interviews it comes from, and any pattern by segment. Then check the balance: if one list is much longer, say whether that reflects what people said or what I chose to write down, citing the notes. Tell me what to ask differently in the next five.
```

**5. After ten, update the problem.**

```text
Read both syntheses. Tell me, with links to the evidence, which parts of venture/docs/problem.md the interviews support, which they contradict, and what I didn't expect. Suggest a version of the problem statement that fits the evidence, and add it to problem.md as a new version only if I agree.
```

**6. Talk it through with your co-founder.** Debrief with someone who wasn't in the room. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Debrief this batch of interviews with me as a co-founder who wasn't there, from the anonymized notes only. Ask me what surprised me, what I'm tempted to ignore, and what I would need to hear to change my mind. Point out anywhere I'm quoting my hopes rather than what was said. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**7. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-12: <what you did>`, tag it `step-12-done` in **History**, and click **Push origin**.

## Testing targets

- At least ten anonymized interviews (five is the floor, with a reason), each with a same-day debrief
- Two syntheses, each with evidence for and against linked to the interviews

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-12-talk-to-real-people/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] At least ten interview files, each anonymized, with a debrief; or at least five, with the reason in `NOTES.md`
- [ ] Two syntheses, each with evidence for and against, and Claude's check on the balance
- [ ] The tracker matches the interview files, and holds no personal details
- [ ] Every interview is real: you can show a grader one interview's consent and raw notes privately if asked (invented interviews fail the step)
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-12-done` and pushed

## References

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup)
- [docs/privacy-and-evidence.md](../docs/privacy-and-evidence.md)

---

← [Step 11: Plan Customer Discovery](../step-11-plan-customer-discovery/) · [Roadmap](../README.md#roadmap) · [Step 13: Price It Before You Build](../step-13-price-it-before-you-build/) →
