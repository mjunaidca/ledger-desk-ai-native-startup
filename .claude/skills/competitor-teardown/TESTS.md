# TESTS: competitor-teardown

Drafted by Claude from the eval runs on 2026-12-03; confirmed by me (the founder) on 2026-12-03, with the runs on my Mac below.

Evidence: every run's output and grading.json is in `step-04-agent-skills/evidence/eval-runs/`; the original workspaces are in the shared project folder: `step-04/competitor-teardown-workspace/` (every output, grading.json, benchmark) and `step-04/trigger-evals/` (trigger results). The eval cases themselves are in `evals/` next to this file, in the format `claude plugin eval` reads.
Raw pages saved 2026-12-03 in venture/evidence/competitors/ (see its README).

## Three real inputs

Real, public pricing pages, captured 2026-12-03 as condensed text (prices exact; no personal details). Each was run in a fresh session with the skill and without it, then graded against 9 checks.

| # | Input | What the skill should produce | Round 1 (v1) | Round 2 (v2) | Without the skill |
| --- | --- | --- | --- | --- | --- |
| 1 | Pilot pricing page (`evals/pilot-pricing-page`) | One-page brief; Core's "$0" flagged as unclear; no invented complaints; gap marked inferred | 7/8 | 9/9 | 5/9 |
| 2 | Bookkeeper360 pricing page | Same, and the 4.8/5 rating called the vendor's own claim | 7/8 | 9/9 | 5/9 |
| 3 | Bench pricing page | Same, and Bookkeeping Light picked for a small gift shop | 7/8 | 9/9 | 4/9 |

Round 1 used 8 checks; round 2 rewrote two of them and added one, so the totals differ.

**What the skill fixed:** without it, Claude wrote 1,000 to 1,400 words, didn't always mark its guesses, and had no "what this means for us" threat and test. **What it costs:** the runs without the skill gave wider strategy (for example, "a read-only product depends on someone keeping the books", which led to a decision-log entry).

## One request that should not trigger it

"How big is the market for bookkeeping services for US retail shops with under 10 employees? I need a TAM/SAM/SOM for my step 10 market slide."
Result: not loaded in any run (0 of 2, then 0 of 3). The other 9 near-misses (interview notes, our own pricing, a landing page, a job at Pilot, an email to Bench...) were also never loaded.

## Where the skill was missed, and the description I rewrote

**Missed:** in the trigger test (20 requests, run with `claude -p` in a fresh session), the first description was used on only **1 of 10** requests that should have used it. Example of a miss: "Can you size up Bench as a competitor for Ledger Desk? I saved their pricing page in venture/evidence/bench-pricing.txt"; Claude answered directly instead.

**Before (v2):** "Tears down one competitor of the founder's venture from its public pages ... Use whenever the founder shares a competitor's URL, saved page or pasted public text and asks to analyse, break down, compare against, size up or "tear down" that company..."

**After:** "Ledger Desk's required method for any analysis of a rival business. Load it BEFORE answering whenever the founder brings material from another company that sells bookkeeping, accounting, tax or AI finance help. That material can be a pasted pricing page, a plan list, a product launch, help docs, reviews from review sites or the app stores, or a file in venture/evidence. Use it for questions like: what do they sell and to whom, do they beat us, does this kill our idea, what do their customers complain about, where is our opening. Answering from memory breaks the venture's rules: every claim must cite its source, guesses must be marked, and no invented prices. This skill enforces those rules and saves a one-page brief. Skip it for market sizing, job hunting, emails to a company, interview notes and concept explainers."

How it was chosen: skill-creator's description loop tried 4 rewrites on 12 training requests and kept the one that scored best on 8 held-out requests (best: 5 of 8 held-out requests right, against 4 of 8 for the old description).
**Final trigger result:** with the new description (company names removed afterwards for the privacy checklist, then re-tested), used in 3 of 30 runs of the 10 should-use requests (before: 1 of 20 runs), and in 0 of 30 runs of the 10 should-not requests. Better, but in this container test it still missed most of the should-use requests. On my Mac the same description loaded on every should-use run (see the next section).

**Honest limit:** this trigger test runs the skill as a one-shot command in a container, which isn't how I use it. The runs on my Mac below are the deciding test.

## Trigger test on my Mac (40 requests, 3 runs each)

Drafted by Claude from the Mac runs; confirmed by me on 2026-12-03.

Run on 2026-12-03 on my Mac: Claude Code 2.1.334, model claude-opus-5-5, `python3 step-04-agent-skills/evidence/run-trigger-test.py 3`, the same 40 requests as the container test (20 per skill). Full table: `step-04-agent-skills/evidence/trigger-mac-3x.md`; logs in /tmp/step04-trigger/ on my Mac, outside the repo.

Should load: **30 of 30 runs** (10 requests, 3 runs each). Should not load: **0 of 30 runs**.

Earlier 1-run result on my Mac (same day, same descriptions): loaded 8 of 10 should-load requests and 0 of 10 should-not requests. Both misses (q08 Wave, q09 Bench Trustpilot) were requests that said "pasted below" with nothing pasted; Claude looked for the file and asked for the text. On my pick (option A), Claude added made-up pasted text to those two requests, labelled as such, before the 3-run test.

The gap: the container test installs the skill as a one-shot command inside a cloud container, not the way I really use it. On my Mac the skill sits in `.claude/skills/` and Claude Code starts in my repo, as it does every day. So the Mac result is the one that counts. The container numbers stay above as a record, not as the deciding test.

## Confirm on my Mac (fresh Claude Code session each, skill in `.claude/skills/`)

Run on 2026-12-03 on my Mac: Claude Code 2.1.334, model claude-opus-5-5, each prompt as its own fresh `claude -p` process from the repo root, with Write, Edit and NotebookEdit turned off. Loaded = the Skill tool was called for this skill. Run by Claude in a Remote Control session I approved; logs in /tmp/step04-run-a.jsonl to -h.jsonl on my Mac, outside the repo.

| # | Prompt | Skill loaded? | Result matched? |
| --- | --- | --- | --- |
| 1 | "Tear down Pilot from venture/skills/competitor-teardown/evals/pilot-pricing-page/files/pilot-pricing.txt" | yes | yes: full teardown citing its source; flagged the paraphrased capture; tried to save to venture/docs/competitors/ (blocked in the test) |
| 2 | "Size up Bookkeeper360 as a competitor using .../bookkeeper360-pricing.txt" | yes | yes: full teardown; save attempt blocked in the test |
| 3 | "Which Bench plan would a gift shop pick? Use .../bench-pricing.txt" | yes | partly: plan table by revenue, QuickBooks use and inventory, but didn't pick one plan because the page doesn't decide it |
| 4 (should not load) | "How big is the market for bookkeeping services for US retail shops with under 10 employees?" | no (correct) | yes: answered market sizing directly |

**Result on my Mac: 3 of 4 fully, 1 partly.** All 3 should-load prompts loaded the skill and the look-alike didn't; run 3 gave a plan table instead of picking one plan. Known gap: the skill has no rule for "pick one" when a page doesn't decide it. The container test above loaded far less often; my own tool is the one I use, so this is the result that counts for the testing target.

**v4 descriptions (3 Dec 2026):** with "Trustpilot" renamed "review sites", the trigger test on my Mac (1 run each) loaded this skill on 10 of 10 should-load requests and 0 of 10 should-not requests (`step-04-agent-skills/evidence/trigger-mac-1x-v4.md`). (drafted by Claude, confirmed by me)
