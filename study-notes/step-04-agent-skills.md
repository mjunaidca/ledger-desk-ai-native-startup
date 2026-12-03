# Step 4: Agent Skills

> This step is about getting "how we do it here" out of people's heads and pasted prompts, and onto paper that Claude loads at the right moment and follows the same way every time. At the end you hold two tested skills in `venture/skills/`: a founder skill you'll reuse all academy, and an expert skill whose every rule your expert approved.

**Milestone:** 1, the Founder's Toolkit · **Time:** about 4 hours, plus an hour with your expert · **Gate/defence:** none (Defence 1 is at step 6) · **Done when:** the README leaves the sentence to you (you write it at the top of `NOTES.md`). A good one: "Both skills in `venture/skills/` load for their three test inputs and not for the look-alike, and my expert has approved every rule in the expert skill."

## The 7 things to remember

1. A skill is a folder with a `SKILL.md` (a `name`, a one-line `description`, then plain-language steps) plus optional `scripts/`, `references/` and `assets/`; it is only text, so what Claude may actually do is still set by your tool's permissions.
2. The description decides everything: Claude sees only each skill's name and description until a task matches, so most skill failures are description failures.
3. A good description says what the skill does, when to use it, and when *not* to use it, in specific words people really say (third person, not "I can help…").
4. Progressive disclosure: the description is always loaded, the body only when the work matches, extra files only when a step points to them, and scripts are run, not read.
5. Steps that need judgment go in a skill; every number that must be exact goes in tested code the skill runs; every "never" that must always hold goes in a setting.
6. The expert owns the rules and the cases; you and Claude own the files and the tests; Claude marks what it inferred, never invents a rule, and never approves one.
7. Test a skill like code (three real anonymized inputs plus one look-alike that must not trigger it, each in a fresh session), fix the file rather than the chat, and read anyone else's skill before you install it.

## Why this step matters

- **Your most valuable asset is in one head.** Your expert's judgment is what the company really owns; a skill is the first place it goes on paper, where Claude, a new hire and Git can all read it.
- **Skills come back four times:** here, inside your product's worker, shipped to customers over MCP (step 38), and as the heart of your moat (step 44). Packaging expertise is what an AI-native services company sells.
- **They're half the distribution strategy.** This step and step 38 practise Chapter 16 of the book's Part III ([Chapters 12 to 20](https://agentfactory.panaversity.org/building-ai-workers/overview/) teach MCP and skills in depth).
- **Why this technology: Agent Skills.**
  - *What it is:* a folder with a `SKILL.md` (name, one-line description, instructions) and optional files; Claude loads the full text only when a task matches.
  - *Why a founder uses it:* it turns "how we do it here" into something Claude follows, a new hire can read and Git can version.
  - *What it solves:* inconsistent results from the same prompt, know-how that walks out the door with a person, and context wasted on instructions a task doesn't need.
  - *Alternatives:* a long `CLAUDE.md` (always loaded, so it crowds out the task), pasted prompts (forgotten, unversioned), or fine-tuning a model (expensive, slow, locked to one model).
- **One format, many tools.** Skills follow an open standard ([agentskills.io](https://agentskills.io/)), so the same folder works in Claude Code and Codex.

## Key concepts, simply

| Concept | In plain words | Analogy | Why it matters here |
| --- | --- | --- | --- |
| Skill | A folder of written steps (and maybe scripts) that tells Claude how to do one kind of job, opened only when that job comes up | A recipe card in a kitchen's recipe box | You write two: `interview-debrief` (or `competitor-teardown`) and `business-or-personal` |
| Description | The one line in the skill's header that tells Claude what the skill is for and when to use it | The tab on the recipe card that tells a cook which card to pull | If it's vague or too narrow, Claude grabs the wrong skill or none; you rewrite it in build-path step 5 |
| Progressive disclosure | Claude reads in layers: all descriptions always, one skill's steps when needed, its extra files only if a step points to them | A book's table of contents: scan the titles, open one chapter, flip to the appendix only if that chapter sends you there | Fifty skills cost only fifty short lines until one is needed, unlike a long `CLAUDE.md` |
| Expert skill | A professional's method written down: their rules in their words, worked examples, and where each rule comes from | Grandma's soup recipe, written down by a grandchild as she explains it, then read back to her so she corrects it and signs off | It's the first version of your moat, and only the expert can approve it |
| Skill, code or setting | Judgment steps go in words; exact numbers go in tested code; must-never-happen rules go in a tool setting that blocks them | A recipe card, a kitchen scale and a lock on the chemicals cabinet | Words are usually followed; numbers and "nevers" need something that works every time |
| Look-alike test | A request that sounds similar but must *not* load the skill | Checking that your key opens your door and does *not* open the neighbour's | Proves the description is specific, not just that it fires |
| `TESTS.md` | The saved list of inputs, what should happen, what did happen, and the look-alike | A lab notebook anyone can repeat the experiment from | Lets you rerun the tests after every description change |
| Trust decision | Installing someone else's skill or plugin lets its author steer your agent with your permissions | Handing a stranger your house key because their flyer says "We water plants!" | You read it (or have your agent read it) before installing |
| Open standard (Agent Skills) | A public format: required `name` and `description`, a few optional fields, so many AI tools can use one folder | A standard plug shape that sockets from many makers accept | Why you copy the same folder into `.claude/skills/` and `.agents/skills/` |

## What you build

- `venture/skills/interview-debrief/` (or `venture/skills/competitor-teardown/`): the **founder skill**, with `SKILL.md` and `TESTS.md`. `interview-debrief` turns anonymized interview notes into three lists (confirmed, challenged, surprised), each point with a short quote and the question that drew it out, plus a line on what to ask next time. It refuses any name, company name or contact detail, and stays under 80 lines.
- `venture/skills/business-or-personal/` (Ledger Desk; your own `[skill-name]` otherwise): the **expert skill**, with `SKILL.md` (rules in the expert's words, five worked examples, a source for each rule, inferences marked) and `TESTS.md`.
- Each `TESTS.md`: three real (anonymized) inputs, what the skill should do with each, what it did, and one look-alike request that should *not* trigger it; the `TESTS.md` of the skill Claude missed or misused also records that input and the description you rewrote.
- Copies of both skill folders in `.claude/skills/` (Claude Code) and `.agents/skills/` ([Codex](https://learn.chatgpt.com/docs/build-skills)) at the root of your fork, so every later session finds them.
- `venture/docs/decision-log.md`: any decision from the co-founder talk.
- `step-04-agent-skills/NOTES.md`: "Done when" first; what you did; that the expert approved the rules; Gilsdorf grades with evidence; what you'd do differently; three Reflection lines last.
- A commit `step-04: <what you did>`, the tag `step-04-done`, pushed.

## The build path

The three roles: as **co-founder**, Claude Code or Codex asks which judgment is worth turning into a skill; as **developer**, it writes and tests both skills; as **domain expert**, it explains your field's method step by step so you can capture it with your expert (a draft, not evidence).

1. **Start a new session.** Claude reads `AGENTS.md`, the step README, `venture/CLAUDE.md` and your step 3 `NOTES.md`, then tells you what the step asks, what it needs from you and which commands need your permission, changing nothing yet. You write your "Done when" sentence.
2. **Write the founder skill.** After reading the Agent Skills overview and best practices, Claude helps you write `venture/skills/interview-debrief/SKILL.md`: a description that says exactly when to use it and when not, the three-list instructions, a refusal of personal details, under 80 lines, with each choice in the description explained. Why: practise the anatomy on work you'll repeat.
3. **Capture your expert's method.** In an hour with your expert on one decision they make often, ask for the rules, real anonymized examples where each rule applied, and where each rule comes from (a standard, a law, their experience). You take the rough notes; Claude turns them into `SKILL.md` with the rules in the expert's words, five worked examples and a source per rule, marks what it inferred, and invents nothing. Then the draft goes back to the expert, who corrects it and approves every rule. **Key decision:** which single judgment is worth a skill.
4. **Test both skills.** Write `TESTS.md` (three inputs plus one look-alike), run each input in a fresh AI session, and record honestly whether the skill loaded and whether the result matched.
5. **Fix the description.** For the input that was missed or misused, rewrite the description and rerun until all four behave.
6. **Talk it through with your co-founder.** Claude interviews you (or your expert) about how the work is really done: what they check first, what makes them stop, what a beginner gets wrong. Then it names the rule that still sounds generic and the question that would make it specific. One question at a time, open disagreement, no file changes unless asked, decisions into `venture/docs/decision-log.md`.
7. **Improve, check and commit.** Run the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) in rounds; in GitHub Desktop read the whole diff (no secrets, personal details or customer data), commit `step-04: <what you did>`, tag `step-04-done` in **History**, **Push origin**.

## Ledger Desk example

- **The expert skill is `business-or-personal`:** how your accountant decides whether a transaction is a business expense or the owner's personal spending. That judgment happens on every receipt and bank line, and it lives in one person's head today.
- **The hour with the expert:** you ask for their rules in order, a real anonymized case for each, and where each rule comes from. The skill gets five worked examples and a source per rule; anything Claude filled in is marked "inferred" for the accountant to check.
- **Tests:** three real, anonymized inputs (for example a receipt line, a bank-statement line and an owner's chat message about a purchase) with the answer the accountant expects. A good look-alike sounds close but isn't this job, such as a tax-deduction-limit question, which this skill should leave alone.
- **Right piece for each part:** the judgment goes in the skill; any total (say, personal spending this month) comes from tested code the skill runs and copies; a "never" such as "never edit the books" also gets a permission setting.
- **Founder skill:** `interview-debrief` turns anonymized discovery notes into confirmed, challenged and surprised points; `competitor-teardown` is the alternative the README names, without saying what it produces (and step 12 expects `interview-debrief`).

## What the supporting links teach

### [16.1 From a prompt you repeat to a skill](https://agentfactory.panaversity.org/building-ai-workers/skills-and-plugins/from-a-prompt-to-a-skill/)

- The header between the two `---` lines is the **frontmatter** (`name`, `description`); the rest is steps in plain words. You describe the job, the agent writes the file, you read it.
- Three loading stages: every name and description always (about 100 tokens each), the steps when the work matches, other files when a step needs them. A script's code stays out of context because it is run, not read.
- A team's skills live in the project's skills folder and travel through git; each tool names its folder differently (`.claude/skills`, `.agents/skills`).
- The rules file holds what is always true here; a skill holds how to do one job. A procedure that has grown inside the rules file should move to a skill.
- Open standard: `name` (lowercase letters, digits, hyphens, matching the folder name) and `description` are required; `license`, `compatibility`, `metadata` and `allowed-tools` are optional and rarely needed.
- To see whether a skill loaded: Claude Code shows a `Skill` step, or ask "Which skill did you use?" Rule of thumb: the third time you paste the same instructions, make a skill.

### [16.2 Choosing the right piece](https://agentfactory.panaversity.org/building-ai-workers/skills-and-plugins/choosing-the-right-piece/)

- A skill holds the steps, order and report shape; it should *run* a script for any number and copy its output, never do arithmetic in words.
- A skill guides; a setting enforces. For a "never" that must hold, set the lock *and* write the line in the skill so the agent knows why.
- Other pieces: a **connector** (data and tools from another system), a **subagent** (side work that would crowd the session), a **hook** (code run before or after an action that can block it, such as an approval gate).
- Ask six questions in order and stop at the first yes: must it never happen (setting or hook)? data in another system (connector)? exact number (tested code)? crowding side work (subagent)? can the agent already do it (nothing new)? otherwise, a skill.

### [16.3 Writing a skill with the expert](https://agentfactory.panaversity.org/building-ai-workers/skills-and-plugins/writing-a-skill-with-the-expert/)

- Split of work: the expert gives rules in their own words and order, hand-checked cases with answers, what must never happen, and who acts on each result; the builder makes `SKILL.md`, the script, a test per case, the "Never" lines and the report shape.
- Expected test values come from the expert's sheet, never from whatever the code happens to print.
- Descriptions can be too vague ("Helps with invoices"), too narrow (names one script and one file), or right: what it does, when to use it, and a final "never use it to…" sentence.
- Three test questions: does it load when it should and only then; do its numbers match the script; is it better than no skill? Run each check more than once, because models vary.
- To prove its worth, run saved requests twice with and twice without the skill in new sessions; the expert's missing-input case is usually where the skill earns its place. Same score both ways and no request goes wrong without it? Don't release it, since its description costs context every turn.
- "Fix the skill, not the chat." Wrong timing means change the description; numbers that differ from the script mean the steps let the agent work answers out itself.
- A weak description can pass in a folder with one skill and still fail in a library of fifty.

### [16.9 Installing is a trust decision](https://agentfactory.panaversity.org/building-ai-workers/skills-and-plugins/installing-is-a-trust-decision/)

- A plugin runs as you: its skills steer your agent with your permissions, its connectors run on your computer with your files and network, and its hooks run code at fixed moments (a session-start hook runs before you type), mostly outside any sandbox.
- Read it like a pull request: have your agent read every file and report on the manifest (who, which version), hooks (when, what command), scripts (what they read, where they send), connectors and skills (do the steps match the description; do they send, upload or delete?).
- Red flags to explain first: a network address in a script, or a read outside the plugin's own folder such as `.env`.
- A reviewed catalog lowers risk but doesn't replace reading; a company's safe choice is a reviewed allow-list.
- You can't hide value in a skill: anyone who installs it can read it, so valuable logic and data stay on your server behind a connector that checks the caller.

### [Agent Skills best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)

- Concise is key: assume Claude is already smart and add only what it lacks, because a loaded skill competes for context.
- Field limits: `name` up to 64 characters, lowercase letters, numbers and hyphens, no XML tags, no reserved words (`anthropic`, `claude`); `description` non-empty, up to 1,024 characters, no XML tags.
- Write descriptions in the third person with what *and* when, using key trigger words; Claude may be choosing among 100+ skills.
- Keep the `SKILL.md` body under 500 lines, link extra files one level deep, and give reference files over 100 lines a table of contents.
- Match freedom to risk: loose guidance where judgment varies, exact scripts where a step is fragile. Concrete input/output examples teach style better than descriptions.
- Build evaluations first (at least three scenarios and a no-skill baseline), then iterate: one Claude helps write the skill, a fresh Claude tests it. Test with every model you plan to use. Avoid time-sensitive facts, mixed terminology and too many options.

Not read: [Agent Skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview), [agentskills.io](https://agentskills.io/), [Codex build-skills page](https://learn.chatgpt.com/docs/build-skills), [Chapters 12 to 20 overview](https://agentfactory.panaversity.org/building-ai-workers/overview/).

## Testing targets and what graders check

- **Testing targets:** each skill loads for its three inputs and not for the look-alike request; the expert has checked and approved every rule in the expert skill.
- **Step checklist:** `venture/skills/` has a founder skill and an expert skill, each with `SKILL.md` and `TESTS.md`; every rule in the expert skill has an example and a source, and `NOTES.md` says the expert approved them; `TESTS.md` records one input where a skill was missed or misused and the description you rewrote; no real name, company name or contact detail in any skill or test input.
- **Standard items:** fork synced; work in `venture/`, notes in `step-04-agent-skills/NOTES.md`; no secrets, personal details or customer data; `NOTES.md` starts with "Done when" and records what you did, Gilsdorf grades with evidence and what you'd change; three Reflection lines at the end, in your own words (what you learned, what was hard and how you got past it, what you'll learn next on your own); tagged `step-04-done` and pushed.
- **Not in this step:** no `Tenant isolation:` item (the product isn't built yet) and no defence. Fabricated evidence (a made-up expert session or approval) fails a step outright.

## Mistakes to avoid

- **A description that's vague, too narrow or has no "when not."** The skill fires for the wrong requests or misses the right ones; fix the description first.
- **Arithmetic or "nevers" only in words.** Totals belong in tested code the skill runs; a must-hold "never" needs a setting too.
- **Letting Claude invent or approve the rules.** Its domain knowledge is a draft: unmarked inferences or invented rules break the expert skill, and only a qualified professional signs what customers rely on.
- **Real details in skills or tests.** No names, company names, contact details or customer data; anonymize interview notes and test inputs.
- **Testing in the session where you wrote the skill.** The text is already in context, so you can't tell whether the description triggered it; use a fresh session per run, run more than once, record misses honestly.
- **Fixing in the chat.** A typed correction helps once; change the file so it helps every time.
- **Bloat.** Procedures crammed into `CLAUDE.md`, or a skill that explains what Claude already knows; keep the founder skill under 80 lines.
- **Installing unread skills or plugins**, and forgetting to copy your folders into `.claude/skills/` and `.agents/skills/` (and update those copies when you change one).

## How it connects

**Builds on:** step 3's spec-and-tests-first habit and the idea that numbers live in tested code; `venture/CLAUDE.md`, `venture/docs/decision-log.md` and your step 3 `NOTES.md`; the Panaversity AI Method's four-part brief (a skill is one Claude keeps and reuses). · **Sets up:** the founder skill for step 12, which debriefs every interview with `interview-debrief`; skills inside your product's worker; Skills over MCP for customers (step 38); and the expert's knowledge as skills in your moat (step 44).

## Check yourself

1. Your `business-or-personal` skill loads for "Is this receipt business or personal?" but also for "What's the meal deduction limit this year?" What do you change, and how do you know it worked?
<details><summary>Answer</summary>

Change the description, since Claude decides whether to load a skill from the name and description alone. Make it more specific about the job and add a "not for tax questions or deduction limits" line. Then rerun all four tests in fresh sessions, more than once, and record the miss and the new description in `TESTS.md`.

</details>

2. Why not just paste the expert's rules into `venture/CLAUDE.md`?
<details><summary>Answer</summary>

`CLAUDE.md` is loaded on every turn, so the rules would crowd out every task, most of which have nothing to do with business-or-personal sorting. A skill costs one short description until the work matches, then loads in full. `CLAUDE.md` is for what is always true; a one-job procedure belongs in a skill.

</details>

3. The skill should report how much personal spending went through the business card this month. Where does the adding up happen, and what goes wrong if you put it in the skill's words?
<details><summary>Answer</summary>

In tested code that the skill runs, with the skill told to copy the printed totals and never recompute them. In words, you're asking the model to do arithmetic, which can vary from run to run or add figures the script never printed. A number someone acts on must come out the same every time.

</details>

4. Claude's draft contains a sensible-sounding rule your expert never mentioned. What do you do?
<details><summary>Answer</summary>

Leave it marked as inferred, not as a rule, and take it to the expert to approve, rewrite or delete. The expert owns the rules; Claude's domain knowledge is a draft, not evidence. Shipping an invented rule as the expert's would fail the "every rule has an example and a source" check and mislead customers later.

</details>

5. Your skill scores the same with and without it on every saved request. Keep it or drop it?
<details><summary>Answer</summary>

Ask the expert which request goes wrong without the skill, typically one with a missing input where a wrong guess matters, and test that case. If none goes wrong, don't release it: it adds no quality but its description still costs context on every turn. A skill earns its place on the cases that fail without it.

</details>

6. Someone sends you a popular bookkeeping skill pack with great reviews. What do you check before installing it, and what would make you refuse?
<details><summary>Answer</summary>

It would run with your permissions, so have your agent read every file and report what runs, what it reads and where it sends anything: the manifest, hooks, scripts, connectors and skill steps. Refuse if a script sends data to an outside address, reads files outside its folder such as `.env`, or has steps the description doesn't mention. Good reviews or a catalog listing lower the risk but don't replace reading.

</details>
