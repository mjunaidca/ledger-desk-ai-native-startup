# Step 6: Measure an AI Worker

> This step turns "it seems to work" into two numbers you can defend: how often your tiny worker from step 2 is right on twenty cases whose answers you and your expert set, and what each job costs on two models. You end the Founder's Toolkit holding a golden set, a Promptfoo eval that writes `eval-report.md`, a model choice with reasons, and your first recorded project defence.

**Milestone:** 1, the Founder's Toolkit (its last step) · **Time:** about 6 hours, plus the defence · **Gate/defence:** Defence 1 (a build-milestone defence, not a stage gate) · **Done when:** the README leaves this sentence to you; a fair one is "the eval runs my twenty cases on two models and writes `eval-report.md` with the score, each failure, the cost per case and per job and a separate held-out score, and `NOTES.md` names the model I'd choose and why."

## The 7 things to remember

1. Your price, your margin and your promise to customers rest on two numbers, how often the worker is right and what each job costs, and the bar for charging comes from what customers need, not from the score you happened to get.
2. A golden set is a fixed list of cases with known right answers: Claude may draft the twenty cases, but you and your expert write every `expected` answer, before the worker runs.
3. The mix is deliberate: fifteen common cases, three awkward ones and two that would be costly to get wrong, all made up or anonymized.
4. Five cases are marked `held_out: true`, never looked at while you improve the worker, and their score is reported separately so it stays honest.
5. Check with code first (is the category exactly right?) and use a judge model only where code can't decide (is the reason sound?), against a rubric of sound, weak or wrong.
6. A call costs its input tokens times the input price plus its output tokens times the output price; a job's cost is the sum of all its calls, using prices kept in one `prices.ts` with the date you read them.
7. Run the same cases on a cheaper model side by side and choose on your own evidence; Claude recommends, you decide, and Defence 1 proves you can explain it all aloud.

## Why this step matters

- "It seems to work" is how founders end up with a product that is right 80 percent of the time and priced as if it were right every time. A golden set and a cost per job turn opinions into numbers you can defend to a customer, an investor and yourself.
- **What it is:** a golden set is a fixed list of cases with known right answers; code checks catch what can be checked exactly; a judge model grades what can't, against a rubric; the cost per job is each call's input and output tokens times the model's prices, added up.
- **Why a founder uses it:** it tells you whether a change made the worker better, and whether a cheaper model is good enough.
- **What it solves:** guessing at quality and cost, and choosing a model by fashion.
- **Alternatives, and why they fall short:** trying a few examples by hand (you see what you hope to see), or trusting a public benchmark (it isn't your work).
- These are the words Part IV of the book assumes you know, and later steps build on the numbers: pricing (13), the foundation (16), measuring before launch (25) and knowing your numbers (35).

## Key concepts, simply

| Concept | In plain words | Analogy | Why it matters here |
| --- | --- | --- | --- |
| Golden set | A fixed list of practice jobs where you already know the right answer. | A driving test on a fixed route: every driver takes the same turns, so you can compare them fairly. | Lets you compare two versions of the worker, or two models, on exactly the same work. |
| Expected answer (label) | The right answer for one case, set by people who know the job before the worker answers. | A teacher writing the answer key before marking any papers. | If you write it after seeing the worker's fluent answer, you drift toward agreeing with it. |
| Common, awkward and costly cases | Most cases look like everyday work; a few are tricky; a couple would hurt badly if wrong. | A driving test that includes a roundabout and an emergency stop, not only straight roads. | A worker can look great on easy cases and fail exactly where a customer gets hurt. |
| Held-out cases | Five cases you hide from yourself while you improve the worker. | Exam questions the teacher keeps locked away so nobody can memorize them. | Stops you tuning the worker to the test; the held-out score is your honest estimate. |
| Code check | A check written in code, such as "the category equals the expected one". | A post-office scale: the parcel is over the limit or it isn't, no opinion needed. | Exact, free and repeatable, so it is always the first choice. |
| Judge (model-graded check) | Another model grading an answer against a rubric, here sound, weak or wrong. | A second teacher marking an essay with a marking scheme, whose marks still get checked. | Needed for free text such as the reason, but it costs a call per verdict and can be wrong. |
| Tokens | Small pieces of text (often part of a word) that the model reads and writes, priced per million. | Paying for a telegram by the word, with one rate for words sent and a different, usually higher, rate for words back. | Every response reports its token usage; that is the raw material of every cost number. |
| Cost per job | What one complete piece of work costs in model calls, all calls added up. | The cost of one meal is all its ingredients together, not just the priciest one. | Your price and margin are set against this number. |
| Custom provider | A small file (`provider.ts`) that lets Promptfoo call your own TypeScript worker. | Plugging your own appliance into a test bench's socket. | Promptfoo then runs your real worker, not a stand-in, on every case. |
| Side-by-side comparison | The same cases run on two models, with score and cost compared. | Two cooks making the same recipe for the same tasters. | Shows whether the cheaper model is good enough for this job. |

## What you build

All in `venture/toolkit/tiny-worker/` unless noted:

- `golden/cases.jsonl`: twenty cases from your venture, each with an input and the right answer (`expected`), fifteen common, three awkward, two costly to get wrong; five marked `held_out: true`. Data is made up, or anonymized and approved by your expert. The cases stay in your own file, so you could move them to another eval framework unchanged.
- `promptfooconfig.yaml`: loads the cases that aren't held out, checks the category with a code assertion, checks only the reason with a model-graded rubric (sound, weak, wrong), and runs two providers side by side.
- `provider.ts`: the worker as a custom TypeScript provider in [Promptfoo](https://www.promptfoo.dev/docs/intro/), the academy's eval framework.
- `prices.ts`: the published prices you use, with the date you read them.
- A small script that turns Promptfoo's results into `eval-report.md`: the score, each failure with the worker's answer and the right one, the tokens and cost of each case and the total cost, the held-out score reported separately, and a comparison of the two models (score, cost per job, the failures the cheaper model added).
- `venture/docs/decision-log.md`: the quality bar and model decision from the co-founder talk.
- `step-06-measure-an-ai-worker/NOTES.md`: your "Done when" sentence and the Defence 1 link at the top; the model you would choose and why; what you did, your Gilsdorf grades with evidence and what you'd do differently; the three-line Reflection at the end.
- Defence 1: a screen recording with your voice, up to five minutes, at a link that opens without signing in.
- A commit `step-06: <what you did>`, the tag `step-06-done`, pushed.

## The build path

1. **Start a new session.** Write your "Done when" sentence at the top of `NOTES.md`. The opening prompt has your co-founder read `AGENTS.md`, the README, `venture/CLAUDE.md` and your step-5 notes, then say what the step asks of each of you and which commands need your permission. No file changes yet.
2. **Write the golden set with your expert.** Claude drafts twenty made-up or anonymized cases (15 common, 3 awkward, 2 costly) for the worker's job and marks five held out, but leaves `expected` empty. You and your expert fill every answer; don't let Claude fill them. This is the step's most important discipline.
3. **Build the eval.** Claude reads the evaluation docs, lesson 24.4 and the Promptfoo docs, then sets up `promptfooconfig.yaml` and `provider.ts`: code assertion for the category, model-graded rubric (sound, weak, wrong) only for the reason, cost per case from tokens and `prices.ts`, and a script that writes `eval-report.md`. Claude runs it once with `npx promptfoo eval` and shows you the results view.
4. **Compare a cheaper model.** Add a cheaper model from the pricing page as a second provider, run both on the same cases, then run the held-out cases for both. Claude adds the comparison to `eval-report.md`, says which model it would choose and what evidence would change its mind. **Key decision, yours:** which model does this job.
5. **Prepare your defence.** Read SUBMITTING.md section 10, then record up to five minutes: the worker runs; one call from its trace with its cost worked out aloud; one test or case that failed and what you changed; one thing Claude wrote that you changed or refused, and why. Link it at the top of `NOTES.md`.
6. **Talk it through with your co-founder: what quality is good enough to charge for?** It asks which number would worry an investor and which a customer, asks your quality bar one question at a time, and challenges you if you set it by what you got rather than by what customers need. It changes no files unless asked; decisions go in `venture/docs/decision-log.md`.
7. **Improve, check and commit.** Paste the end-of-step prompt and improve in rounds. As a milestone step, a second AI (the other company's tool) reviews the work without seeing Claude's grades. In GitHub Desktop: read the whole diff (no secrets, personal details or customer data), commit, tag `step-06-done` in **History**, **Push origin**, with the defence link already at the top of `NOTES.md`.

## Ledger Desk example

- **The job:** categorize a bank line. The golden set is twenty bank lines with the category an accountant would choose for each, and the cost of categorizing all twenty on two models.
- **The mix (made-up examples):** common lines such as a monthly software subscription or a supplier payment; awkward ones such as a warehouse-club purchase on the shop card that may be partly personal; costly ones where a wrong category would distort the books, such as the owner's personal spending booked as a business expense.
- **The checks:** code asserts the category exactly matches the accountant's; the judge grades only whether the worker's reason is sound, weak or wrong.
- **The cost:** each line's input and output tokens times the prices in `prices.ts` give the cost per case; adding all twenty gives the run's cost on each model.
- **The decision:** if the cheaper model is far cheaper but misses one of the two costly lines, that miss may matter more than the saving; you decide against the bar you set from what a small-business owner needs.

## What the supporting links teach

### [24.2 Golden sets](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/golden-sets/)

- A golden set is a fixed list of cases, each with an expected answer (its "label") that a person checked.
- Include everyday cases plus hard ones where a careless answer and a careful one differ, and balance cases where a behaviour should happen with cases where it shouldn't, so a worker can't pass by always doing the same thing.
- Keep only cases two experts would mark the same way; if they disagree, settle the policy question first.
- A starting set of 20 to 50 cases is reasonable (the lesson's example uses 40). Labels come first: "The expert writes each expected answer before any model runs."
- A model may draft cases, but a draft counts only after the expert checks it and writes or corrects its label; rejected drafts often reveal unclear rules.
- The set lives in the repo beside the code, only the expert changes a label, through a reviewed change, so nobody edits answers to make a failing suite pass; live failures get labelled and added, so the set grows.

### [24.4 LLM-as-judge](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/llm-as-judge/)

- Code checks fields with one right value; a judge reads only the free text code cannot check; the human expert comes last.
- Build the rubric from the expert's reasons for failures: each line a yes-or-no question, saying what must not change the mark (length, different wording of the same decision), with room for "unknown".
- Use a different model as judge from the one that wrote the answer, because a model grading its own work tends to favour it.
- The judge returns a short explanation and a verdict of `correct`, `incorrect` or `unknown` (`unknown` when the answer can't be judged from what the judge was given); code parses it strictly, so anything else counts as `unknown`, never as a pass. The lesson avoids numeric scores, since someone must define what a score means.
- The judge never gates alone: an answer passes only if the code checks passed too, and anything not clearly correct waits for the expert.
- Every verdict is a paid model call and can be wrong in both directions; with only a few answers, a person reading them may be fairer.
- **Which scale to use in this step:** the lesson's judge marks each free-text answer `correct`, `incorrect` or `unknown`; this step's README asks instead for a model-graded rubric of **sound, weak or wrong**, applied only to the worker's reason (code checks the category). Use sound, weak, wrong here. `weak` grades the reason's quality; it is not the lesson's `unknown`, which means the judge can't tell from what it was given. The lesson's rules still hold: the judge reads only what code can't check, and its mark never passes a case on its own.

### [21.12 What each call costs](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/tokens-caching-and-what-a-call-costs/)

- Models read and write tokens, small pieces of text; prices are per million tokens, with different prices for input and output.
- Every response reports its usage (tokens read and written); your loop adds them up, which is also what step 2's cost cap uses.
- Prompt caching keeps the repeated start of a request (instructions, tools) on the provider's side: on the first API a cache write costs more than normal input (a quarter more for five minutes, twice as much for an hour) and a read costs a fraction.
- Caching works only if the unchanging parts come first and the start doesn't change between turns; even one different character misses the cache.
- Count cached tokens at their own price, and copy prices on the day you run, because they change; that is why `prices.ts` carries a date.

### [32.3 The model is the biggest bill](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/choosing-the-foundation/the-model-is-the-biggest-bill/)

- For most AI workers, model calls and human review, not hosting, are the big costs.
- Its illustrative "medium worker" (300 assignments a month, about 10 calls each, 12,000 input and 1,000 output tokens per call) costs $55.71 a month in variable cost on Claude Managed Agents: $9.95 model calls for work, $21.76 model calls for learning, $4.80 runtime, $1.20 database, tools and monitoring, and $18.00 human review. It is an example, not a benchmark.
- The two model lines ($31.71) are more than half the total; runtime is under a tenth.
- Human review ($18.00) is bigger than the model calls for the work (the page calls it the largest single line, but its own table puts the learning calls, $21.76, higher), and the lesson ties lowering it to a more accurate worker, so accuracy is also a cost lever.
- Inside one provider's platform you can route routine work to a smaller model but never below its cheapest; a rival routing to a much cheaper model may have a lower cost floor. Rule: find the biggest cost line before choosing a foundation (step 16).

### [Promptfoo: assertions](https://www.promptfoo.dev/docs/configuration/expected-outputs/)

- Each test has an `assert` list; each assertion has a `type` and may take `value`, `threshold`, `weight` and `metric`.
- Deterministic (code) types include `equals`, `contains`, `icontains`, `regex`, `starts-with`, `is-json` and `contains-json`, plus custom `javascript` or `python`: the category check belongs here.
- Model-graded types include `llm-rubric`, `g-eval`, `factuality`, `model-graded-closedqa` and `answer-relevance`: the reason check is an `llm-rubric`.
- `cost` and `latency` assertions pass below a threshold; with `weight: 0` an assertion records a metric without gating the test.
- A test's score is the weighted average of its assertions (weight defaults to 1.0); any type can be negated with a `not-` prefix; shared assertions can be reused with `assertionTemplates` and `$ref`.

Not read: 29.1 Tokens and why output varies, 29.3 Tiers, Define success criteria and build evaluations, Pricing, Promptfoo getting started, Promptfoo model-graded checks, Promptfoo custom providers.

## Testing targets and what graders check

- **Testing targets:** the eval runs on both models and writes `eval-report.md`; the held-out score is reported separately from the rest.
- **The step's own checklist items:** `golden/cases.jsonl` has twenty cases with answers set by you and your expert, five held out; code checks wherever the answer can be checked exactly, the judge only for the rest; `eval-report.md` gives the score, each failure, and the cost per case and per job on two models; `NOTES.md` says which model you'd choose and why.
- **Defence 1:** recorded and linked at the top of `NOTES.md`; a second AI reviewed the work without Claude's grades. Build-milestone defences (SUBMITTING.md section 10) cover: it works (under a minute); one job through the code; for step 6, one call from the trace with its cost worked out; one change you made to what Claude proposed. The README's own list (build path, step 5) swaps "one job through the code" for "one test or case that failed and what you changed", so cover both. Each partner in a pair records their own. Talk, don't read; the grader may also ask for a short live defence on a call.
- **Standard items:** fork synced; work in `venture/`, notes in `NOTES.md`; no secrets, personal details or customer data; "Done when" first, Gilsdorf grades with evidence, the Reflection last; tagged `step-06-done` and pushed.
- **Tenant isolation:** no item here, because this step doesn't change the product.
- **Verdicts:** no gate verdict, since this is a defence, not a stage gate, but the defence itself is pass or fail: the step doesn't pass without it, and a failed defence can be re-recorded once (SUBMITTING.md section 9). It shows you understand and own the work.

## Mistakes to avoid

- **Letting Claude fill `expected`.** The README forbids it: the test would then measure agreement with Claude's guesses, and its domain knowledge is a draft, not evidence.
- **Peeking at held-out cases,** tuning the prompt to them, or folding their score into the main one.
- **Using the judge where code could decide,** letting a judge verdict pass a case on its own, or judging with the same model that answered.
- **Real data in cases:** no real names, accounts or customer lines; everything made up, or anonymized and approved by your expert. The eval calls real models, so keep the API key in your environment or an ignored file, never in `promptfooconfig.yaml`, `provider.ts` or a commit.
- **Prices from memory:** copy them from the pricing page into `prices.ts` with the date, and count cached tokens at their own price.
- **Choosing by fashion or a public benchmark,** or letting Claude choose: decide from your own set's score and cost per job.
- **Setting the quality bar from the score you got** instead of from what a customer needs, and forgetting that two failures on costly cases outweigh two on common ones.
- **Defence slips:** reading a script, a link that needs sign-in, or tagging before the link is at the top of `NOTES.md`.

## How it connects

**Builds on:** the tiny worker from step 2 (its token usage, cost cap and trace, in `venture/toolkit/tiny-worker/`); step 3's habit of writing the spec and failure tests before code; step 5, the listed prerequisite. · **Sets up:** pricing from cost per job and accuracy (step 13), choosing the foundation and its biggest bill (step 16), measuring before launch (step 25) and knowing your numbers (step 35); Promptfoo comes back in steps 16, 24 (red teaming), 29, 33, 37, 42 and 43. Next is step 7, Choose Your Vertical, the start of the Idea milestone.

## Check yourself

1. Your worker scores 14 out of 15 on the cases you improved it against, but 3 out of 5 on the held-out cases. What does that tell you, and which number do you show an investor?

<details><summary>Answer</summary>

The gap suggests you tuned the worker to the cases you were watching, so 14 out of 15 overstates its real quality. The held-out score is the honest estimate of unseen work, so report both separately and lead with the held-out one, noting that five cases make it a rough number. Fix the worker in general terms rather than patching single cases.

</details>

2. Why check the category with code and only the reason with a judge, instead of letting the judge grade both?

<details><summary>Answer</summary>

The category has one right value, so an `equals`-style code check is exact, free and repeatable. A judge costs a model call per verdict and can be wrong in both directions, so it earns its place only for free text such as the reason, where many wordings can be right. Even then, its verdict should never pass a case alone.

</details>

3. Claude offers to fill in the expected answers to save you time. What goes wrong if you accept?

<details><summary>Answer</summary>

The golden set would then measure how often the worker agrees with Claude, not with what an accountant would decide, and mistakes the two models share would become invisible. Labels must come from you and your expert before any model runs, because a fluent answer pulls a label toward itself. Claude's domain knowledge is a draft, not evidence.

</details>

4. The cheaper model costs a fifth as much per job but adds one failure, on one of your two costly cases. How do you decide?

<details><summary>Answer</summary>

Look at where the failure lands, not just the count: one wrong costly line can cost a customer more than the saving, and adds human review. Compare against the quality bar you set from customer needs, consider whether two costly cases are enough evidence, and say what result would change your mind. Then you decide and record it in `venture/docs/decision-log.md`.

</details>

5. With made-up prices of $3 per million input tokens and $15 per million output tokens, one bank line takes 1,000 input and 100 output tokens. What does it cost, and why keep prices in `prices.ts` with a date?

<details><summary>Answer</summary>

Input is 1,000 × $3 / 1,000,000 = $0.003 and output is 100 × $15 / 1,000,000 = $0.0015, so the call costs $0.0045 and twenty such lines about $0.09; if a job takes several calls, you add them all. Prices change and differ by model, so one dated file makes every cost traceable and easy to update, and this is exactly the sum you work out aloud in the defence.

</details>

6. In the co-founder talk you say, "We charge once we hit 85 percent, because that's what we scored." What should your co-founder challenge?

<details><summary>Answer</summary>

That the bar comes from what you got, not from what customers need. It should ask what a wrong category costs the customer, which errors are tolerable, and whether a human check covers the rest. An investor worries about cost per job against price (the margin); a customer worries about errors they would have to catch.

</details>
