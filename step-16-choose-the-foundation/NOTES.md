# Step 16 notes

**Done when, final** Done when the worker that answers 'parts and materials last month' runs in venture/product/ on Pi Durable, the Agents SDK, and Managed Agents, each one killed mid-run with what happened written in NOTES; the economy model is scored on 10 golden questions with its cost per job; and foundation-memo.md picks one foundation, priced with my step 13 numbers, and says what would change it, by 19 December 2026.

*Graded 8.5/10 by Claude: checkable part by part and can be met whatever the numbers say. Two things to know: building Managed Agents hands-on goes beyond the README (which asks only for its price) and adds about 2 hours; and 19 December is the same day step 15's exit is chosen, so the memo may be written before the gate is decided. It doesn't say the same tests must pass on every foundation (the README's testing target), which the spec will carry.*

**How we worked on this step:** Claude and I worked on it together as co-founders. I make the decisions; Claude researches, drafts, checks and argues against my picks. Sections marked "my words" are mine, with only spelling fixed. Everything else was worked out between us and written down by Claude.

## Where the step stands (Claude, 7 December 2026, 21:45 UTC)

Started 7 December 2026 at 21:44 UTC. Nothing built yet. No cloud resource created, no package installed, no code written.

## Facts for my deviation paragraph (listed by Claude; the paragraph is mine to write)

- Step 16's prerequisite is "Step 15, with a decision to proceed or to start as a service first". Step 15 has no decision yet: its exit is chosen by 19 December 2026 (step 15 `NOTES.md`). I chose on 7 December 2026 at 06:16 UTC to build step 16 in parallel, with two guards (`venture/docs/decision-log.md`, step 12 section): each day's outreach is done before any build work, and `step-16-done` is tagged only after `step-15-done` exists.
- The guard's trigger is fewer than 40 first messages on a weekday from 7 to 11 December. Monday 7 December: 39 sent by 18:00 UTC; at 21:37 UTC the approved batch of 44 was moved from Tuesday to that night, and at 21:39 UTC the step 12 tracker (`venture/evidence/discovery-tracker.csv`) showed 83 rows sent with first_sent_date 2026-12-07. The guard was met for 7 December. On 8 December 2026 at 03:57 UTC I said build work may go ahead that day ("what ever see 80 are done so we are ok for today", spelling fixed only); which clock the guard counts by for 9 to 11 December (Pakistan date or the tracker's date) is not decided yet.
- Step 00 tests 1, 2 and 4 must be retaken before this step (README, Prerequisites). On 3 December 2026 test 2 failed and tests 1 and 4 were not taken (step 00 `NOTES.md`).

## My first pick for the foundation (my words, 7 December 2026, 22:42 UTC; spelling fixed only)

"We can build with all 3, understand the reasoning and then decide. Feels like Claude Managed is quickest; need to test and understand Pi, this will be first hands-on; and Agents SDK I know well. Then we decide between these 2."

**My bet before any build** (7 December 2026, 22:44 UTC; spelling fixed only): "c but I am biased, don't know about b" (c = OpenAI Agents SDK, b = Pi Durable).

**The worker's one question:** "What did we spend on parts and materials last month?" for a made-up HVAC firm (Claude's pick, accepted by me at 22:44 UTC: "your pick is fine").

## Step 00 tests 1, 2 and 4 (my words, 7 December 2026, 22:42 UTC; spelling fixed only)

"I know all and will pass those checks later so they're documented." When (22:44 UTC): "anytime in future". Date set on 8 December 2026, 03:14 UTC: "say 13 dec for 00" (13 December 2026).

## Things that could go wrong (my words, 7 December 2026, 22:42 UTC; spelling fixed only)

1. What can went wrong is I pick Agents SDK biasedly without understanding Pi first.
2. We skip Managed Agents hands-on thinking it's too slow or costly to try, so we price it from rates alone and miss that it is the quickest to run; or thinking it's Claude-only lock-in, so we dismiss it without numbers. (Endings picked by me on 8 December 2026, 03:52 UTC, "a and b", from Claude's frames.)
3. Live runs blow past the $5 spending cap. (Picked by me on 8 December 2026, 03:52 UTC, from Claude's frames.)

## Middle review answers (my words, 8 December 2026, 04:15 UTC; spelling fixed only)

Q1. What makes the kill dangerous once the worker records an expense?
"The kill test calls tools so it can run in a loop calling again and again."

Q2. Does the Agents SDK failing the kill test rule it out?
"Yes we are deciding harness for model so failing one will be downgraded."

Also: all rules go in AGENTS.md, and CLAUDE.md only holds `@AGENTS.md`, "so it works for all agents and AGENTS.md is an open standard". Done in venture/product/ at 04:15 UTC.

## What I did

Not done yet.

## Practice questions (8 December 2026, 03:41 UTC)

Answered on my own, without AI. Score: 10 out of 10. Misses: none (all ten are Domain 4). Scored by Claude from the answer key's letters only.
