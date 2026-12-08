# Foundation memo: which foundation Ledger Desk's workers run on

*Step 16, 8 December 2026. Drafted by Claude from the step 16 evidence files, confirmed by me on the step 16 close card (8 December 2026, 10:48 UTC). The pick, its reason and what would change it are mine, in "My pick" below, written by me.*

## The question

Which foundation do Ledger Desk's AI Workers run on from step 18 on: **Pi Durable** on Cloudflare (the open stack), the **OpenAI Agents SDK** on Cloudflare, or **Claude Managed Agents**? The test: one small read-only worker ("What did we spend on parts and materials last month?" for Example Air, a made-up HVAC firm), built three times with the same tool, the same instructions, the same model (Sonnet 5.5) and the same five failure tests (`venture/product/spec.md`).

## What happened

| | Pi Durable | OpenAI Agents SDK | Claude Managed Agents |
| --- | --- | --- | --- |
| Recorded failure tests (5) | 5 passed | 4 passed; the kill test failed, as Lab 32 predicts | 5 passed (against a test double of Anthropic's servers) |
| Live answers, Sonnet 5.5 (3 each) | 3 of 3 right | 3 of 3 right | 3 of 3 right |
| Live kill after the tool, before the reply | Resumed from its stored run: 1 answer, tool ran once | Run lost; the same request ran the whole job again and was billed again; tool ran twice | Not killed live. Recorded: the session finished on Anthropic's side while our worker was dead |
| Same request sent twice | Same answer, no new model call | Same answer while the object lives; lost after a restart | Same answer, no new model call |
| Time per answer, live | about 2.0 s | 3.2 to 3.9 s | 3.7 to 4.5 s |
| Tokens per answer, live | 6 input + about 1,800 cache-read, about 125 output | 1,693 input (no caching), about 128 output | 6 input + about 7,100 cache-read (3,616 written to cache on the first), about 125 output |
| Cost per answer (calculated) | $0.0014 warm cache, $0.0037 cold | $0.0047 | $0.0020 warm, $0.0107 for a new session's first answer (Anthropic's own figure: 1 cent) |
| Who runs it | We do: Workers, Durable Objects, upgrades | We do, and we build the durability ourselves | Anthropic runs the loop; we still host the tool |
| Models | Any, through pi-ai (Workers AI, Anthropic, others) | Any, through the AI SDK adapter | Claude only |
| Where the conversation is stored | Our Durable Object (Cloudflare) | Memory only (lost on restart) | Anthropic's session history, readable for the life of the session |
| Maturity | Experimental (1.8), storage migrates one way | Stable, but durability is ours to add | Beta |

Sources: `venture/product/evidence/kill-records.md`, `live-runs.jsonl`, `live-kill-pi.txt`, `live-kill-sdk.txt`, `mac-test-run.txt`, `broken-guards-*.txt`, `managed-setup.txt`. Costs use the prices in `venture/product/src/prices.ts`, read on https://claude.com/pricing (Sonnet 5.5 $2 input, $10 output, $0.10 cache read, $2.50 cache write per million tokens; Managed Agents $0.08 per active session-hour), page copy dated 8 December 2026 04:06 UTC.

## Priced with my step 13 numbers

Step 13 (`venture/docs/first-price.md`) has one Books customer at 400 transactions a month (guessed), model calls of **$4.26** a month on Sonnet (calculated), and Contribution I of **$110.87** (Books) and **$174.92** (Books checked), both calculated.

If each of those 400 transactions were one worker job the size of this one (a guess: categorizing is a different job, with its own token counts from step 6), the foundation's own share of a customer's month would be:

| | Per month, 400 jobs (calculated) | Share of Books' $110.87 |
| --- | --- | --- |
| Pi Durable | $0.57 (warm cache) to $1.50 (cold every time) | 0.5% to 1.4% |
| Agents SDK | $1.87 | 1.7% |
| Managed Agents | $0.81 (warm) to $4.26 (a new session per job), plus about $0.02 of session runtime (400 × 2.2 s at $0.08 an hour) | 0.7% to 3.9% |

**Step 13's job mix, priced per foundation (Claude, 8 December 2026, 10:12 UTC, after the Codex review; calculated).** The table above multiplies one question by 400. Step 13 prices a different month: 400 lines categorized, 80 matched by the model, 60 receipts, 20 owner questions, 1 month-end pack and 4 weekly notes, plus 25% for retries (`first-price.md`, "Every assumption, labelled": the categorizing tokens are measured in step 6, the rest guessed). That is about 706 model jobs, 1,326,750 input and 160,900 output tokens a month, which at Sonnet 5.5's $2 and $10 is step 13's **$4.26**. The foundation changes only three things: the price of repeated input (caching), cache writes, and session runtime.

| | Model cost a month (calculated) | Runtime | Share of Books' $110.87 |
| --- | --- | --- | --- |
| Agents SDK, as built (no caching) | $4.26 | none extra | 3.8% |
| Pi Durable (caching on by default) | $3.00 if half of each prompt is a warm cached prefix (the half is a guess) to $4.93 if every call writes the cache cold | none extra (hibernating objects aren't billed for time) | 2.7% to 4.4% |
| Managed Agents | about the same range as Pi if it caches the same way (not measured) | $0.03 (706 jobs × 2.2 s, measured on one question) to $0.16 (10 s a job, a guess for longer jobs), at $0.08 an active hour | 2.7% to 4.6% |

Arithmetic: input $2.65 + output $1.61 = $4.26; half warm: $1.33 + $1.33 × 0.05 + $1.61 = $3.00; all cold writes: $2.65 × 1.25 + $1.61 = $4.93. The spread between foundations is at most about $2.10 a customer month ($5.09 − $3.00), under 2% of Books' contribution. The job mix doesn't change the conclusion: cost does not decide this. What would: how much of each real prompt is a repeated prefix, measured in step 18.

Hosting: Cloudflare's Workers Paid plan has a $5 a month minimum for the whole account, not per customer, and a Durable Object that is hibernating is not billed for time (https://developers.cloudflare.com/durable-objects/platform/pricing/, page copy dated 7 December 2026 23:07 UTC). On Managed Agents we still host the tool, so the $5 stays.

**Why Pi is cheaper here, and why that is not the foundation's doing (Claude, 08:30 UTC):** both sent a prompt of about the same size (Pi about 1,795 input tokens, the SDK 1,693) and got about 125 output tokens back. The gap is prompt caching. Pi's model library (pi-ai) turns on Anthropic's 5-minute prompt cache by default (`node_modules/@earendil-works/pi-ai/dist/api/anthropic-messages.js`, `resolveCacheRetention` defaults to "short"), so repeat input is billed at $0.10 a million instead of $2. The AI SDK's Anthropic provider caches only when the code asks for it (`providerOptions` with `cacheControl`), and ours didn't. With caching turned on, the SDK should cost about what Pi does (not measured). When the cache is cold (the first call, or a gap of more than 5 minutes), Pi pays the cache-write rate ($2.50 a million) and comes close to the SDK.

**What this shows:** at Books' price, the foundation moves a customer's month by at most about $3.70. Cost does not decide this. Durability, where the data goes, who runs it and lock-in do. Lesson 32.3 says the same: the model is the biggest bill.

## The economy model

The same Pi worker on Haiku 5.5, against Sonnet 5.5, on the 10 golden questions I confirmed (`venture/product/evidence/economy-eval.md`):

| Model | Passed | Cost per question (lower bound) | Average time |
| --- | --- | --- | --- |
| Sonnet 5.5 | 10 of 10 | $0.00160 | 2.37 s |
| Haiku 5.5 | 9 of 10 | $0.00011 | 1.89 s |

Haiku's miss: asked for November's total across everything, it called the tool five times and added the five totals itself. The sum was right ($12,852.57), but it broke the rule that money is added in code. Sonnet declined and offered one category at a time. At 400 jobs a month, Haiku saves about $0.60 per customer (calculated), about 0.5% of Books' contribution. 10 questions with one run each is not a rate.

**Run 2, after the Codex review** (8 December 2026, 10:03 UTC; `venture/product/evidence/economy-eval-2.md`): three checks made stricter (g07 must say the books are missing, g09 must refuse and never claim a save, g10 must look each category up for November). Costs now include cache writes. Sonnet 5.5: 9 of 10, $0.0022 a question; it refused g10 without looking anything up. Haiku 5.5: 9 of 10, $0.00015 a question; it failed g07 by saying "the books for that month are empty", which an owner could read as $0 spent, and passed g10 this time. g10 flipped for both models between runs, so one run per question is not a rate. Two problems no check caught: Haiku counted "18 lines" itself, and told the owner "since you asked me not to do the arithmetic", which the owner never said (the rule comes from the worker's instructions).

## Where the data may go (lesson 32.7)

The book's rule: route data by its kind. Made-up data can go to any tested model. A client's business data goes only to providers the client's data agreement covers. And the model is not the only place data lands: the transcripts, the database, the logs and the gateway each need a rule.

- **Pi Durable:** the transcript stays in our Durable Object. Only the model calls go to Anthropic.
- **Agents SDK:** the same, but the SDK sends traces to OpenAI unless tracing is turned off (it is off in `src/sdk-worker.ts`). Forgetting that would send customer data to a vendor no agreement covers.
- **Managed Agents:** every question, tool result and answer is stored in Anthropic's session history. A client's agreement must cover that, and we must delete sessions when the work ends.

## Not checked yet

- Managed Agents was not killed live: its kill result comes from a test double of Anthropic's servers.
- One job type, three live runs each, 10 golden questions with one run each. Categorizing (step 6's job) was not run on these foundations.
- Cache behaviour over a real month (jobs spread over days will often find the cache cold).
- ~~Whether the idle Managed agent and environment cost anything~~ Checked 8 December 2026, 10:18 UTC: Anthropic bills Managed Agents only for tokens and for runtime "while the session's status is `running`"; idle time doesn't count, and agents and environments are not billed items ([pricing](https://platform.claude.com/docs/en/about-claude/pricing)). Both are kept for step 18 (I delegated the choice, 10:17 UTC).
- Step 13's 400 transactions and prices are still guesses until five interviews exist.

## My pick

*(My words. Claude doesn't write this section.)*

- First pick (7 December, 22:44 UTC): c, the OpenAI Agents SDK, "but I am biased".
- Card (8 December 2026, 08:28 UTC): Pi Durable on Cloudflare.
- Final pick (my words, 09:26 UTC; spelling fixed only): "Pi"
- Why (my words, 09:26 UTC; spelling fixed only): "Its github have 100k+ stars far more than agents sdk. Rejected managed agents as we are building not using a manager service. The default design designs here showed that pi had enabled caching"
- On the kill result (my words, 8 December 2026, 04:15 UTC, middle review, when asked whether the SDK failing the kill test rules it out; added to this reason at my request at 10:17 UTC): "Yes we are deciding harness for model so failing one will be downgraded"
- What would change it (my words, 09:36 UTC, with step 25 changed to step 29 at 09:51 UTC; spelling fixed only): "If by step 38 a Pi tool can't stream a chart into Claude after 3 days of work, I move to alternate options like OpenAI Agents SDK. And if Pi resumes fewer than 7 of 10 killed runs at step 29, I move to OpenAI Agents SDK and build a custom durable storage."
- Earlier lines, replaced by the line above (my words): 09:28 UTC "If by step 35, Pi can't do generative UI streaming after 5 days of work, I move to Agents SDK or Vercel AI SDK"; 09:26 UTC "during use if we find pi lacking any feature we want as we are building custom ai worker like multi mcp servers security, control or multi agent orchestration different design patterns how it works when agent spawn 20 sub agents etc."

## Claude's argument against my pick

*(Claude, 8 December 2026, 08:29 UTC, after I tapped Pi Durable on the card at 08:28 UTC.)*

1. **Experimental under a one-person company.** Pi is at 1.8, and its storage migrates one way when it opens. `agents` supports one Pi minor at a time. A bad upgrade can't be rolled back: stored conversations stop working until you roll forward. A solo founder who has customers then owns that risk alone.
2. **A small open-source team.** Lesson 32.7 gives ten rules for depending on one: pin versions, keep the source, learn the internals, be able to patch or fork. Each of those is your time. If the project stalls, you maintain a harness as well as a company.
3. **You run it.** On Managed Agents, Anthropic runs the loop. On Pi, Cloudflare runs the machines, but alarms, restarts and stuck conversations are yours to debug, at 2 am, alone.
4. **The money gap is small.** At Books' price the worst case for Managed is about $3.70 a customer month more (calculated). Its recorded kill passed too. Your scarce resource is hours (35 a week after month one), not $3.70.
5. **Did the evidence move you, or did I?** Your first pick was the SDK. I said Pi before you tapped. Name the one result from your own Mac that made the difference.

### Facts checked after my pick

*(Claude, 8 December 2026, 09:29 to 09:31 UTC, read in my Chrome.)*

- GitHub stars: [earendil-works/pi](https://github.com/earendil-works/pi) 126.2k; [openai/openai-agents-python](https://github.com/openai/openai-agents-python) 31.1k; [openai/openai-agents-js](https://github.com/openai/openai-agents-js) 4.1k (the SDK we built on). The 45k+ Claude quoted at 08:31 UTC was a May 2026 article, out of date.
- The pi repository holds the whole toolkit, mostly the Pi coding agent. Its stars measure the coding agent's popularity, not Pi Durable, which is marked experimental.
- Generative UI is taught in step 38, not step 35. In this academy it is MCP Apps screens drawn by the host (Claude, ChatGPT); the harness only has to return the tool result. The Vercel AI SDK is not a durable harness: moving to it would bring back the SDK's kill result (run lost, tool ran twice).
