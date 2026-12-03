# Step 8: The Founding Pair

An AI-native company needs two kinds of knowledge: someone who knows the work as a professional, and someone who can build AI Workers to do it. In this step you write down who owns what, how you decide and settle disagreements, and the time each of you gives. Then you capture the expert's judgment: twenty rules of the work as the expert applies them, each with an example and a source, kept in your venture's **approved knowledge record** (a KSoR, built with Panaversity's open-source [ksor](https://github.com/panaversity/ksor)) so that no rule reaches your AI Worker until the expert approves it, and a first review contract, the agreement on how a person checks the worker's output and what they sign.

> 🚀 **For your venture:** a bookkeeping firm is only as good as the accountant who signs its months. For Ledger Desk, the expert owns the rules (what counts as a business expense, when a month is closed) and signs the review contract; the builder owns the stack, the specs and the tests.

**Time:** about 5 hours, plus two sessions with your partner or expert.

## Learn first

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup), on founders without a technical background who bring deep knowledge of a field. Why domain expertise is now a founder's edge.
- [35.5 The role contract in code](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-worker-platform/the-role-contract-in-code/). A preview: the review contract you write today becomes the rules your platform enforces in step 29.
- [16.3 Writing a skill with the expert](https://agentfactory.panaversity.org/building-ai-workers/skills-and-plugins/writing-a-skill-with-the-expert/). How to get an expert's judgment onto the page, as you did in step 4.
- [4.1 Six layers, six verbs](https://agentfactory.panaversity.org/ai-worker-paradigm/the-architecture-in-one-picture/five-layers/) and [the KSoR knows](https://agentfactory.panaversity.org/ai-worker-paradigm/the-architecture-in-one-picture/ksor-knows/). Where approved knowledge sits in every AI Worker, and why it wins over what the worker remembers.

**Official docs:**

- [ksor: Hello world](https://github.com/panaversity/ksor/blob/main/docs/tutorials/01-hello-world.md). From an empty folder to a record whose drafts reach no AI surface until a person approves them, in about fifteen minutes (Part 1 needs only Node.js 24 or newer).
- [ksor: Governance in practice](https://github.com/panaversity/ksor/blob/main/docs/tutorials/03-governance-in-practice.md). Owners, audiences, approval and takedown, as you will use them for the expert's rules.

## Why this step matters

Most early companies that fail between friends fail over things nobody wrote down: who decides, who does what, what happens when one person gives less time. And an AI-native company has a second risk: if the expert's judgment stays in their head, the worker can't follow it and nobody can check it. Writing both down now costs an afternoon.

## The trap to avoid

Letting Claude write the expert's rules. A model can produce twenty plausible rules for any profession in a minute, and they will sound right. They are not your expert's rules, and your product's quality rests on the difference. Here the expert writes or approves every rule. Claude Code or Codex can play the domain expert to teach you the field, rehearse with you and turn notes into drafts, and if you are a builder with no expert yet, that is how you start; but a real professional corrects and signs every rule before your product relies on it.

## What you will learn

- Split ownership between the expert and the builder
- Agree how decisions are made and disputes settled
- Capture an expert's judgment as rules with examples and sources
- Keep those rules in an approved knowledge record (KSoR) with ksor, where only approved rules are published
- Write a review contract: what is checked, by whom, and what they sign
- Work as a solo founder with a committed expert instead of a partner

## What you will build

`venture/docs/founders.md`:

- **Who owns what.** The expert owns the problem, the judgment, the review contract and the customer relationships. The builder owns the stack, the specs and the tests. Both own the evidence and the decisions.
- **How you decide.** Who decides what alone, what needs both, and how a disagreement is settled.
- **Time and commitment.** The hours each gives, and what happens if that changes. (Equity and legal agreements are for a lawyer; note that you will need one.)

`venture/ksor/`, your venture's **approved knowledge record**, created with `npx @panaversity/ksor@latest init ksor` (use npm, pnpm or bun, whichever you have): twenty rules of the work in `knowledge/rules/`, one Markdown document each, in the expert's words, each with a real (anonymized) example and a source (a standard, a law, a professional body's guidance, or the expert's experience, said so). Each document names its owner (the expert, by role, never by personal details), its audience and, once the expert has read it, the expert's approval. Until then it stays a draft, and `ksor build` reports it as not admitted to any machine surface, so it can never reach your AI Worker. `venture/ksor/instance.md` says what the record covers, and `venture/ksor/.ksor/governance.yaml` names the expert, by role (for example `human:expert`), as the owner and the only approval authority for `knowledge/rules/`, so `ksor build` refuses an approval from anyone else.

`venture/docs/review-contract.md`, version 1: what a reviewer checks in the worker's output, which checks must pass, what they sign, and what happens when they reject it. The expert signs it (a solo founder's committed expert signs it).

## Key concepts

- **Founding pair**: A domain expert and an AI builder, who own different halves of the company.
- **Committed expert**: For a solo founder, a professional who agrees to write the rules and sign the review contract.
- **Expert rule**: One decision the expert makes, with an example and a source.
- **KSoR (Knowledge System of Record)**: The one governed, approved record of what your company knows and requires, which wins over anything the AI remembers. Built here with ksor.
- **Admitted**: A document `ksor build` publishes to the machine surfaces because a person approved it. A draft is never admitted.
- **Review contract**: The agreed checks a person applies to the worker's output before it goes to a customer.

## Outline

1. Two kinds of knowledge
2. Who owns what
3. Deciding and disagreeing
4. Twenty rules from the expert, in a KSoR
5. The first review contract
6. Solo, with a committed expert

## Prerequisites

- [Step 7](../step-07-choose-your-vertical/)
- Two sessions booked with your partner or expert

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Claude asks and drafts; the founders decide.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it acts as a neutral third founder when you and your partner disagree. As your **developer**, it has no code to write yet. As your **domain expert**, it stands in for the missing half of the pair: the expert's side if you are a builder, teaching and drafting rules for a real professional to correct and sign. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 8, and write your "Done when" sentence at the top of `step-08-the-founding-pair/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-08-the-founding-pair/README.md, venture/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Draft who owns what.**

```text
Help us draft venture/docs/founders.md with the three sections in this step's README. Ask us one question at a time: what each of us does best, the hours each gives, which decisions each makes alone, and how we settle a disagreement. Where we disagree, write both views and don't pick. Add a line that equity and any agreement between us need a lawyer, and don't draft legal terms.
```

**3. Capture the expert's rules.** In a session with the expert, go through the work one case at a time. For each decision they make, ask: what do you do, why, can you show me an example, and where does the rule come from? Take rough notes yourself.

```text
If venture/ksor/ doesn't exist yet, create it with npx @panaversity/ksor@latest init ksor and read its AGENTS.md. In .ksor/governance.yaml, make the expert's role (human:expert, no personal details) the owner and the only approval authority for knowledge/rules/. Here are rough notes from a session with our expert: [paste]. Draft one document per rule in venture/ksor/knowledge/rules/, in the expert's words, with an anonymized example and its source, owned by the expert's role and left as drafts (no approval). Mark any rule that is only implied by the notes, and any example that could identify a real person or company. Don't add rules that aren't in the notes, and never write an approval yourself. Run ksor build and show me how many documents were admitted. List the questions the expert should answer to reach twenty.
```

Take the drafts back to the expert. They correct, add and approve each rule; only then is its approval recorded (by the expert, or by you on their written say-so, noted in `NOTES.md`). Run `ksor build` again and watch the admitted count rise to twenty.

*No expert yet?* Ask Claude Code or Codex to play one first, so you learn the field and arrive at your first expert session with good questions:

```text
Play the domain expert for our venture: an experienced professional in our field. Walk me through one real-looking case of the work from start to finish, explaining each decision you make and why. Then list ten rules you would apply, each marked "draft: a qualified professional must confirm", and the five questions I should ask a real expert to check them. Don't write anything to venture/ksor/.
```

**4. Write the review contract.**

```text
From the expert's approved rules in venture/ksor/, draft venture/docs/review-contract.md, version 1: what a reviewer checks in each piece of the worker's output, which checks are pass-or-fail and which are judgment, what the reviewer signs, and what happens when they reject the work. Keep it to one page. The expert will edit and sign it.
```

**5. Talk it through with your co-founder.** Settle how you will decide together. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Act as a neutral third co-founder for my partner and me. Ask each of us what we expect to decide alone, what we must decide together, and what happens when we disagree. Point out where our answers differ, and help us write the agreement. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**6. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-08: <what you did>`, tag it `step-08-done` in **History**, and click **Push origin**.

## Testing targets

- Twenty rules, each with an example and a source, approved by the expert
- `ksor build` admits all twenty, admits nothing still in draft, and refuses an approval from anyone but the expert's role
- A review contract the expert has signed (a signature line with a date and role, no personal details)

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-08-the-founding-pair/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] `founders.md` says who owns what, how you decide, how you settle disagreements and the time each gives
- [ ] `venture/ksor/` holds twenty rules, each with an anonymized example and a source, and `ksor build` admits all twenty
- [ ] The expert, not Claude, wrote or approved every rule (Claude never records an approval), and `NOTES.md` says how
- [ ] `review-contract.md` is signed by the expert (a solo learner's committed expert signs it)
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-08-done` and pushed

## References

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup)
- [35.5 The role contract in code](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-worker-platform/the-role-contract-in-code/)
- [ksor](https://github.com/panaversity/ksor), Panaversity's open-source Knowledge System of Record

---

← [Step 7: Choose Your Vertical](../step-07-choose-your-vertical/) · [Roadmap](../README.md#roadmap) · [Step 9: A Problem You Can Test](../step-09-a-problem-you-can-test/) →
