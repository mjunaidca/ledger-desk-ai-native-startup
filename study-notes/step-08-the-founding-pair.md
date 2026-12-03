# Step 8: The Founding Pair

> This step writes down the two halves of the company before they cost you: who owns, decides and gives what, and the expert's judgment as rules a real professional approved. You end with `founders.md`, a KSoR of twenty expert-approved rules that `ksor build` admits, and a review contract the expert has signed.

**Milestone:** 2, Idea · **Time:** about 5 hours, plus two sessions with your partner or expert · **Gate/defence:** none (the next defence is Defence 2, the Idea gate, at step 15) · **Done when:** (the README has you write your own; a good one) `founders.md` is agreed, `ksor build` admits all twenty expert-approved rules and nothing still in draft, and the expert has signed `review-contract.md` version 1.

## The 7 things to remember

1. An AI-native company needs two kinds of knowledge: a professional who knows the work (the expert) and someone who can build AI Workers to do it (the builder), and each owns a different half.
2. The expert owns the problem, the judgment, the review contract and the customer relationships; the builder owns the stack, the specs and the tests; both own the evidence and the decisions.
3. When companies between friends fail, it is usually over what nobody wrote down, so `founders.md` records who owns what, who decides what (alone or together), how a disagreement is settled, and the hours each gives; equity and legal terms go to a lawyer, never to Claude.
4. The trap is letting Claude write the expert's rules: twenty plausible rules take a model a minute, but they are not your expert's rules, and your product's quality rests on the difference.
5. Each rule is one decision the expert makes, in the expert's words, with a real anonymized example and a source (a standard, a law, a professional body's guidance, or the expert's own experience, said so).
6. The rules live in `venture/ksor/`, built with ksor, where a draft is never admitted to a machine surface, so no rule reaches your AI Worker until the expert approves it, and Claude never records an approval.
7. The review contract (version 1) says what a reviewer checks in the worker's output, which checks are pass-or-fail and which are judgment, what the reviewer signs and what happens on rejection; in step 29 it becomes rules the platform enforces in code.

## Why this step matters

- **Unwritten agreements break founding teams.** Who decides, who does what, and what happens when one person gives less time: writing it down costs an afternoon; finding out in a fight costs the company.
- **The AI-native risk:** if the expert's judgment stays in their head, the worker can't follow it and nobody can check it. Rules on the page can be followed, tested, cited and corrected.
- **The trap to avoid: letting Claude write the expert's rules.** Claude Code or Codex may *play* the expert to teach you the field, rehearse with you and turn notes into drafts (a builder with no expert yet starts exactly this way), but a real professional corrects and signs every rule before the product relies on it.
- **Why keep the rules in a KSoR, not a loose file or a prompt:** a KSoR (Knowledge System of Record) is one official copy with one way to change it (approval by a named authority) and many ways to read it. A loose file has no approval gate, so a draft could reach the worker; a KSoR lets the worker cite the approved document and version, and say "I don't know" when the record has no answer.
- **Solo is fine, with a committed expert:** a professional who agrees to write the rules and sign the review contract replaces the missing partner for this step.

## Key concepts, simply

| Concept | In plain words | Analogy | Why it matters here |
| --- | --- | --- | --- |
| Founding pair | A domain expert and an AI builder who own different halves of the company | Grandma knows the soup and owns the recipe, in her words; her grandson builds the kitchen that cooks it to her recipe. Neither can open the restaurant alone | Sets who owns what in `founders.md` |
| Committed expert | For a solo founder: a professional who agrees to write the rules and sign the review contract, without being a partner | A chef who isn't a co-owner but writes your recipes and signs the tasting checklist every dish must pass | Lets a solo founder pass this step honestly |
| Expert rule | One decision the expert makes, written with a real example and where the rule comes from | A referee's call written down: the rule, a replay of a real play, and the rulebook page | The twenty rules are the worker's judgment |
| KSoR | The one approved record of what your company knows and requires; it wins over anything the AI remembers | The school's official term calendar on its website beats the dates in teachers' handouts | Only what's in it, approved, may guide the worker |
| Draft vs admitted | A draft is unapproved and never published to machines; "admitted" means `ksor build` published it because a person approved it | A reporter's draft never reaches readers until the editor signs it off | `ksor build`'s admitted count is your proof |
| Approval as an act | An approval names who approved and when, and covers one exact text | A signed permission slip stops counting if someone changes the trip date afterwards | Edit a rule after approval and the expert must approve again |
| Approval authority | `.ksor/governance.yaml` says which role may approve which folder | Only the head chef may add a recipe to the official recipe book | `ksor build` refuses an approval from anyone but `human:expert` |
| Review contract | The agreed checks a person applies to the worker's output before it reaches a customer, and what they sign | A building inspector's checklist: each item passes or fails, the inspector signs, and failed work goes back | The human check every customer-facing output passes |
| Role contract (preview) | The worker's job written as data and checked in code before every action | A job description that the door badge enforces: your badge opens only your rooms | Your review contract becomes rules it enforces in step 29 |

## What you build

- `step-08-the-founding-pair/NOTES.md`: your "Done when" sentence at the top; what you did; **how each rule was approved** (by the expert, or by you on their written say-so); your Gilsdorf grades with their evidence; what you would do differently; three Reflection lines at the end.
- `venture/docs/founders.md`, three sections:
  - **Who owns what** (expert: problem, judgment, review contract, customer relationships; builder: stack, specs, tests; both: evidence and decisions).
  - **How you decide**: who decides what alone, what needs both, how a disagreement is settled.
  - **Time and commitment**: hours each gives and what happens if that changes, plus a note that equity and any agreement need a lawyer.
- `venture/ksor/`, created with `npx @panaversity/ksor@latest init ksor` (npm, pnpm or bun):
  - `knowledge/rules/`: twenty Markdown documents, one rule each, in the expert's words, each with an anonymized example and a source, an owner (the expert's role), an audience and, once read, the expert's approval.
  - `instance.md`: what the record covers.
  - `.ksor/governance.yaml`: the expert's role (for example `human:expert`) as owner and the **only** approval authority for `knowledge/rules/`.
- `venture/docs/review-contract.md`, version 1, one page, signed by the expert (a signature line with a date and a role, no personal details).
- `venture/docs/decision-log.md`: decisions from the co-founder talk.
- A commit `step-08: <what you did>`, the tag `step-08-done`, pushed from GitHub Desktop.

## The build path

1. **Start a new session** in Claude Code (Code tab of Claude Desktop) or Codex, and write your "Done when" sentence at the top of `NOTES.md`. The prompt has your co-founder read `AGENTS.md`, the step README, `venture/CLAUDE.md` and the previous step's notes, then say what the step asks of you and of it, what it needs first, and which commands need your permission, with no file changes yet.
2. **Draft who owns what.** Claude asks you both one question at a time (what each does best, hours, solo decisions, how to settle a disagreement) and drafts `founders.md`. Where you disagree it writes both views and doesn't pick. It adds the lawyer line and drafts no legal terms.
3. **Capture the expert's rules.** In a session with the expert, go case by case: what do you do, why, can you show me an example, where does the rule come from? You take rough notes. Then Claude creates `venture/ksor/` if missing, reads its `AGENTS.md`, sets `governance.yaml` (expert's role as owner and sole approver of `knowledge/rules/`), and turns your notes into one draft per rule: expert's words, anonymized example, source, no approval. It marks rules only *implied* by the notes and examples that could identify a real person or company, adds no rules that aren't in the notes, runs `ksor build` to show the admitted count, and lists questions for the expert to reach twenty. You take the drafts back; the expert corrects, adds and approves each rule (approval recorded by the expert, or by you on their written say-so, noted in `NOTES.md`). Rebuild and watch the admitted count rise to twenty.
   - *No expert yet?* Have Claude play an experienced professional: walk one realistic case end to end, list ten rules each marked "draft: a qualified professional must confirm", and give five questions for a real expert. It writes nothing to `venture/ksor/`.
4. **Write the review contract.** From the approved rules, Claude drafts a one-page `review-contract.md` v1: what a reviewer checks in each piece of output, which checks are pass-or-fail and which are judgment, what the reviewer signs, what happens on rejection. The expert edits and signs it.
5. **Talk it through with your co-founder.** Topic: *how you will decide together*. Claude acts as a neutral third co-founder, asks each of you what you decide alone, together, and what happens when you disagree, points out where your answers differ, says plainly when it disagrees, changes no files unless asked, and records decisions in `venture/docs/decision-log.md`.
6. **Improve, check and commit.** Paste the end-of-step prompt from `docs/panaversity-ai-method.md` and improve in rounds; read the whole diff in GitHub Desktop (no secrets, personal details or customer data); commit, tag `step-08-done` in **History**, **Push origin**.

**The key decision:** how the two of you decide and settle disagreements, and, for the rules, which twenty decisions of the work matter enough to write down.

## Ledger Desk example

- A bookkeeping firm is only as good as the accountant who signs its months.
- **The expert** (an accountant, named by role only) owns the rules, for example *what counts as a business expense* and *when a month is closed*, and signs the review contract.
- **The builder** owns the stack, the specs and the tests.
- Rule-capture questions in practice: "This card line is a warehouse-club purchase on the shop card: what do you do, why, show me a past (anonymized) example, and does that come from a standard, a law, a professional body's guidance or your own experience?" Each answer becomes one draft in `venture/ksor/knowledge/rules/`.
- If you built a business-versus-personal skill in step 4, its rules are natural candidates; here they become expert-owned KSoR documents, and later (step 44) skills name the KSoR document and version they encode.
- The review contract then says what the accountant checks before a month goes to the customer, what they sign, and what happens to a rejected month.

## What the supporting links teach

### [16.3 Writing a skill with the expert](https://agentfactory.panaversity.org/building-ai-workers/skills-and-plugins/writing-a-skill-with-the-expert/)
- **Co-build split:** the expert gives the rules in their own words and order, cases they checked by hand with the answer, what must never happen, and who acts on each result; the builder (with the agent) makes `SKILL.md`, the script, the tests and the report shape.
- The expert's cases become the tests, written first, and the expected values come from the expert's sheet, never from what the code happens to print.
- The expert knows things the builder can't guess: in the lesson's story, only the expert knew who acts on each pile of invoices.
- Fix the file, not the chat: a correction in a chat helps once; a correction in the file reaches everyone, every time.
- Operating rule: the expert owns the rules and the cases; the builder owns the files and the tests.

### [4.1 Six layers, six verbs](https://agentfactory.panaversity.org/ai-worker-paradigm/the-architecture-in-one-picture/five-layers/)
- Every AI Worker has six layers: channels connect, runtime executes, memory remembers, KSoR knows, SSoR tracks, DSoR acts.
- Restaurant picture: the cook's memory helps, but the recipe book (the KSoR) wins.
- Channels and runtime are rented; KSoR, SSoR and DSoR are owned by the company; memory sits on the line between. Memory points; it never decides.
- The worker isn't one box: it is the Role Contract plus the records it names (knowledge sources, memory rules, operations, runtime, channels, evaluations).
- Above the layers sits the human principal, who owns the first 10 and final 10 percent of every task.

### [4.2 KSoR knows](https://agentfactory.panaversity.org/ai-worker-paradigm/the-architecture-in-one-picture/ksor-knows/)
- The design in one line: "one official copy, one way to change it, and many ways to read it."
- A draft is not policy until someone with authority approves it; every version is kept, and the version in force on the day of a decision governs that decision.
- A worker reading approved knowledge **cites** (the concept and version) and **abstains** when the record has no answer; each abstention is a request for the next entry, which the owner decides.
- The KSoR holds the rules, not the day's facts (whether an invoice is paid lives in the company's systems).

### [35.5 The role contract in code](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-worker-platform/the-role-contract-in-code/)
- Each worker version has a role contract written as data a manager can read and sign: role, tenant, responsibilities, tools, processes, limits, `approval_required` (an action, a condition and an approver role) and data class. Changing it creates a new version with a record of who changed it.
- One function, `authorize(action, context)`, returns `allow`, `deny` or `needs_approval` before every tool, before every Workflow starts and inside each acting step.
- The trusted context (tenant, worker, version) comes from the assignment record, never from tool arguments; the model supplies only the action. Refusals go back to the model in plain language, and every `deny` and `needs_approval` is recorded.
- Delegation adds no authority: no agent, process or learning loop may widen its own permissions.
- For this step: the review contract you write in words today becomes rules like `approval_required` that code enforces in step 29.

### [ksor: Hello world](https://github.com/panaversity/ksor/blob/main/docs/tutorials/01-hello-world.md)
- Run `init` yourself: it reads which package manager invoked it (npx, pnpm dlx, bunx) and scaffolds that kind of project, plus an `AGENTS.md`, three skills and `.mcp.json` for your agent. (Step 8's prompt has your agent run it instead, naming `npx`, so the choice of npm is still yours.)
- A new document starts as `status: draft`; `ksor build` then reports, for example, six documents and five admitted: the draft is absent from `llms.txt` and everything an AI agent reads.
- The five admitted there are starter documents about KSoR itself, approved by the ksor tool, not a person: the tutorial calls them scratch paper to delete (retiring the tool as an approver), so clear them out or they stay in your admitted count beside your twenty rules.
- Publishing takes two named acts: who produced the text (`generated`) and who approved it (`ksor.approval: { by, at }`), with `status: stable`. The count rises because a person decided, not because a build ran.
- Commit the record so the build's `source:` line traces to a reviewed commit (otherwise it says `source: unspecified`).
- Part 2 (serving answers to agents with Postgres, pgvector and an embedding key) shows answers carrying provenance (document, generation, approver); it is optional and not needed for step 8.

### [ksor: Governance in practice](https://github.com/panaversity/ksor/blob/main/docs/tutorials/03-governance-in-practice.md)
- Audiences are registered in `.ksor/governance.yaml` before any document may name one; an unregistered audience is refused, because a typo would silently hide a document.
- **Approval** (the decision to publish) is kept apart from **verification** (someone checked the text); the trust tier is derived from `verified` entries, never declared.
- A `stable` document without an approval is refused (`ksor-stable-unapproved`), and an approval covers one text: edit it afterwards and the build refuses (`ksor-generated-after-approval`) until someone approves again.
- Retiring a document needs a named withdrawer, and any successor it points to (`superseded_by`) must really exist; an urgent takedown (`ksor takedown --actor …`) writes to an append-only ledger, `.ksor/takedowns.yaml`, which may never shrink.
- Dates matter: `effective_from` and `stale_after` hold a document off machine surfaces until it is in force or after it is due for review.

Not read: [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup) (skipped for time; the README uses it for why deep domain knowledge is now a founder's edge).

## Testing targets and what graders check

**Testing targets**
- Twenty rules, each with an example and a source, approved by the expert.
- `ksor build` admits all twenty, admits nothing still in draft, and **refuses an approval from anyone but the expert's role** (worth showing once: try an approval by another actor, see the refusal, revert).
- A review contract the expert has signed: a signature line with a date and a role, no personal details.

**Submission checklist (the step's own items)**
- `founders.md` covers who owns what, how you decide, how you settle disagreements and the time each gives.
- `venture/ksor/` holds twenty rules, each with an anonymized example and a source, and `ksor build` admits all twenty.
- The expert, not Claude, wrote or approved every rule (Claude never records an approval), and `NOTES.md` says how.
- `review-contract.md` is signed by the expert (a solo learner's committed expert signs it).
- Standard items: fork synced; work in `venture/` with notes in `step-08-the-founding-pair/NOTES.md`; no secrets, real person's details or customer data; `NOTES.md` starts with "Done when" and records what you did, Gilsdorf grades with evidence and what you'd do differently; three Reflection lines at the end (what you learned, what was hard and how you got past it, what you will learn next on your own); tagged `step-08-done` and pushed. Never open a pull request to the academy repo.
- No `Tenant isolation:` item (the step changes no product code) and no defence item.

## Mistakes to avoid

- **Claude-written rules:** inventing rules that aren't in the expert's notes, or bulk-approving Claude's drafts the expert never really read. And Claude never writes an approval.
- **Personal details:** a real name in `governance.yaml`, a document's owner or the signature line. Use roles (`human:expert`), and anonymize every example (Claude should flag any that could identify a person or company).
- **Legal terms in `founders.md`:** equity and agreements need a lawyer; note that you'll need one, and draft nothing legal.
- **Picking a winner:** where you disagree, write both views; the neutral co-founder points out differences, and you decide.
- **Editing after approval:** polishing a rule after the expert approved it breaks the approval; do the cleanup first, then get approval, or get it re-approved.
- **Treating "Claude as expert" as evidence:** its domain knowledge is a draft; a qualified professional checks anything a customer relies on.
- **Verbal approvals:** if you record an approval for the expert, it must be on their *written* say-so, noted in `NOTES.md`.
- **Review checks too vague to enforce later:** 35.5's checklist asks whether any limit lives only in a prompt and is missing from the contract; write review-contract checks precisely enough to enforce later.

## How it connects

**Builds on:** step 7 (the vertical, which decides what kind of expert you need); step 4 (agent skills, your first practice at getting an expert's judgment onto the page); `venture/CLAUDE.md` and `venture/docs/decision-log.md` from earlier steps; the Panaversity AI Method.

**Sets up:** step 17 (the architecture names the KSoR as one of the three records you own); step 18 (the worker reads only documents `ksor build` admitted, and the governed door compiles controls from KSoR policies); step 19 (decisions in the case file record the KSoR versions relied on); step 29 (the review contract becomes rules the platform enforces in code); step 31 (search covers admitted documents only, cited by document and version); step 42 (procedures the worker observes reach the KSoR only as drafts the expert approves); step 44 (skills name the KSoR document and version they encode); and the Domain Switch Fork, where the expert's rules are redone with real people, never rewritten by AI.

## Check yourself

1. Your builder partner says: "Claude wrote twenty great rules in a minute; let's have the expert skim and approve them all tonight." What is wrong with this, even if the rules look right?
<details><summary>Answer</summary>

They would be Claude's plausible rules, not the expert's, and the product's quality rests on that difference. A skimmed bulk approval also hollows out the governance boundary: the approval is supposed to mean the expert decided each rule. Start from the expert's own cases and words, and let Claude only turn notes into drafts.

</details>

2. Why does `governance.yaml` name the expert by role (`human:expert`) as the *only* approval authority for `knowledge/rules/`, rather than naming the person or letting anyone approve?
<details><summary>Answer</summary>

A role keeps personal details out of the repo, which the privacy rules require. Making that role the sole approver means `ksor build` refuses an approval in any other role's name, yours or Claude's included, so no draft can slip through to the AI Worker. (The build checks the name on the approval, not who typed it, which is why Claude must never write one.) It turns "only the expert decides the rules" from a promise into something the build enforces.

</details>

3. The expert approved rule 12 on Monday. On Tuesday you ask Claude to tidy its wording. What happens, and what should you do?
<details><summary>Answer</summary>

An approval covers one exact text, so once the text changes the record refuses to publish it as approved until someone approves again. Take the edited rule back to the expert, have them re-approve it (or record their written say-so in `NOTES.md`), and rebuild. Better still, do all tidying before the expert approves.

</details>

4. Why keep the rules in a KSoR instead of pasting them into the worker's prompt or a shared notes file?
<details><summary>Answer</summary>

A prompt or loose file has no approval gate, so drafts and stale versions can reach the worker, and nothing tells you which version it used. In a KSoR only approved documents are admitted, every version is kept, and the worker can cite the document and version or say it has no answer. That is what lets a customer, an auditor or the expert check an answer in seconds.

</details>

5. Your review contract mixes "every amount matches the bank line" with "the category looks reasonable to the accountant". Why separate pass-or-fail checks from judgment checks?
<details><summary>Answer</summary>

Pass-or-fail checks are precise enough to become enforced rules later (step 29's role contract checks actions in code), while judgment checks need a qualified person who signs. Mixed together, you either automate something that needs judgment or make a person re-check what code could check. Separating them also makes a rejection clear: which check failed, and what happens next.

</details>

6. You and your partner disagree about whether the expert alone can change prices. What should step 8 produce, and what should Claude not do?
<details><summary>Answer</summary>

`founders.md` should say which decisions each of you makes alone, which need both, and how a disagreement like this gets settled; until you agree, it records both views. Claude, as a neutral third co-founder, asks each of you, points out where you differ and says plainly when it disagrees, but it does not pick for you. Any decision you reach goes into `venture/docs/decision-log.md`.

</details>
