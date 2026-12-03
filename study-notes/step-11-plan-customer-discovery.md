# Step 11: Plan Customer Discovery

> Interviews are the Idea stage's most valuable evidence and the easiest to waste, so this step plans them before you talk to anyone: whom to talk to, where to find them, whom to reach first and what to ask. You finish with a target profile, an interview guide you wrote by hand and had audited, outreach drafts, a consent script and an empty, anonymized tracker, all ready for the real conversations in step 12.

**Milestone:** 2, Idea · **Time:** about 5 hours · **Gate/defence:** none (the next one is Defence 2, the Idea gate, at step 15) · **Done when:** (the README asks you to write your own; a possible one) `target-profile.md`, `interview-guide.md` (hand-written, then audited, with findings and changes recorded), `outreach.md` and `consent.md` are in `venture/docs/discovery/`, an empty anonymized `venture/evidence/discovery-tracker.csv` exists, and the work is tagged `step-11-done`.

## The 7 things to remember

1. Ten interviews with the wrong people, or the right people asked the wrong questions, give you confident evidence for a wrong idea, so the plan decides whether the next three weeks of conversations teach you anything.
2. Ask about the past ("the last time", "walk me through", "what did you do then"), about what they already spend and about what they have tried, never about what they would do in the future.
3. Never pitch in a discovery interview, and never in the outreach either: you ask for 20 minutes to learn how they handle the problem today, not to sell anything.
4. Write the interview guide by hand first, then have Claude audit it, and record the audit's findings and what you changed: you accept or reject each finding, Claude doesn't decide.
5. Each of your three riskiest assumptions from `problem.md` must be tested by at least one question about the past.
6. No real person's details ever go in Git: the tracker holds only interview ID, role, segment, company size band, channel, status and date, and your outreach list with real names lives in a private place outside the repo.
7. Consent comes before every conversation, and evidence is never invented: a fabricated interview fails the step outright, while five real interviews with an honest reason pass.

## Why this step matters

- **Evidence quality is set here.** Interviews are the Idea stage's best evidence, but only if you ask the right people the right questions. A careful plan doesn't take long, and a bad one wastes three weeks of conversations.
- **The trap to avoid: questions about the future.** People are poor at predicting what they will do and kind to whoever is asking, so "Would you use…?" gets a polite yes that means nothing. Past behaviour, current spend and things already tried are what count.
- **No pitching.** Once you describe your idea, the person starts reacting to you instead of telling you about their life, and the conversation stops being evidence.
- **Real people start now.** From step 11 on you work with real people, and your fork is public. Their trust is the most valuable thing your company has, so the privacy rules (`docs/privacy-and-evidence.md`) start applying in this step, and breaking them fails the step.
- **The same discipline you use on AI work.** The README links "Agree the checks" because auditing your own guide works like a review contract: decide what a good question looks like, then check every question against it.
- This step covers the part of *The Founder's Playbook*'s Idea stage about planning and designing customer discovery, and outreach and scheduling (`docs/playbook-map.md` maps it here).

## Key concepts, simply

| Concept | In plain words | Analogy | Why it matters here |
| --- | --- | --- | --- |
| Target profile | A description of the kind of person whose problem you are testing, precise enough to find them: titles, company type and size, seniority, where they gather | A bird-watcher's field guide entry: markings precise enough to tell the species apart, and where it lives; it describes a kind, never one particular bird | Vague profiles bring you the wrong people, and the wrong people give confident wrong evidence |
| Riskiest assumption | A belief your idea depends on that, if false, sinks it | Testing the weakest plank of a bridge before you cross | Your ~10 questions come from your three riskiest assumptions, and each one needs a question about the past |
| Leading question | A question that hints at the answer you want | A TV lawyer asking "You were at the house at nine, weren't you?" | It produces agreement, not information; the audit flags it |
| Future-facing question | A question about what someone would do someday | Asking in January whether you'll go to the gym all year | People predict badly and answer kindly; rewrite it as "the last time it happened" |
| Socially desirable answer | The answer that makes the person look good or keeps you happy | A friend asked "Do you like my cooking?" | It sounds like evidence but is politeness; the audit looks for questions that invite it |
| Too-broad question | A question so wide that people give a vague summary | "How was school?" gets "Fine." | Broad questions get opinions instead of stories |
| Probe | A follow-up that turns a vague answer into a story ("What happened then?") | A doctor asking "Show me exactly where it hurts" | People deflect; your guide needs probes ready for those moments |
| Consent | Agreement, asked before the conversation, to take notes or record | Asking before you take someone's photo | You must say who you are, why, how notes are kept, that they can stop, and record only if they agree |
| Anonymized tracker | A list of interviews with no detail that identifies a person or company | A clinic board showing "Patient 14, room 3", never the name | It shows the pattern of your evidence in a public fork without exposing anyone |
| Follow-up cadence | When you follow up on outreach with no reply, and when you stop | Ringing a doorbell once, then at most twice more, then leaving | Persistent but respectful: the prompt says to follow up "at most twice" |

## What you build

In `venture/docs/discovery/`:

- `target-profile.md`: titles, company types and sizes, seniority, where to reach them (online and in person), and who to reach first and why. One section per persona if you have more than one (for example, owners and their outside bookkeepers). No real person or company named.
- `interview-guide.md`: written by hand first (about ten questions from your three riskiest assumptions), then audited by Claude, with the audit's findings and what you changed. Questions about the last time, the current alternative, what it costs and what they have tried; probes for deflection; no pitch.
- `outreach.md`: a message draft for each channel in your target profile, and a follow-up cadence.
- `consent.md`: what you say before an interview: who you are, why, how notes are kept, that they can stop at any time, and a request to record only if they agree.

Also:

- `venture/evidence/discovery-tracker.csv`: columns interview ID, role, segment, company size band, channel, status and date, and **no rows yet**. Never a name, an email, a phone number or a company name. (The privacy rules also say to record in your tracker that consent was given, never the person's details.)
- **Outside the repo:** your outreach list with real names and contacts, in a private place only you (and your partner) can open, such as an encrypted folder or a private drive with two-factor sign-in. Never inside the repo folder.
- `venture/docs/decision-log.md`: any decisions from the rehearsal.
- `step-11-plan-customer-discovery/NOTES.md`: your "Done when" sentence at the top, what you did, your Gilsdorf grades with their evidence, what you would do differently, and the three Reflection lines at the end.
- A commit `step-11: <what you did>`, the tag `step-11-done`, pushed.

## The build path

The three roles (🦄): as **co-founder**, Claude Code or Codex audits your guide for leading questions; as **developer**, it builds the tracker; as **domain expert**, it plays an interviewee from your target profile so you can rehearse. Its domain knowledge is a draft, not evidence. From this step on, every prompt that touches real people reminds it of the privacy rule.

1. **Start a new session.** Open the folder in Claude Code (Code tab of Claude Desktop) or Codex, start a session for step 11, and write your "Done when" sentence in `NOTES.md`. The prompt has your co-founder read `AGENTS.md`, this README, `venture/CLAUDE.md` and your step 10 `NOTES.md`, then say what the step asks of each of you and which commands need your permission, with no file changes yet.
2. **Write the target profile.** From `venture/docs/vertical-decision.md`, `problem.md` and `market.md`, draft `target-profile.md`: titles, company types and sizes, seniority, where they gather, and a priority order with a reason for each, one section per persona. **Key decision:** whom you reach first, and why.
3. **Write the guide yourself, then audit it.** You write about ten questions from your three riskiest assumptions first. Then Claude checks each question for being leading, future-facing, too broad or likely to get a socially desirable answer, suggests a "last time it happened" rewrite, adds two probes for deflection, checks every riskiest assumption is covered and that nothing pitches. It shows a table you accept or reject, and doesn't touch the file until you say which. **Key decision:** which findings you accept, recorded with your changes.
4. **Outreach, consent and the tracker.** Claude drafts a short message per channel (20 minutes, to learn how they handle the problem today, not to sell), a follow-up cadence of at most two follow-ups, `consent.md` from the README, and the empty CSV with the README's columns. It reminds you that names and contacts stay outside the repo.
5. **Talk it through with your co-founder: rehearse an interview.** Claude plays a busy, polite but not very interested person from your target profile and gives realistic, sometimes vague answers. Afterwards it names which of your questions asked for opinions or the future instead of the past, and how to rephrase them. One question at a time, disagreement stated plainly, no file changes unless asked, decisions in `venture/docs/decision-log.md`.
6. **Improve, check and commit.** Paste the end-of-step prompt: it runs the tests, walks the checklist, grades correctness, safety, tenant isolation and privacy, and clarity out of 10 with evidence, and improves in at most three rounds toward 9.5, never committing or pushing. Then in GitHub Desktop read the whole diff (no secrets, no personal details, no customer data), commit `step-11: <what you did>`, tag `step-11-done` in **History**, and **Push origin**. (Not a milestone step, so no second-AI review is required.)

## Ledger Desk example

- **The 🚀 contrast:** "Would you use an AI bookkeeper?" gets a polite yes and tells you nothing. "Tell me about the last time you closed a month. What took longest?" gets a story, and the story is the evidence.
- **Personas:** Ledger Desk might have two: small-business owners and their outside bookkeepers, each with its own section, channels and reason for priority.
- **Talking about people safely:** in files, people are roles and companies are segments with size bands ("an independent retailer, three shops"), never names.
- **Illustrative rewrites (my examples, in the README's spirit):**

| Weak question | Problem | Rewrite about the past |
| --- | --- | --- |
| "Would you pay for an AI that does your books?" | Future, pitch | "What did you spend on bookkeeping last month, in money and hours?" |
| "Isn't month-end a nightmare?" | Leading | "Walk me through the last month-end. What did you do first?" |
| "How do you feel about your finances?" | Too broad | "When did you last look at your numbers? What were you trying to find out?" |
| "Do you keep your receipts organized?" | Socially desirable | "Where did the receipts from last week end up?" |

- **Probes for deflection:** "What happened then?", "Can you show me roughly how you did it?", "What have you tried to fix that?"
- **Tracker header (columns from the README):** interview ID, role, segment, company size band, channel, status, date; for example a row would say an owner, an independent retailer, a size band, a channel and "booked", never who.

## What the supporting links teach

### [Agree the checks](https://agentfactory.panaversity.org/managing-ai-workers/the-review-contract/agree-the-checks/)

- A **Review Contract** is the acceptance criteria you set before work starts, as four questions: what must be checked, what evidence comes back, what counts as success, and what stops the worker.
- Write it first, as its own document. The brief's "Done when" says the work is finished; the contract says whether you accept it.
- Why first: **anchoring**. Once you have seen a result, you judge it only against itself; "a well-organized memo sets its own standard." Applied here: write your guide and know your criteria before Claude's polished rewrite becomes the standard.
- If you can't say what success looks like, the worker can't either: a bad brief shows up early. Applied here, your success test is the step's testing targets.
- Work can match every source and still break a field's standard, so write the standards under "what must be checked".
- Match review depth to consequences: work that goes outside the company gets the full contract and a named human signs. Applied here, outreach goes to real people, so you read every message yourself; when unclear, choose the deeper review.

### [docs/privacy-and-evidence.md](../docs/privacy-and-evidence.md)

- **Four rules:** no real person's personal details in Git (refer to people by role, your expert included); no customer data in Git; no company name without written permission (use segment and size band); never invent evidence.
- **What goes where:** outreach templates and the anonymized tracker go in Git; the outreach list with names and contact details goes outside. Interview notes in Git are anonymized (ID, role, segment, size band, date, short quotes); raw notes, recordings and names stay outside.
- **The private place:** an encrypted folder or a private drive with two-factor sign-in, shared only with your partner, never inside the repo folder, where your AI or a mistaken commit could pick it up.
- **Consent:** before every interview say who you are, why you're asking, how notes are kept, that they can stop at any time, and ask before recording. Follow the data-protection law where you and they live, including rules on unsolicited messages and recording calls.
- **Proof without exposure:** a grader may ask on a private call to see one interview's consent and raw notes, so keep them. Commit dates show when evidence arrived.
- **With your AI:** paste only anonymized notes; if raw notes slip in, have it anonymize them before anything is written and check yourself. If something slips into Git, remove it and commit, ask in an issue (without repeating the detail) how to clear history, tell the person affected, and write it up in `NOTES.md`.

Not read: *The Founder's Playbook* (https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup), Idea stage. The hub page and first chapter I fetched contain no discovery or outreach advice, and I didn't reach the Idea-stage chapter in the time budget.

## Testing targets and what graders check

- **Testing targets:** every riskiest assumption is tested by at least one question about the past; the tracker has no column that could hold a name, email, phone or company name.
- **Step checklist:** `target-profile.md`, `interview-guide.md`, `outreach.md` and `consent.md` are in `venture/docs/discovery/`; the guide was written by hand first, and the audit's findings and your changes are recorded; `discovery-tracker.csv` is anonymized and the outreach list with real names is kept outside the repo.
- **Standard items:** fork synced; work in `venture/` and notes in `step-11-plan-customer-discovery/NOTES.md`; no secrets, personal details or customer data committed; `NOTES.md` starts with "Done when" and records what you did, Gilsdorf grades with evidence and what you'd do differently; the Reflection lines (what you learned, what was hard and how you got past it, what you'll learn next on your own); tagged `step-11-done` and pushed. Submit through your fork, never a pull request to the academy repo.
- **Tenant isolation:** no item; this step doesn't change the product. **Defence:** none.
- **Automatic fails:** breaking the privacy rules fails the step; fabricated evidence fails outright.

## Mistakes to avoid

- **Future and opinion questions** ("Would you use…?", "How much would you pay?"). Ask about the last time, what they spend and what they've tried.
- **Pitching**, in the interview or in the outreach message. Ask to learn, not to sell.
- **Letting Claude write the guide first, or rewrite it before you decide.** You lose your own thinking and anchor on its version; the checklist needs the hand-written draft, the findings and your changes.
- **A free-text tracker column** (such as "notes" or "contact") that could hold a name, email, phone or company name: it fails the testing target.
- **Keeping the real outreach list in the repo folder**, even "temporarily", or naming a real company or person in `target-profile.md`.
- **Treating the rehearsal as evidence.** Claude's answers as an interviewee are practice, and its domain knowledge is a draft. Logging them as interviews would be fabricated evidence.
- **Questions that don't cover the riskiest assumptions**, or questions too broad to get a story. Probes are what turn "it's fine" into "here's what happened last month".
- **Over-following-up** (more than twice), or ignoring local rules on unsolicited messages and recording calls.

## How it connects

**Builds on:** step 10's `market.md` (the prerequisite), step 7's `venture/docs/vertical-decision.md`, step 9's `problem.md` (your three riskiest assumptions), the privacy rules in `venture/CLAUDE.md`, `venture/docs/decision-log.md`, and the end-of-step method in `docs/panaversity-ai-method.md`. · **Sets up:** step 12, Talk to Real People, where you use this guide, outreach and consent script with real people and fill `discovery-tracker.csv`; the playbook map puts post-interview analysis there too. The evidence you gather feeds the Idea gate (Defence 2) at step 15, and the same privacy rules apply to every later step that touches real people.

## Check yourself

1. Your draft guide includes "Would you switch to an AI bookkeeper if it saved you five hours a month?" What exactly is wrong with it, and what would you ask instead?

<details><summary>Answer</summary>

It asks about the future, it leads (it hands over the benefit), and it pitches your idea, so a kind person says yes and you learn nothing. Replace it with questions about the past: "Tell me about the last time you closed a month. What took longest?" and "What do you use today, and what does it cost you in money and hours?"

</details>

2. Claude could write a decent interview guide in seconds. Why does the step make you write yours by hand before the audit?

<details><summary>Answer</summary>

Your own draft shows what you think the risks are, and the gaps in it are exactly what the audit should find. If Claude writes first, its polished version becomes the standard you judge against (anchoring, from "Agree the checks"). The checklist also grades the hand-written draft, the audit's findings and your accept-or-reject decisions.

</details>

3. Mid-interview, someone says, "Honestly, bookkeeping is just a pain, I hate it." What do you do next, and why isn't that line evidence yet?

<details><summary>Answer</summary>

It's an opinion and a generalization, not a story, so you probe: "When did that last happen? Walk me through it. What did you do then?" Then ask what it cost them and what they've tried to fix it. The specific past event, the spend and the workarounds are the evidence; the complaint alone is just a feeling.

</details>

4. You want a "notes" column in `discovery-tracker.csv` to remember who introduced each person. What goes wrong, and where should that information live?

<details><summary>Answer</summary>

A free-text column could hold a name or company name, which fails the testing target and the privacy rules, and your fork is public. Who introduced whom belongs in the private outreach list outside the repo. The tracker keeps only interview ID, role, segment, company size band, channel, status and date, plus a record that consent was given.

</details>

5. Ledger Desk has two personas, owners and their outside bookkeepers. How do you decide whom to reach first, and why does the profile need that order at all?

<details><summary>Answer</summary>

Reach first the persona whose answers test your riskiest assumption and whom you can actually reach through the channels in your profile, and write the reason down. Time and outreach are limited, so an order keeps your first conversations on the question that could sink the idea. Each persona gets its own section because where they gather, and what you need to learn from them, differ.

</details>

6. By step 12 you have five real interviews instead of ten, and the rehearsal transcripts look realistic. What happens if you log two rehearsals as interviews, and what's the honest move?

<details><summary>Answer</summary>

Fabricated evidence fails the step outright, and a grader may ask on a private call to see one interview's consent and raw notes. Rehearsal answers come from Claude, whose domain knowledge is a draft, not evidence. Report the five real interviews and the reason you couldn't reach ten: an honest shortfall passes.

</details>
