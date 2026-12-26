# Bootcamp feedback: step 19

Claude logs what happened; "What I learned" was worked out together and approved by me.

| Date | What happened | What I learned | Suggestion for the bootcamp |
| --- | --- | --- | --- |
| 2026-12-10 | I was away for a few hours and asked to start step 19 if possible, while steps 17 and 18 were still open. Claude read the step, checked what it needs from 17 and 18 (the slice is still my pick; step 18 is not started), read Cloudflare's Workflows, Queues, schedules and `cf` config pages, book lesson 34.5 and the SSoR repo that day, and wrote `start-review.md`: the problem, ten checked facts, my main decision as an empty table (no pick shown), eight smaller choices with Claude's picks, and 16 failure tests in plain words. No code and no change to `venture/`. The biggest finding: the README's process ID `company:<companyId>:close:<yyyy-mm>` has colons, which Cloudflare rejects, and an ID only blocks a second start for 3 to 7 days. | Check the platform's rules before the design. Cloudflare refused the colons in our ID. | The step README's process ID uses colons, which Workflow instance IDs don't allow (`^[a-zA-Z0-9_][a-zA-Z0-9-_]*$`); book lesson 34.5 already says so. The README could use `company-<companyId>-close-<yyyy-mm>` and say that the Neon process record is the lasting guard after retention. |
| 2026-12-13 | The step was built and one made-up month was run on the Neon dev branch. Before the run, the Neon console showed that step 18's "dev branch" runs had gone to the production branch, because nobody had checked which branch the connection string belonged to. The run found three things that 490 tests had not: the payables list is out of date once a bill is posted, signing takes 79 seconds with nothing on the screen, and the page made for the run refused my first click. | Check which database you're on before writing. Step 18's dev runs went to production. Run the whole thing early. One month showed three problems that 490 tests hadn't. | Three small ones. Have the run print the Neon branch's name before it writes anything. Use an ID that Cloudflare accepts, since `company:<companyId>:close:<yyyy-mm>` has colons. The checklist asks for a score "out of ten", but the step has twelve practice questions. |

## Assumed by Claude (10 December 2026, 15:47 UTC)

- The "Suggestion for the bootcamp" cell is Claude's wording, confirmed by me, 26 December 2026.
- "If possible" meant: prepare what doesn't depend on step 17 or 18, and write no code.
