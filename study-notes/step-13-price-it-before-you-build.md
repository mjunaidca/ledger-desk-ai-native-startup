# Step 13: Price It Before You Build

> This step is about testing your price, which is a guess like any other, before you write any product code. By the end you have a small tested cost model in TypeScript, a first price per result based on what your interviewees pay today, the contribution from one customer for one month, and the one number your business depends on most.

**Milestone:** 2, Idea · **Time:** about 5 hours · **Gate/defence:** none (the next one is step 15, the Idea gate, Defence 2) · **Done when:** the README has no sentence for this, so write your own. A suggestion: `model.test.ts` passes, including a negative contribution when the price is below cost, and `venture/docs/first-price.md` sets a price per result from what interviewees say they spend (with interview IDs), shows Contribution I for one customer for one month, labels every assumption, and names the line that matters most and how you will test it.

## The 7 things to remember

1. A price is a guess you can test, and the cheapest time to test it is before you build, not when your first month's bill arrives.
2. One job costs three things: model calls (tokens for each kind of work), runtime, and the minutes a person spends reviewing it.
3. Model tokens and human review usually make up most of the cost, while servers and runtime are a small line (in the book's example, under a tenth).
4. Label every number as **measured**, **quoted** (an interviewee said it) or **guessed**, so you can see which guess the business depends on.
5. Base the first price on what buyers spend today (a bookkeeper's monthly fee, a lost weekend), cite the interview IDs, and charge per result, not per seat or per hour.
6. Contribution I is the revenue from one customer minus the costs that customer causes. Fixed costs such as salaries or building the platform stay out of it.
7. Halve and double each assumption, one at a time. The line that moves the contribution most is the line that matters most, and your next interview should test it.

## Why this step matters

- **The founder's risk.** Most founders set a price after they build, then find that each job costs more than they charge. This step finds that out on paper, before you spend months building.
- **Honest labels show where the risk is.** When a number is marked "guessed" and it turns out to be the line that matters most, your next conversation has an obvious question to ask.
- **Why this technology: a cost model as code.** *What it is:* a small TypeScript module that works out the cost of one job from its parts (tokens for each kind of work, model prices, runtime, review minutes) and the contribution at a given price, with tests. *Why a founder uses it:* numbers in code can be tested, changed in one place and run for many scenarios, and steps 16, 18 and 35 replace its guesses with measurements. *What it solves:* prices set by feel, and costs nobody ever added up. *Alternatives:* a spreadsheet (fine for a first look, but hard to test and easy to break), or no model at all.
- **Per-result pricing protects your margin.** If you bill by the hour, every speed gain from AI shrinks your revenue. If you charge per finished result, the gain becomes your margin. The "numbers and risks" lesson lists billing by the hour among the risks that sink AI-native firms.

## Key concepts, simply

| Concept | In plain words | Analogy | Why it matters here |
| --- | --- | --- | --- |
| Cost per job | What it costs you to produce one finished result: model calls, runtime and review time added up | A bakery working out what one cake costs: flour, oven time and the decorator's minutes | It is the number your price has to beat |
| Tokens | The pieces of text a model reads (input) and writes (output). They are priced per million, and input and output have separate prices | A translator paid by the word, who counts the words you hand over and the words they write back separately | Tokens per item × items per job ÷ 1,000,000 × the price per million (input and output separately) gives the model line. The step 6 eval report gives you measured counts |
| Runtime | The time your worker's software is running and doing the job | The electricity a bakery's oven uses: real, but small next to ingredients and wages | Founders often worry about hosting, but the book shows it is rarely the big line |
| Review minutes | How long a person spends checking each job, multiplied by that person's hourly cost | A teacher marking homework: minutes per paper × the teacher's hourly pay | Often the largest single cost. Each job that is done right without a person saves money |
| Price per result | What the customer pays for one finished result (for Ledger Desk, a closed month), not for seats or hours | Paying a car wash per car, not per hour the washer works | It ties your revenue to the outcome the buyer already pays for |
| Contribution I | The revenue from one customer minus the variable costs that customer causes | A lemonade stand: the money for a cup minus the lemons, sugar and cup, before the stand's rent | If this is negative, more customers means bigger losses |
| Variable vs fixed cost | A variable cost grows with the work, and a fixed cost does not. Sort costs by how they behave, not by what they are called | Ingredients for each cake versus the shop's rent | Only variable costs go into Contribution I |
| Measured / quoted / guessed | Where each number comes from: you measured it, an interviewee told you (with an ID), or you assumed it | A recipe where you mark which amounts you weighed, which your grandmother told you, and which you guessed | It shows which guess everything rests on |
| Sensitivity and the line that matters most | How much the contribution changes when you change one assumption. The line that changes it most is the one that matters most | Turning one knob at a time on a mixing desk to hear which one changes the sound most | It tells you what to check in your next interview |

## What you build

- `venture/toolkit/cost-model/SPEC.md`: the parts of a job and the three tests you want. You write it and commit it before any code exists.
- `venture/toolkit/cost-model/model.ts`: the kinds of work in one job (for Ledger Desk: categorizing transactions, matching bank lines, chasing exceptions, preparing the month's reports). Each kind has its tokens in and out per item, its items per job and the model it runs on. The file also holds the runtime per job, the review minutes per job and the reviewer's hourly cost, and all prices in one object with the date you read them.
- `venture/toolkit/cost-model/model.test.ts`: three tests. A job's cost is the sum of its parts. A price below cost shows a negative contribution. Changing one assumption changes only what it should.
- `venture/docs/first-price.md`: the first price per result and how you set it (what interviewees spend today, quoted with interview IDs), Contribution I for one customer for one month, a sensitivity table (each assumption halved and doubled), the line that matters most and the question that will test it, and every assumption labelled **measured**, **quoted** or **guessed**.
- `venture/docs/decision-log.md`: any decision from the co-founder conversation.
- `step-13-price-it-before-you-build/NOTES.md`: your "Done when" sentence at the top, what you did, your Gilsdorf grades with their evidence, what you would do differently, and three Reflection lines at the end.
- A commit named `step-13: <what you did>`, the tag `step-13-done`, pushed.

## The build path

The three roles: as your **co-founder**, Claude Code or Codex plays a buyer who thinks your price is too high. As your **developer**, it builds the cost model to your tests. As your **domain expert**, it explains how the work in your field is priced and billed today. That explanation is a draft, not evidence.

1. **Start a new session.** Your co-founder reads `AGENTS.md`, the step README, `venture/CLAUDE.md` and your previous step's `NOTES.md`. It tells you what the step asks of each of you, what it needs from you, and which commands need your permission. It changes no files yet. You write your "Done when" sentence at the top of `NOTES.md`.
2. **Break the job down.** Using lessons 32.3 and 32.4, `venture/docs/problem.md` and your interview files, list the kinds of work in one job, how many items of each a typical customer has, which need a model and which can be plain code, and which a person reviews. Your co-founder asks you rather than guesses where your interviews or your expert have the answer, and writes no code yet. **Key decision:** which work needs a model and which can be plain code. Code costs almost no tokens; for example, bank-line matching may already be code you wrote in step 3.
3. **Write the spec and tests, then let Claude build.** You write `SPEC.md` (the parts of a job and three tests) and commit it. Claude writes `model.test.ts` first and shows you the tests failing, then writes `model.ts` until they pass. Prices go in one object with the date read, every input gets a label, and tokens per item come from the step 6 eval report where they apply (labelled measured). Claude must not change your spec.
4. **Set the price and find the line that matters.** Run the model for one typical customer for one month. Write `first-price.md` with the price per result (citing interview IDs), Contribution I at that price, and the halve-and-double sensitivity table. Your co-founder tells you which line moves the contribution most and what to ask in your next interview to test it.
5. **Talk it through with your co-founder.** It plays a buyer from your target profile who pushes back with what they pay today, so you defend your price. Then it steps out of the role and, as an investor, names the line of your cost model it would attack and checks whether your price still leaves a margin if that line is wrong. It asks one question at a time, says plainly when it disagrees, and records any decision in `venture/docs/decision-log.md`.
6. **Improve, check and commit.** Paste the end-of-step prompt and improve the work in rounds. In GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-13: <what you did>`, tag it `step-13-done` in **History**, and click **Push origin**.

## Ledger Desk example

- **One job** is one month of books kept and closed for one small shop. **The result you sell** is a closed month.
- **The kinds of work** are categorizing transactions, matching bank lines, chasing exceptions and preparing the month's reports. Each has its own item count (transactions, bank lines, exceptions, reports), tokens per item and model. Work that plain code can do adds almost no model cost.
- **Review** is an accountant checking the close: review minutes per month × the accountant's hourly cost.
- **The price anchor** comes from interviews. A shop owner told you they pay a bookkeeper a fixed amount a month, or lose a weekend to it. If Ledger Desk charges less than that, and each closed month costs a fraction of the price in model calls and accountant review, there is a business. If not, it is better to know now.
- **Labels, in practice:** tokens per categorized transaction are *measured* where your step 6 eval report covers that work. The bookkeeper's fee is *quoted*, with an interview ID. Transactions per month are *quoted* if interviewees told you, otherwise *guessed*. Accountant review minutes stay *guessed* until an accountant tells you.
- **The likely line that matters most:** in the book's examples, human review is the largest cost of doing the work, but let your own sensitivity table decide. If it is review minutes, ask an accountant in your next interview how long checking one month's close for a shop of that size takes.

## What the supporting links teach

### [32.3 The model is the biggest bill](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/choosing-the-foundation/the-model-is-the-biggest-bill/)

- For most AI workers, model calls and human review cost far more than infrastructure. Arguing over hosting is like a delivery company arguing over software while fuel is its real cost.
- Example month for one worker: 300 assignments, about 10 model calls each, 12,000 input and 1,000 output tokens per call. A person checks 10% of the work for 3 minutes each at $12 an hour (prices dated 29 November 2026).
- The total variable cost is $55.71. Model calls come to $31.71 ($9.95 for the work, $21.76 for learning), runtime to $4.80 (9%), database, tools and monitoring to $1.20, and human review to $18.00, more than the model calls for the work and the largest cost of doing the work.
- Every percent of work that is done right without a person saves real money. The levers you control are model choice and how much you review.
- One model family puts a floor under your largest controllable cost: a competitor that sends routine steps to an economy model at a third of the price has a lower floor than yours, for every worker, every month.
- Its rule: "Find the biggest line before you choose a foundation."

### [32.4 Price your own worker](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/choosing-the-foundation/price-your-own-worker/)

- The method has four steps. (1) Describe the workload from real runs: assignments, calls per assignment, input and output tokens per call. (2) Count the tokens: assignments × calls × tokens per call, input and output separately. (3) Price each kind of work on its own model, and price learning separately. (4) Add runtime, database and tools and human review, then subtract the total from earnings to get the **contribution**.
- Prices are per million tokens, with input and output priced separately, and they change often, so record the date you checked them and check again before you use them.
- Worked numbers: 300 × 10 × 12,000 = 36 million input tokens a month. On a $100 earning, contribution ranges from $44.30 to $70.07 depending on the setup.
- The model you choose moves cost much more than the runtime: the same Claude models on a cheaper runtime gain only $4.00 a month.
- A cheaper model is only a saving after it passes your quality tests.

### [37.1 Contribution, not profit](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-economics-of-digital-ftes/contribution-not-profit/)

- **Contribution I** = revenue minus the variable cost of *doing the work*. **Contribution II** = Contribution I minus the cost of *learning*. Operating profit is a company-level number: the sum of every worker's Contribution II minus fixed costs and depreciation.
- Variable costs (model calls, runtime, usage-based storage, per-call tools, review time paid per piece of work) count against a worker. Fixed costs (salaries, building the platform, base subscriptions) do not.
- Sort costs by how they behave, not by their names. A reviewer paid per invoice is a variable cost, while a salaried review team is a fixed cost.
- Spreading fixed costs over each worker makes every worker look unprofitable when there are only a few, and leads to wrong decisions.
- Example: revenue $100, doing-the-work costs $27.94 (people reviewing $18.00, the largest), Contribution I $72.06.
- Common mistakes: fixed costs in a worker's statement, learning mixed with doing the work, and a cost counted twice.

### [The numbers and the risks](https://agentfactory.panaversity.org/from-skills-to-income/the-numbers-and-the-risks/)

- An illustrative bookkeeping firm charges $500 per store per month with about $30 of AI and hosting cost, so each store contributes $470. With $13,500 of fixed costs a month, it breaks even at about 29 stores.
- One accountant with about 120 productive review hours a month can support roughly 60 stores, so review capacity limits growth.
- Its 94% gross margin looks good only because the review hours are hidden in the founders' pay. Plan on services-firm margins and treat anything better as a reward.
- The risks it names: prices follow costs down (answer: sell the checked, signed result and price per outcome), billing by the hour (answer: fixed prices per deliverable or per month from the first client), liability, errors that reach the client, client data reaching another client, and model vendors moving in.
- Its main point: preparing the work became cheap, but being responsible for it did not. That is why review time and accountability belong in the price.

## Testing targets and what graders check

- **Testing targets:** the cost model's tests pass, including a negative contribution when the price is below cost, and every assumption is labelled measured, quoted or guessed.
- **Step checklist:** `venture/toolkit/cost-model/` has `SPEC.md`, `model.ts` and passing tests. `first-price.md` sets a price per result from what interviewees spend today, with interview IDs. Every assumption is labelled measured, quoted by an interviewee, or guessed. The line that matters most is named, with how you will test it.
- **Standard items:** your fork is synced. The work is committed in `venture/`, with notes in `step-13-price-it-before-you-build/NOTES.md`. No secrets, personal details or customer data are committed. `NOTES.md` starts with your "Done when" sentence and records what you did, your Gilsdorf grades with evidence, and what you would do differently. It ends with three Reflection lines (what you learned, what was hard and how you got past it, what you will learn next on your own). The work is tagged `step-13-done` and pushed. Do not open a pull request to the academy repo.
- **No tenant isolation or defence item:** there is no product yet. But step 15's Idea gate has a part called "A price that could leave a margin", which this step provides: a first price, based on what buyers spend today, that leaves a positive contribution in the cost model.
- **Evidence rule:** a "quoted" number has to come from a real interview. A made-up quote or interview fails the step outright.

## Mistakes to avoid

- **Setting the price by feel or as cost plus a markup.** Base it on what buyers spend today, and cite the interview IDs.
- **Hiding a guess.** A guessed number labelled "measured", or a "quoted" number with no interview ID, defeats the purpose of the labels.
- **Leaving out or shrinking review minutes.** Review is often the largest single line, and the responsibility for the work does not get cheaper as the AI does.
- **Putting fixed costs (salaries, building the platform) or learning costs into Contribution I,** or counting a cost twice.
- **Charging per seat or per hour.** Speed gains then cut your revenue. Charge per result, with a fixed price per deliverable or per month.
- **Letting the tests slip:** code written before the failing tests, Claude changing your `SPEC.md`, prices scattered through the code, or a model that hides a loss instead of showing a negative contribution.
- **Trusting the domain expert role on billing as if it were evidence,** or counting a cheaper model as a saving before it passes quality tests.
- **Putting real names, contact details or customer data in the repo.** Interview notes are anonymized and referred to by ID.

## How it connects

**Builds on:** step 3 (write the spec and failing tests before code; Claude writes code to pass them), step 6 (the eval report's measured tokens per item), `venture/docs/problem.md` from the Idea steps, step 12 (interview files with IDs, at least five interviews), `venture/CLAUDE.md` and `venture/docs/decision-log.md`. · **Sets up:** step 14 (the prototype as a prop), step 15 (the Idea gate's "a price that could leave a margin"), step 16 (`foundation-memo.md` prices your job mix from `venture/toolkit/cost-model/` on each foundation), step 18 (`docs/cost-report.md` compares 50 made-up jobs with the cost model), and step 35 (real numbers replace the guesses).

## Check yourself

1. Your sensitivity table shows that halving accountant review minutes raises Contribution I far more than halving tokens does. What do you do next, and why not start by switching to a cheaper model?

<details><summary>Answer</summary>

Review minutes are your line that matters most, so your next interview should test them. Ask an accountant how long checking one month's close actually takes, and find out which work truly needs a person. A cheaper model affects a smaller line, and it only counts as a saving after it passes quality tests. Work on the biggest line first.

</details>

2. An interviewee says she pays a bookkeeper a fixed monthly fee. Why base your price on that rather than on your cost plus a markup?

<details><summary>Answer</summary>

What she pays today is what the result is worth to her, and it is the number she will compare your price against. A cost-plus price follows your costs, which will fall, so it gives away value, and you also invite the risk that prices follow costs down. If your cost is above what buyers already pay, there is no business, and this step exists to find that out now.

</details>

3. Why must one test show a negative contribution when the price is below cost? What bug would it catch?

<details><summary>Answer</summary>

The model's job is to tell you when a price loses money. The test catches a sign error, a contribution clamped to zero, or a missing cost part that hides a loss. Without it, a broken model could make a losing price look safe.

</details>

4. Your co-founder suggests adding a share of the founders' salaries and the cost of building the platform to the per-customer cost. Does that belong in Contribution I?

<details><summary>Answer</summary>

No. Those are fixed costs: they do not grow when one more customer arrives. Spreading them over a few early customers makes every customer look unprofitable and leads to wrong decisions. They belong at company level, where all the contributions must cover them.

</details>

5. Your guessed review minutes turn out to be the line that matters most. What does that tell you about your business, and what changes in your plan?

<details><summary>Answer</summary>

It means the business currently rests on a guess. Your next interview has to test that number with a qualified person, and you should note in `first-price.md` how you will test it. Later steps (16, 18 and 35) replace guesses like this with measurements. Until then, check whether the price still leaves a margin if the guess is wrong, which is the investor's question in the co-founder talk.

</details>

6. Why does the model keep every price in one object with the date you read it?

<details><summary>Answer</summary>

Model prices change often. With all prices in one place, you update them once and every scenario changes with them. The date shows when a number is out of date, and step 16 can then reprice the same job mix with today's prices.

</details>
