# Step 16 notes

**Done when**, by 19 December 2026:

1. the worker that answers 'parts and materials last month' runs in venture/product/ on Pi Durable, the Agents SDK, and Managed Agents, each one killed mid-run with what happened written in NOTES;
2. the economy model is scored on 10 golden questions with its cost per job;
3. and foundation-memo.md picks one foundation, priced with my step 13 numbers, and says what would change it.

*Layout only, at my request on 12 December 2026: my 7 December sentence split at its own semicolons, with the date moved to the top; words unchanged.*

**Where it runs:** only one place, a dev test Worker, `ledger-desk-dev`, at https://ledger-desk-dev.mr-junaid-ca.workers.dev (deployed with `cf` on 10 December 2026; every route answers 404; `venture/product/evidence/cf-deploy-2026-12-10.txt`). There is no staging or production Worker yet: the product isn't built, and SUBMITTING.md section 5 asks for those later.

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## Where the step stands (updated 8 December 2026, 10:09 UTC)

Started 7 December 2026 at 21:44 UTC. Built and measured on 8 December 2026; see "What I did" below. No `step-16-done` tag until `step-15-done` exists (my guard from step 12).

*Update (12 December 2026):* `step-15-done` was tagged on 11 December 2026, so the guard is cleared. I confirmed the `cf` port section below on 12 December.

*Update (25 December 2026, from the repo's files; the lines above and below are kept as they were written):*

- **Where it runs** is out of date. A staging and a production Worker have existed since step 20: `ledger-desk-staging` and `ledger-desk-prod` ([step 20 NOTES](../step-20-the-customer-door/NOTES.md), line 7).
- **The Agents SDK worker** built here was removed in step 20 (`venture/docs/decision-log.md`, 14 December 2026, "remove `@openai/agents`"). Its kill evidence stays in `venture/product/evidence/live-kill-sdk.txt`.
- **Which clock the guard counts by** was never decided and no longer matters: `step-15-done` was tagged on 11 December 2026.
- **Still not done yet:** the retake of step 00 tests 1, 2 and 4, set for 13 December 2026, and the effort-level test left from step 6 (`venture/docs/learn-next-tracker.md`, rows 06 and 16). Managed Agents is still not killed live.
- **The two "what would change it" checks in the memo** (steps 29 and 38): Claude found no line in those steps' notes that records either result. Listed as missing, not as passed.

## Facts for my deviation paragraph (the paragraph is mine to write)

- Step 16's prerequisite is "Step 15, with a decision to proceed or to start as a service first". Step 15 has no decision yet: its exit is chosen by 19 December 2026 (step 15 `NOTES.md`). I chose on 7 December 2026 at 06:16 UTC to build step 16 in parallel, with two guards (`venture/docs/decision-log.md`, step 12 section): each day's outreach is done before any build work, and `step-16-done` is tagged only after `step-15-done` exists.
- The guard's trigger is fewer than 40 first messages on a weekday from 7 to 11 December. Monday 7 December: 39 sent by 18:00 UTC; at 21:37 UTC the approved batch of 44 was moved from Tuesday to that night, and at 21:39 UTC the step 12 tracker (`venture/evidence/discovery-tracker.csv`) showed 83 rows sent with first_sent_date 2026-12-07. The guard was met for 7 December. On 8 December 2026 at 03:57 UTC I said build work may go ahead that day ("what ever see 80 are done so we are ok for today"); which clock the guard counts by for 9 to 11 December (Pakistan date or the tracker's date) is not decided yet.
- Step 00 tests 1, 2 and 4 must be retaken before this step (README, Prerequisites). On 3 December 2026 test 2 failed and tests 1 and 4 were not taken (step 00 `NOTES.md`).
- Step 6 left "effort level update testing" open until step 16. Step 16 scored Haiku 5.5 at its default effort only, so it is still open (`venture/docs/learn-next-tracker.md`).
- The checklist asks for `venture/product/CLAUDE.md` to pin the versions and point to the Pi docs. By my rule (8 December 2026, 04:15 UTC) all of that is in `venture/product/AGENTS.md`, and `CLAUDE.md` is only `@AGENTS.md`, which loads it for Claude Code.
- The step asks the learner to write the spec. Claude drafted `venture/product/spec.md` and I confirmed it ("read full spec confirmed", 03:56 UTC) before any worker code.
- Managed Agents was killed only in the recorded test (against a test double of Anthropic's servers), not live. Pi and the SDK were killed live.

## Deviations (8 December 2026, 10:21 UTC, from the facts above; confirmed by me at 10:48 UTC)

I started step 16 on 7 December 2026, before step 15's gate has an exit (it is chosen by 19 December), which the step's prerequisites ask for first. I chose that on 7 December at 06:16 UTC ("so we continue 12 keep working and won't pause building") with two guards: each day's outreach is done before any build work, and `step-16-done` is tagged only after `step-15-done` exists; outreach was done first on 7 and 8 December (80 first messages on the tracker), and which clock the guard uses for 9 to 11 December is not decided yet. I have not retaken step 00 tests 1, 2 and 4; I will on 13 December 2026. The step asks me to write the spec: Claude drafted `venture/product/spec.md` and I confirmed it at 03:56 UTC, and the spec and its 23 failing tests were committed before any worker code (9a625fa). I built Managed Agents hands-on, beyond the price-only comparison the step asks for, but it was killed only in the recorded test against a test double of Anthropic's servers, not live; Pi Durable and the Agents SDK were killed live on my Mac. The versions and the instruction to read the Pi docs are in `venture/product/AGENTS.md`, with `CLAUDE.md` only importing it, because, in my words at 04:15 UTC, "this way it works for all agents and agents.md is open standard". The effort-level test left open from step 6 was not run here: Haiku 5.5 was scored at its default effort only.

## My first pick for the foundation (my words, 7 December 2026, 22:42 UTC)

"We can build with all 3, understand the reasoning and then decide. Feels like Claude Managed is quickest; need to test and understand Pi, this will be first hands-on; and Agents SDK I know well. Then we decide between these 2."

**My bet before any build** (7 December 2026, 22:44 UTC): "c but I am biased, don't know about b" (c = OpenAI Agents SDK, b = Pi Durable).

**The worker's one question:** "What did we spend on parts and materials last month?" for a made-up HVAC firm (Claude's pick, accepted by me at 22:44 UTC: "your pick is fine").

## Step 00 tests 1, 2 and 4 (my words, 7 December 2026, 22:42 UTC)

"I know all and will pass those checks later so they're documented." When (22:44 UTC): "anytime in future". Date set on 8 December 2026, 03:14 UTC: "say 13 dec for 00" (13 December 2026).

## Things that could go wrong (my words, 7 December 2026, 22:42 UTC)

1. What can went wrong is I pick Agents SDK biasedly without understanding Pi first.
2. We skip Managed Agents hands-on thinking it's too slow or costly to try, so we price it from rates alone and miss that it is the quickest to run; or thinking it's Claude-only lock-in, so we dismiss it without numbers. (Endings picked by me on 8 December 2026, 03:52 UTC, "a and b", from Claude's frames.)
3. Live runs blow past the $5 spending cap. (Picked by me on 8 December 2026, 03:52 UTC, from Claude's frames.)

## Middle review answers (my words, 8 December 2026, 04:15 UTC)

Q1. What makes the kill dangerous once the worker records an expense?
"The kill test calls tools so it can run in a loop calling again and again."

Q2. Does the Agents SDK failing the kill test rule it out?
"Yes we are deciding harness for model so failing one will be downgraded."

Also: all rules go in AGENTS.md, and CLAUDE.md only holds `@AGENTS.md`, "so it works for all agents and AGENTS.md is an open standard". Done in venture/product/ at 04:15 UTC.

Golden questions (venture/product/evals/golden/cases.jsonl, drafted by Claude): "10 checks look ok" (my words, 8 December 2026, 04:36 UTC).

## What happened when each one was killed mid-run (from the evidence files, 8 December 2026, 08:06 UTC)

- **Pi Durable:** recorded test passed. Live on my Mac (04:44 UTC): killed after get_spend answered and before the reply; after the restart the same request finished the stored run, one answer ($8,546.52, 13 lines), the tool ran once (`venture/product/evidence/live-kill-pi.txt`).
- **OpenAI Agents SDK:** recorded test failed, as expected. Live (07:52 UTC): the run was lost; the same request after the restart ran the whole job again and was billed again; get_spend ran twice for one question (`live-kill-sdk.txt`).
- **Claude Managed Agents:** recorded test passed against a test double of Anthropic's servers: the session finished on Anthropic's side while our worker was dead, and the restarted worker read the answer from the session history. Not killed live (`kill-records.md`).

## What I did

- Wrote my Done when and first pick (the OpenAI Agents SDK) before seeing Claude's pick; confirmed the spec Claude drafted (03:56 UTC) and the 10 golden questions (04:36 UTC).
- Committed the spec and 23 failing tests before any worker code (9a625fa, 04:19 UTC).
- Built the same read-only worker three times in `venture/product/`: Pi Durable on Cloudflare (5 of 5 tests), the OpenAI Agents SDK (4 of 5; it loses the run when killed, as the step expects) and Claude Managed Agents (5 of 5 against a recorded test double). Broke each guard on purpose and saw its test fail (`evidence/broken-guards-*.txt`).
- Ran all three live on my Mac on Claude Sonnet 5.5 (9 of 9 right), killed Pi and the SDK live mid-run, and scored the economy model (Haiku 5.5) on the 10 golden questions twice. About $0.13 spent in all.
- Wrote `foundation-memo.md` priced with step 13's numbers; picked Pi Durable (card 08:28 UTC, words 09:26 UTC), with what would change it at steps 29 and 38.
- Codex review (09:51 UTC). Fixed: the spec's confirmation label, three golden checks made stricter and tried on 14 good and bad answers, the eval's spend cap described honestly; eval run again with cache-write costs.

## Ported to the Cloudflare CLI (`cf`), 10 December 2026 (about 15:45 UTC; confirmed by me on 12 December 2026)

Cloudflare made `cf` 1.0 its recommended CLI on 8 December 2026, and the academy's step 16 prompt now asks for it with a typed `cloudflare.config.ts`. There is no `step-16-done` tag yet, so the port will be in the tagged snapshot.

- **What changed in `venture/product/`:**
  - `cf` 1.0.0 is a dev dependency.
  - `cloudflare.config.ts` replaces `wrangler.jsonc`, which is deleted.
  - `npm run dev` is `cf dev`.
  - `.cloudflare/` is git-ignored.
  - `tsconfig.json` type-checks the new config.
  - The "wrangler dev" comments in `.dev.vars.example`, `src/index.ts`, `src/env.d.ts` and `evals/` now say `cf dev`.
  - The pinned versions are unchanged (`agents` 0.35, Pi 1.8, `@openai/agents` 0.23, Vitest 4.1).
- **Wrangler stays** (4.171.1): `cf` builds through it, and `check:golden` and `scripts/managed-setup.ts` still use `.wrangler/tmp` as a scratch folder.
- **What `cf migrate` did:** it flagged no required work. The four Durable Objects (`PiWorker`, `SdkWorker`, `ManagedWorker`, `FakeManagedAgents`; migration tags v1 and v2) became `exports.durableObject({ storage: "sqlite" })`, and `observability` carried over. It suggested `ctx.exports` instead of the four `env` bindings; Claude kept the bindings, so `src/` and the tests didn't change.
- **The tests now read `cloudflare.config.ts`.** `vitest.config.ts` uses `cloudflareTest({ config: true })`, an option the installed `@cloudflare/vitest-plugin` 1.10.4 has; Cloudflare's migrate page doesn't mention it. To prove the tests really read the new file, Claude removed the `FAKE_MANAGED_AGENTS` binding: 6 tests failed. Restored, they were back to the run before the port.
- **Checks** (`evidence/cf-port-2026-12-10.txt`):
  - Typecheck passes.
  - `npm test`: 23 passed, 1 failed, the same as before the port and as `evidence/mac-test-run.txt` on 8 December. The failure is the deliberate one ("OpenAI Agents SDK > 3. survives being killed").
  - `check:golden` passes ("All as expected").
  - `npx cf build` passes.
  - `npx cf deploy --prebuilt --dry-run` uploads nothing and lists the four Durable Object bindings (8.9 MB, 1.6 MB gzipped).
  - `npx cf dev` started on my Mac with `.dev.vars`; `/live/usage` answered for Pi, the SDK and Managed Agents with no model call.
- **Ran with `--force`**, as in step 5: other threads had uncommitted work in the repo.
- **Not done in the port itself:** no paid eval and no live run.
- **Deployed afterwards, at my request** ("Deploy it now", 10 December 2026, 17:07 UTC; `evidence/cf-deploy-2026-12-10.txt`):
  - I approved `cf`'s own sign-in in my browser. It is the same Cloudflare account Wrangler uses, and no Worker named `ledger-desk-dev` existed there before.
  - `npx cf deploy --prebuilt` created the Worker and its four Durable Object classes, on the Workers Free plan.
  - No secret went up: `cf workers secrets list` shows none, and `.dev.vars` stays on the Mac.
  - Every route at the workers.dev address answers 404, because `LIVE_RUNS` isn't set there. No conversation is started and no model is called.
  - It is still live. To delete it, run `npx cf workers delete ledger-desk-dev` from `venture/product`; that is my call to make.
- **Local state moved.** `cf dev` keeps its local Durable Object state in `.cloudflare/state`, not `.wrangler/state`, so conversations stored locally on 8 December under Wrangler are not seen by `cf dev`. They are still in `.wrangler/state`, which nothing deletes.

## What became of my two triggers (added 28 December 2026, Pakistan time)

My choice of Pi Durable came with two things that would change it. Neither has been tested in the form I wrote.

| Trigger | What there is | Result |
| --- | --- | --- |
| Pi resumes fewer than 7 of 10 killed runs at step 29 | No file of step 29 records ten killed runs. Killing was tested elsewhere: a kill after an entry was posted ([step 18](../step-18-build-the-durable-worker/NOTES.md)), and a post cut off in three ways ([step 19](../step-19-workers-delegate-workflows-execute/NOTES.md)). In each the entry was in the books once or not at all | **Not measured.** No count out of ten exists |
| A Pi tool can't stream a chart into Claude after 3 days at step 38 | The screens and charts of [step 38](../step-38-generative-ui/NOTES.md) opened in Claude and ChatGPT. They are MCP Apps screens that the app draws from a finished answer | **The question changed.** No chart was streamed, and nobody tried to |

So Pi stays because nothing has spoken against it, not because it passed the ten kills. The `ledger-desk-dev` Worker from the port is still there and still answers 404 on every address tried.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| Three foundations run live, two killed mid-run, and the economy model scored twice | about $0.13 | this step's `NOTES.md`: "About $0.13 spent in all" |
| **Recorded in all** | **about $0.13** | The row above |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Gilsdorf grades (graded by Claude, 8 December 2026, 10:08 UTC, read and confirmed by me at 10:48 UTC, against SUBMITTING.md section 9)

| Part | Grade | Evidence |
| --- | --- | --- |
| Real evidence (2) | 1.75 | `evidence/live-runs.jsonl`, `live-kill-pi.txt`, `live-kill-sdk.txt`, `economy-eval-2.json`; Managed Agents killed only in the recorded test |
| Builds what the step asks (2) | 2 | three workers; memo priced per foundation on step 13's job mix as well as one question × 400 (10:12 UTC) |
| Tested and measured (2) | 1.75 | 24 tests, broken guards, `golden-asserts-check-2.txt`, eval run 2; one run per question is not a rate |
| Honest reasoning (1) | 0.75 | memo's argument against, corrected claims; my 04:15 answer on the kill is now in the reason, but the stars and caching still carry most of it |
| Safety, isolation, privacy, spend (2) | 2 | key only in git-ignored `.dev.vars`, live endpoint off by default, spend caps, about $0.13 spent; the idle Managed agent and environment are not billed (pricing page read 10:18 UTC) |
| NOTES in my own words (1) | 0.75 | interview, reflection and what I would do differently in my words (the last picked from Claude's options); the deviation paragraph drafted by Claude at my request |
| **Total** | **9 of 10** | Codex graded lower, before the fixes |

## What I would do differently (8 December 2026, 10:45 UTC: I joined options a and b)

Next time I would run the live kill on every foundation, including Managed Agents, before writing the memo, because in this step one of the three rests on a recorded test only. And I would try each eval check on bad answers before running the eval, because in this step Codex found three checks that passed wrong answers.

## Practice questions (8 December 2026, 03:41 UTC)

Practice: 10 of 10

Answered on my own, without AI. Score: 10 out of 10. Misses: none (all ten are Domain 4). Scored by Claude from the answer key's letters only.

## Co-founder interview (my words, 8 December 2026, 09:48 UTC)

1. **The problem the foundation choice solves:** "In layer 1 of Universal AI App reaches customers two ways, as a standalone AI Worker and as an interactive connector and apps inside Claude and ChatGPT. The foundation we choose here runs both so we run experiment and decide the best agent harness."
2. **Who has it:** "It is our problem as we are building the solutions here. For owner and reviewer what matters is output and reliability."
3. **Why me:** "As a solo founder it falls under my job tasks to build responsibly the universal AI app agent harness."
   Rewritten (my words, 10:17 UTC, from Claude's frame, and "you've" changed to "I've" at my request at 10:45 UTC): "I'm suited because I've already has the raw material, the 4 years experience and the SDKs I've used, so I can ship reliably at pace that most founders can't."
4. **What I don't know yet:** "I have been building AI products for about 4 years, have used most of managed and open-source agents SDK. Still with Pi it is my first interaction so I will be comparing and evaluating it on each stage."
5. **What scares me:** "And Cloudflare build their agents SDK on many where Pi is one example for running durable object store so this needs careful review. What if they drop Pi or don't maintain it well"

## Assumed by Claude

- (28 December 2026, Pakistan time) "No file records it" comes from searching the notes and evidence of steps 18, 19, 29, 35 and 38 for the words, not from running anything.
- 25 December 2026: that "no staging or production Worker yet" was true on 12 December and is settled by step 20's two Workers; Claude read the addresses in step 20's notes and did not call them today.
- 25 December 2026: that the learn-next tracker is current for the step 00 retake and the effort-level test. I was not asked whether either has been done since.

## Reflection (my words, 8 December 2026, 09:48 UTC)

- **What I learned:** I have learned about Pi agent harness and how Cloudflare Durable Objects support it. The live experiment proved that it is better than agents SDK and cheaper than managed Claude agents platform.
- **What was hard and how I got past it:** The start was a bit stiff as I had to open up for a new package for agents when I know others well. Once I decided to run experience I was past this hesitation.
- **What I will learn next:** How good is Pi harness with Durable Objects in real for real products; we will know this by Dec 24 as we build step 29.
