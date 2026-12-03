# Step 15: The Idea Gate

> The Idea stage's exit test: you put everything you learned in steps 9 to 14 through four fixed gates and make one honest decision: **proceed**, **pivot**, **start as a service first** or **park**. You end with `venture/docs/idea-gate.md`, a final `vertical-decision.md`, the decision in your decision log, and Defence 2 recorded. You are graded on the quality of your evidence and the honesty of your decision, never on whether the idea worked.

**Milestone:** 2, Idea (its last step) · **Time:** about 6 hours, plus the defence · **Gate/defence:** Defence 2, the Idea gate · **Done when:** (the README has you write your own; one that fits) `idea-gate.md` marks all four gates with linked evidence for and against, states one honest exit and what would reverse it, `vertical-decision.md` is marked final, and Defence 2 is linked at the top of `NOTES.md`.

## The 7 things to remember

1. The gate grades your evidence and your honesty, not your idea: proceed, pivot, start as a service first and park can all pass when argued from evidence.
2. There are four gates, each marked **passed**, **partly passed** or **not passed**, with links to evidence *for* and *against*: problem real and specific (steps 9, 12), solution fits the problem you found (12, 14), enough signal to build (12, 14), and a price that could leave a margin (13).
3. A **signal** is an action (a pilot agreed, a letter of intent, a referral, time given); a **compliment** is someone saying something nice, and it is not evidence.
4. The decision must follow from the evidence and must say what evidence would reverse it.
5. You write the decision yourself: the AI argues all four exits from your evidence only, grades the document and says plainly if your decision doesn't follow, but never changes it.
6. "Start as a service first" (sell the work done by hand with AI help while you build the product) is a real exit, often the strongest one for a services startup, not a consolation prize.
7. `vertical-decision.md` becomes final here, including its entry route (piggyback first or native first) checked against what interviews showed about the systems buyers already run.

## Why this step matters

- **A gate is a forced stop.** You ask whether the evidence supports what you are about to do next. Skipping it is how startups spend a year building something nobody needed.
- **It is the last cheap moment to change course.** The MVP stage (steps 16 to 27) costs real money and months; changing direction now costs a document and a recording.
- **The trap to avoid** (this README has no separate trap section; this is the playbook's Idea-stage challenge as `docs/playbook-map.md` names it): *losing objectivity* and *mistaking building for validating*. In practice: deciding first, then hunting for evidence, and counting compliments as signals. The fixed test, the both-ways argument and the second AI exist to keep you honest.
- **Honesty is safe here.** Because a well-argued pivot or park passes, there is no reason to inflate evidence, and fabricated evidence (an interview, a user, a letter of intent, a pilot, a payment) fails the step outright.
- **It is a defence.** You explain the evidence, the decision and the strongest argument against it in your own words, which proves you own the judgement, not the AI.

## Key concepts, simply

| Concept | In plain words | Analogy | Why it matters here |
| --- | --- | --- | --- |
| Exit test | The fixed test a stage must pass before the next stage begins | A driving test: the same checks for everyone, and feeling ready doesn't earn the licence | The four gates are set in advance, so you can't move the goalposts to fit your hopes |
| Signal | Someone *acted*: agreed to a pilot, signed a letter of intent, referred a friend, gave you their time | A customer paying a deposit to reserve a table | Gate 3 counts only signals |
| Compliment | Someone *said* something kind | A friend saying your cake looks great but never ordering one | The AI is told to point out which of your "signals" are really compliments |
| Letter of intent | A short signed note in which a buyer says they intend to buy or pilot on stated terms | A signed reservation form | A written action, so it counts as a signal |
| Positive contribution | The price minus the cost of serving one more customer (model use, hosting, review time) is above zero | What's left from one cup of lemonade after paying for lemons, sugar and the cup | Gate 4: a first price, from what buyers spend today, must leave this positive in step 13's cost model |
| Honest exit | A pivot, a service-first start or a park, argued from evidence | A doctor saying "not yet" because of what the scan shows | It passes; a "proceed" built on thin evidence doesn't |
| Start as a service first | Sell the work, done by hand with AI help, to the people who want it now, while you build the product | A chef running a pop-up kitchen before opening the restaurant | You earn money and learn the real job before the product exists |
| Entry route | **Piggyback first** (start inside platforms buyers already use) or **native first** (your own records first, adding adapters to other systems as customers ask) | A stall inside a busy market versus your own shop on a new street | It is checked against the systems your interviewees actually run |
| Reversal condition | The evidence that would make you change the decision | A hiking rule set at the trailhead: "if storm clouds form, we turn back" | It turns the decision into something testable, not a mood |

## What you build

- **`venture/docs/idea-gate.md`** with five sections:
  1. **The four gates**: each marked passed, partly passed or not passed, with links to the evidence for and the evidence against.
  2. **The playbook's exit questions**, each answered from the gates: is the problem real and specific; does the solution address what you found; is there enough evidence to justify building?
  3. **The decision**: proceed, pivot, start as a service first or park, with the reasons and what evidence would reverse it. You write this one.
  4. **The final vertical decision**: `vertical-decision.md` updated and marked final, including its entry route (piggyback first or native first) checked against your interviews.
  5. **One thing Claude found that you had missed.**
- **`venture/docs/vertical-decision.md`**, marked final.
- **`venture/docs/decision-log.md`**, with the gate decision.
- **`step-15-the-idea-gate/NOTES.md`**: your "Done when" sentence and the Defence 2 link at the top; what you did; your Gilsdorf grades with their evidence; what the second AI said and what you changed; if you pivoted or parked, how you continue; what you would do differently; and three Reflection lines at the end.
- **Defence 2**: a screen recording with your voice, up to five minutes, at a link a grader can open without signing in.
- A commit `step-15: <what you did>`, the tag **`step-15-done`**, pushed.

No code: as your developer, the AI has nothing to write in this step. As your co-founder it argues the gate both ways, and as your domain expert it checks whether your evidence would convince a professional in the field.

## The build path

1. **Start a new session** in Claude Code (Code tab of Claude Desktop) or Codex for step 15, and write your "Done when" sentence at the top of `NOTES.md`. The AI reads `AGENTS.md`, the step README, `venture/CLAUDE.md` and your previous `NOTES.md`, says what the step asks of each of you, what it needs first and which commands need your permission, and changes nothing yet.
2. **Put the evidence through the gates.** The AI reads all of `venture/docs/` and `venture/evidence/`, creates `idea-gate.md` with the five sections, lists evidence for and against each gate with file links, proposes a mark citing the evidence, counts only actions as signals and tells you which of your "signals" are compliments. No decision yet, so the verdict can't colour the reading.
3. **Argue it both ways.** The AI makes the strongest case for each of the four exits from your evidence only, then says which the evidence supports and names one thing you missed or underweighted (this feeds section 5). You decide.
4. **Decide and improve. The key decision is yours:** write section 3 (the exit plus what would reverse it). Then Gilsdorf rounds: the AI grades out of 10 in three areas (the evidence is real and linked; the evidence against is weighed fairly; the decision follows from the evidence), improves for at most three rounds, never changes your decision, and says so plainly if it thinks the decision doesn't follow.
5. **A second opinion.** Give `idea-gate.md` and the evidence folder (it holds no personal details) to a second AI from the other company, **without Claude's grades** so it isn't anchored, as the [method](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) describes. Paste its review back, let Claude weigh it, and note in `NOTES.md` what you changed.
6. **Record Defence 2** ([SUBMITTING.md, section 10](../SUBMITTING.md#10-defend-your-project)): the evidence for and against, your decision, the strongest argument against it, and one thing you changed because of it. Link at the top of `NOTES.md`.
7. **Talk it through with your co-founder.** Topic: *the investor at your Idea gate*. The AI asks the hardest question for each gate, one at a time, judges your answers only on the evidence you link, then says which exit it would choose and why; it disagrees plainly, changes no files unless asked, and records decisions in `venture/docs/decision-log.md`. Tip: the instruction says "Face the gate's hardest questions first" and the prompt wants the AI's verdict "before I write my decision", so it works well run before step 4 and as a rehearsal before you record.
8. **Improve, check and commit.** Paste the end-of-step prompt and improve in rounds. In GitHub Desktop read the whole diff (no secrets, no personal details, no customer data), commit `step-15: <what you did>`, tag `step-15-done` in **History**, **Push origin**. The defence link must be at the top of `NOTES.md` before you tag.

## Ledger Desk example

- **The two honest outcomes from the 🚀 line:** if the owners you met close their books happily with their bank's free tool, the honest answer is **pivot** or **park**, and saying so with evidence passes. If they spend a weekend a month on it and would pay a fair price to stop, you **proceed**, or **start as a service first**: do the monthly close by hand with AI help for the shops that want it now while the product is built.
- **Gate 1:** anonymized step 12 notes where owners describe, in their own words, how long the close takes and what it costs them.
- **Gate 2:** the solution concept answers what owners actually complained about (say, receipts and matching bank lines), not what you assumed before step 12.
- **Gate 3:** count an owner agreeing to a pilot of next month's close, a signed letter of intent or a referral to another shop owner; "I'd definitely use that" is a compliment.
- **Gate 4:** a first price based on what owners spend today (a bookkeeper's fee, or their own weekend) minus the cost of serving one company a month, including review time.
- **Entry route:** check it against which systems the owners keep their books in today (an accounting package, spreadsheets, the bank's tool), then mark `vertical-decision.md` final.
- **Service first, done well:** measure the hours of each close by hand and then with AI help; that measurement is evidence for step 13's cost model and for what the product must automate.

## What the supporting links teach

### [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup)

- It maps the startup journey into four stages for AI-native companies: Idea, MVP, Launch and Scale.
- The Idea stage's exit criteria, as the README gives them: a real and specific problem, a solution that addresses what you found, and enough evidence to justify building. These are the "exit questions" you answer in section 2.
- The stage's goal is problem-solution fit; its named challenges are mistaking building for validating, neglecting competitors and losing objectivity (per `docs/playbook-map.md`, which maps them to steps 9, 10 and 12).
- Gate 4 (price and margin) is the academy's addition: pricing before you build is taught beyond the playbook, in step 13.

### [Starting an AI-native services firm](https://agentfactory.panaversity.org/from-skills-to-income/starting-an-ai-native-services-firm/)

- Don't start from "what AI app can I sell?"; start from a service clients already pay for that AI Workers can deliver faster, better and more cheaply, and validate demand before investing heavily in a multi-tenant platform.
- Its sequence: pick one service clients already outsource; pair a domain expert with an AI builder; do the job for one client by hand, then with an AI Worker, measuring the hours before and after; price the result; own the method, records and sign-off; when several clients need the same job, turn it into a **Digital FTE** (an AI Worker holding a whole role, with its own identity, limits and a named human owner) and serve them from one multi-tenant MCP server; sell the platform later.
- The first 90 days run in three gated phases: **Sell** (gate: a client pays), **Automate** (gate: the numbers work), **Scale** (gate: the service repeats), and you don't advance until each gate passes.
- Productize: one standard service, one brief, one set of checks, one price list and recurring revenue, or you stay a custom consultancy. Price the result, not the hour.
- Limits: regulated work needs licensed professionals; never reuse one client's confidential data for another; say clearly what you don't deliver (a prepared reconciliation is not an audit).

### [The numbers and the risks](https://agentfactory.panaversity.org/from-skills-to-income/the-numbers-and-the-risks/)

- A worked example (illustrative, not results): $500 per store a month, about $30 variable cost per store, so $470 contribution; $13,500 fixed costs a month, so break-even near 29 stores; a loss of about $8,800 a month at 10 stores, a profit of about $10,000 a month at 50.
- Reusable formulas: monthly profit = customers × contribution − fixed costs; break-even = fixed costs ÷ contribution.
- The example's very high gross margin is flattering once paid reviewers and insurance are counted: plan on services-like margins, not software margins.
- Capacity is a number too: one reviewer's productive hours cap how many customers you can serve.
- Costs people leave out: acquiring customers, how long they stay, unpaid onboarding, cash to survive below break-even, taxes.
- Risks and answers: prices fall as AI costs fall (sell the checked, signed result, priced per outcome); hourly billing shrinks as you speed up (fixed prices from the first client); liability (a licensed partner, clear terms, insurance); errors (checks before a job runs, a named person reads the output); data leaking between clients (tenant isolation tested every release). Its core point: "Preparing got cheap. Being responsible for it did not."

Not read: the playbook's full Idea-stage text (only its landing page loaded).

## Testing targets and what graders check

- **Testing targets:** each gate is marked with linked evidence for and against; the decision states what would reverse it.
- **The gate's parts:** four gates (passed, partly passed, not passed) → the playbook's exit questions → one of four verdicts: **proceed** (to the MVP stage), **pivot** (a new problem hypothesis, back to step 9), **start as a service first** (sell the work by hand with AI help while building), **park** (stop this idea; continue with a pivot or Ledger Desk, said in `NOTES.md`).
- **Step checklist:** `idea-gate.md` has the four gates with linked evidence, the exit questions, the decision and what would reverse it; `vertical-decision.md` marked final and the decision log has the gate decision; a second AI reviewed the gate document and `NOTES.md` says what you changed; if you pivoted or parked, `NOTES.md` says how you continue.
- **Defence 2 (stage-gate format):** the evidence for and against and where it lives; your decision; the strongest argument against it and your answer; one thing you changed. Up to five minutes, your voice, talk don't read, each partner records their own, linked at the top of `NOTES.md`. Pass or fail: the step doesn't pass without it, and a failed defence can be re-recorded once. A grader may ask for a short live defence and may ask privately to see one interview's consent and raw notes.
- **Standard items:** fork synced; work in `venture/`, notes in `step-15-the-idea-gate/NOTES.md`; no secrets, personal details or customer data; `NOTES.md` starts with "Done when", has Gilsdorf grades with evidence and what you'd do differently, and ends with the three Reflection lines; tagged `step-15-done` and pushed.
- No `Tenant isolation:` item: this step changes no product.

## Mistakes to avoid

- **Counting compliments as signals.** "They loved it" is not evidence; a pilot date, a letter of intent, a referral or time given is.
- **One-sided gates.** Every gate needs the evidence *against* too, weighed fairly; the grade checks this.
- **Deciding first, then shopping for evidence**, or letting the AI write section 3. It argues both ways; you decide.
- **No reversal condition.** "We proceed" with nothing that would change your mind fails a testing target.
- **Inflating or inventing evidence to reach "proceed".** Fabrication fails outright; an honest pivot or park passes.
- **Anchoring or leaking in the second review.** Don't hand over Claude's grades, and never share anything with real names, contact details or customer data; the evidence folder holds anonymized notes only.
- **Treating the AI's domain view as evidence.** It is a draft; a qualified professional checks anything a customer relies on.
- **A gate 4 that only passes on paper:** hourly pricing, or a cost model that ignores review hours.
- **Loose ends before tagging:** `vertical-decision.md` not marked final, the entry route not checked against interviews, no decision-log entry, the defence link missing from the top of `NOTES.md`.

## How it connects

**Builds on:** step 7 (`vertical-decision.md` and its entry route), step 8 (the founding pair), step 9 (the problem hypothesis), step 10 (market and competitors), steps 11 and 12 (discovery plan and anonymized interview notes in `venture/evidence/`), step 13 (the price and cost model), step 14 (the prototype as a prop and what people did with it), plus the [Panaversity AI Method](../docs/panaversity-ai-method.md) and `venture/docs/decision-log.md`. · **Sets up:** on proceed or service first (or a park that continues with Ledger Desk), step 16 starts the MVP stage on the final vertical; step 17 reads `idea-gate.md` to choose the first complete slice and step 25 reads it to set the metrics; the entry route feeds the architecture and build (step 18 has a 🔁 note for piggyback first); a pivot sends you back to step 9; and this evidence base is what step 26 (first users) and step 27's PMF verdict, the next stage gate, build on.

## Check yourself

**1. An interviewee said "this is brilliant, I'd pay for it tomorrow" but wouldn't book a pilot. Where does that go in `idea-gate.md`?**

<details><summary>Answer</summary>

It is a compliment, so it does not count toward gate 3. If they described the problem in their own words it can support gate 1, but under gate 3 it belongs in the evidence *against* ("enthusiasm without action"). The fix is to ask for a small action (a pilot date, a letter of intent, a referral) and record whether they took it.

</details>

**2. Gates 1, 2 and 4 pass, but gate 3 is only partly passed: one pilot agreed, the rest compliments. Which exit fits, and why might service first beat proceed?**

<details><summary>Answer</summary>

The evidence shows real demand from one buyer now (the pilot) and only compliments from the rest: not enough signal to justify a full build on its own. Starting as a service first lets you sell the work by hand with AI help to those who want it, turn more interest into paying action and measure the hours, while you build in the MVP stage. Either way, state the reversal condition, for example "if no second customer pays after the pilot, we pivot".

</details>

**3. You choose "park". A classmate says you failed the Idea gate. Are they right, and what must you add?**

<details><summary>Answer</summary>

No: an honest park argued from evidence passes, because the gate grades evidence and honesty, not whether the idea worked. You must still mark every gate with linked evidence, say what evidence would reverse the decision, log it in `decision-log.md`, and say in `NOTES.md` how you continue (a new hypothesis from step 9, or the default venture, Ledger Desk).

</details>

**4. Why give the second AI the gate document without Claude's grades, and why from the other company?**

<details><summary>Answer</summary>

Grades anchor a reviewer: seeing an 8/10 makes it likelier to agree than to look fresh. A model from another company has different blind spots, so it is more likely to catch what Claude missed. Sharing is safe only because the evidence folder holds no personal details.

</details>

**5. Your interviews show most owners keep their books in an established accounting package they won't leave, but `vertical-decision.md` says native first. What should section 4 do?**

<details><summary>Answer</summary>

The entry route must be checked against what interviews found about buyers' systems, and here it conflicts. Either switch to piggyback first (start inside the platforms those buyers already use) or argue from evidence why native first still holds. Then mark the file final and record the change in the decision log.

</details>

**6. Your price only leaves a positive contribution if you bill hourly and leave out review time. Does gate 4 pass?**

<details><summary>Answer</summary>

Not honestly. Gate 4 needs a first price, from what buyers spend today, that stays positive after the full cost of serving one customer, including review hours. Hourly billing also shrinks as AI makes you faster, so mark the gate partly or not passed and rework the price per outcome or per month, listing the gap as evidence against.

</details>
