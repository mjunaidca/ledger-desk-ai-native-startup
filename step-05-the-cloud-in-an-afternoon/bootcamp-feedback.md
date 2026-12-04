# Step 5: bootcamp feedback

Claude logs what happened; Muhammad fills "What I noticed or learned".

| Date | What happened | What I noticed or learned | Suggestion for the bootcamp |
| --- | --- | --- | --- |
| 2026-12-03 | Step 5 planned in parallel with step 4: accounts and reading only, no repo files until step 4 was committed and tagged. | | |
| 2026-12-03 | The Neon login already held a shared work org on a paid plan. Muhammad chose a separate free org, `ledger-desk-academy`, for academy work only. His first try made a project inside his personal org (about 20 other projects sharing the free allowance); he then made the new org. | | The step could say "a new Neon organization", not only "an account made for this academy", and warn that a project inside an existing org shares its allowance. |
| 2026-12-03 | The fork sync mid-step added "Who decides" to AGENTS.md and a "Decision log" item to the step 5 checklist. | | |
| 2026-12-03 | Prompt 5 asks for each test to fail "by temporarily removing FORCE ROW LEVEL SECURITY", but prompt 4 creates a separate Worker role. Postgres applies RLS to a non-owner role whether or not FORCE is set, so those tests can't fail that way; and Neon's `neondb_owner` has BYPASSRLS, so tests as that role pass or fail for the wrong reason. Muhammad chose an owner role and a worker role, with tests as both. | | Say which role owns the table and which role the tests use, and that FORCE only changes the owner's view. |
| 2026-12-03 | The wall tests need a live database, but the step deletes it before the commit, so "tests pass on the tagged commit" can't be rerun. Muhammad chose a final run with SHA-256 checksums of every code file just before deleting Neon. | | Say how a learner proves the tests on the tagged commit after cleanup (a final run saved as evidence, or a database recreated for the check). |
| 2026-12-03 | Pasted commands picked up words from the instructions: ", then" left FORCE off in Neon, and a full stop broke `wrangler delete`. | | Put each command alone in its own code block, never inline with "then". |
| 2026-12-03 | Co-founder talk: the first thing to break at 1,000 shops is a plan limit (Workers Free requests a day, Neon Free CU-hours), not code; Muhammad's first guess was connections. | | The cost question could name the free-plan limits so the learner can compute it. |
| 2026-12-04 | Practice questions after the tag: 10/10 (eight Domain 4: 4.7 and 4.4). Q7 (4.7) was right but a guess. | | |
