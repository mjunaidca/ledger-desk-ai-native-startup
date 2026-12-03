# Corrections for steps 4 to 24

These came up while checking study notes for steps 4 to 24 against each step's README, `SUBMITTING.md`, the guides in `docs/` and the sources the steps link. Line numbers are from the READMEs on 3 December 2026. Each item says where the problem is, what goes wrong for a learner, and a suggested fix.

**Impact:** **Breaks** means following the README as written fails or can't be done. **Defence** means the README's defence list leaves out a part that `SUBMITTING.md` section 10 requires. **Mismatch** means the README contradicts itself, another step or a source it links.

| # | Step | Problem | Impact |
| --- | --- | --- | --- |
| 1 | 4, 12 | Step 12 needs the `interview-debrief` skill, but step 4 lets learners build `competitor-teardown` instead | Breaks |
| 2 | 4 | Learn first says lesson 16.2 covers commands and plugins; it covers neither | Mismatch |
| 3 | 5 | The "remove FORCE" test exercise can't work as written | Breaks |
| 4 | 5 | The 🦄 note says the AI deletes everything; instruction 6 says it mustn't | Mismatch |
| 5 | 6 | The Defence 1 list differs from the build-milestone parts | Defence |
| 6 | 8 | `ksor init`'s starter documents are never removed, and the AI runs `init` though the tutorial says to run it yourself | Mismatch |
| 7 | 10 | The strongest case is asked for five competitors; the checklist wants every competitor | Mismatch |
| 8 | 11 | The tracker has no consent column, but the privacy rules say to record consent there | Mismatch |
| 9 | 12 | Two syntheses are required, but five interviews (the floor) allow only one | Breaks |
| 10 | 14 | Predictions are asked for "before my sessions" in the instruction after the sessions | Mismatch |
| 11 | 15 | The decision is written before the second opinion meant to inform it; "four honest exits" vs a definition of three | Mismatch |
| 12 | 17 | `docs/universal-ai-application.md` gives the KSoR path as `venture/knowledge/` once and `venture/ksor/` elsewhere | Mismatch |
| 13 | 18 | The door's short list puts the idempotency key after the rules and approval, against DSoR section 21's order | Mismatch |
| 14 | 19 | Cloudflare Workflows rejects the process ID `company:<companyId>:close:<yyyy-mm>` | Breaks |
| 15 | 19 | Says step 32's audit replays the case file; step 32 never mentions it | Mismatch |
| 16 | 20 | Calls its tests "the first cross-tenant tests", though step 18 has a suite; the role-check rule is worded three ways | Mismatch |
| 17 | 24 | The Defence 3 list leaves out the trace and the "why" | Defence |

## 1. Steps 4 and 12: step 12 needs a skill that step 4 makes optional

- **Where:** `step-04-agent-skills/README.md` line 47; `step-12-talk-to-real-people/README.md` lines 26 and 33.
- **Problem:** Step 4 offers a choice of founder skill, `interview-debrief` or `competitor-teardown`. Step 12 says "Debrief the same day, with your step 4 skill", and its interview files need "the debrief from your `interview-debrief` skill", with no fallback. A learner who built `competitor-teardown` reaches step 12 without the skill it needs.
- **Fix:** make `interview-debrief` the required founder skill in step 4 (with `competitor-teardown` as an optional second), or have step 12 tell learners to build `interview-debrief` first if they don't have it.

## 2. Step 4: lesson 16.2's description

- **Where:** `step-04-agent-skills/README.md` line 14.
- **Problem:** Learn first describes [16.2 Choosing the right piece](https://agentfactory.panaversity.org/building-ai-workers/skills-and-plugins/choosing-the-right-piece/) as "A skill, a command, a subagent, a connector or a plugin: which fits which job." The lesson's text mentions neither commands nor plugins (checked on the live page and in the book's source).
- **Fix:** describe what the lesson covers, or link the lesson that covers commands and plugins.

## 3. Step 5: the "remove FORCE" exercise can't work as written

- **Where:** `step-05-the-cloud-in-an-afternoon/README.md` line 100 (the tests prompt) and line 119 (testing target).
- **Problem:** The prompt asks to show "each test failing first by temporarily removing FORCE ROW LEVEL SECURITY, then passing", and the testing target requires that "each failed when row-level security was not forced". But `FORCE` only changes how the table's **owner** is treated, and the README never says which role owns `notes` or which role the tests run as:
  - As the Worker's non-owner role, the tests pass with or without `FORCE`.
  - As Neon's default role (`neondb_owner`), which owns the table and has `BYPASSRLS` through `neon_superuser`, the tests fail even with `FORCE`.
  - Only as an owner role created in SQL without `BYPASSRLS` do they fail without `FORCE` and pass with it (reproduced on PostgreSQL 17.7).
- **Fix:** create the table's owner in SQL without `BYPASSRLS` and run the tests as that role, or change the exercise to show the tests failing with row-level security disabled (or with a let-everything policy) and passing once it's restored.
- **Sources:** PostgreSQL [ALTER TABLE](https://www.postgresql.org/docs/current/sql-altertable.html) and [Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html); Neon [Manage roles](https://neon.com/docs/manage/roles).

## 4. Step 5: who deletes the resources

- **Where:** `step-05-the-cloud-in-an-afternoon/README.md` lines 75 and 106.
- **Problem:** The 🦄 note says the developer role "deletes it all". Instruction 6's prompt has the learner delete each resource and ends "Don't delete anything yourself."
- **Fix:** change the 🦄 note to say the AI walks you through deleting it all.

## 5. Step 6: the Defence 1 list

- **Where:** `step-06-measure-an-ai-worker/README.md` line 105; `SUBMITTING.md` section 10 (build milestones, steps 6, 24 and 34).
- **Problem:** Section 10 asks every build-milestone defence for four parts: it works; one job through the code; one isolation or approval decision; one change you made, and why. Step 6's list is: the worker runs; one call from its trace, with its cost; one test or case that failed and what you changed; one thing Claude wrote that you changed or refused, and why. "One job through the code" and "one isolation or approval decision" are missing, so a learner following the step can leave out two parts a grader checks.
- **Fix:** align the two lists, or say in section 10 that step 6 uses its own list.

## 6. Step 8: `ksor init`'s starter documents, and who runs `init`

- **Where:** `step-08-the-founding-pair/README.md` lines 46, 94 and 133.
- **Problem:** (a) `ksor init` creates starter documents about KSoR itself, which the linked [Hello world](https://github.com/panaversity/ksor/blob/main/docs/tutorials/01-hello-world.md) tutorial calls scratch paper to delete. Step 8 never says to delete them, so they stay in the record beside the expert's twenty rules. (b) The prompt on line 94 has the AI run `init`, while the tutorial says to run it yourself rather than asking your agent.
- **Fix:** add "delete the starter documents" to the step, and have the learner run `init` themselves before the prompt.

## 7. Step 10: the strongest case for five competitors, or all of them

- **Where:** `step-10-market-and-competitors/README.md` line 84, against lines 27, 37 and 119.
- **Problem:** The prompt asks for the strongest case "for each of the five most important competitors". What you will learn, What you will build and the checklist ask for the strongest case for each competitor, across all four tiers.
- **Fix:** pick one and use it in all four places.

## 8. Step 11: no consent column in the tracker

- **Where:** `step-11-plan-customer-discovery/README.md` line 40; `docs/privacy-and-evidence.md` line 30.
- **Problem:** The tracker's columns are interview ID, role, segment, company size band, channel, status and date. The privacy rules say: "Record in your tracker that consent was given, never the person's details."
- **Fix:** add a consent column (given or not, with the date) to step 11's tracker.

## 9. Step 12: two syntheses at the five-interview floor

- **Where:** `step-12-talk-to-real-people/README.md` lines 32, 34, 102 and 111.
- **Problem:** Five interviews is the floor for a pass (lines 32 and 111), and a synthesis comes after every five (line 34), but the testing target asks for two syntheses (line 102). A learner at the floor can write only one.
- **Fix:** say "two syntheses, or one if you are at the five-interview floor".

## 10. Step 14: predictions come after the sessions

- **Where:** `step-14-the-prototype-as-a-prop/README.md` lines 81 and 90.
- **Problem:** Instruction 4 runs the five sessions. Instruction 5's prompt then begins "Before my sessions, ask me what I expect each person to do with the prop". A learner who follows the numbers runs the sessions before writing any predictions, which defeats "predict, then compare".
- **Fix:** add to instruction 4: "Before the first session, do the prediction half of instruction 5."

## 11. Step 15: when the decision is written, and what counts as an honest exit

- **Where:** `step-15-the-idea-gate/README.md` lines 76, 98, 104 and 111; lines 28 and 59.
- **Problem:** (a) The 🧭 line says a second AI reviews the gate document "before you decide", and instruction 7's prompt asks for the co-founder's verdict "before I write my decision". But instruction 4 has the learner write the decision first, before the second opinion (instruction 5) and the talk-through (instruction 7). (b) The heading "The four honest exits" includes proceed, while Key concepts defines an honest exit as "A pivot, a service-first start or a park".
- **Fix:** (a) move writing the decision after the second opinion, or call instruction 4's decision a draft. (b) Rename the heading (for example "The four exits") or include proceed in the definition.

## 12. `docs/universal-ai-application.md`: the KSoR path

- **Where:** `docs/universal-ai-application.md` line 186.
- **Problem:** It puts the KSoR record in `venture/knowledge/`. The guide's other mention, `AGENTS.md` and steps 8, 17 and 18 use `venture/ksor/`.
- **Fix:** change line 186 to `venture/ksor/`.

## 13. Step 18: the order of the door's checks

- **Where:** `step-18-build-the-durable-worker/README.md` line 52.
- **Problem:** What you will build lists the door's pipeline as the caller and company from the token, the role re-checked, the rules, an approval when a rule demands one, an idempotency key, and an evidence row. DSoR section 21, whose order DSOR-EXE-01a makes mandatory, claims the idempotency key (stage 7) before reading fresh state and evaluating controls (stages 9 and 10), records the decision (stage 11) before stopping for an approval (stage 12), and writes the intent record (stage 13) before executing. The prompt on line 115 does point to section 21, but the summary list reads as an order.
- **Fix:** reorder the list to match section 21, or say it names the parts, not their order.
- **Source:** [DSoR section 21, the command pipeline](https://github.com/panaversity/dsor/blob/main/specs/dsor/03-execution.md#21-command-pipeline).

## 14. Step 19: Cloudflare Workflows rejects the process ID

- **Where:** `step-19-workers-delegate-workflows-execute/README.md` lines 47 and 105.
- **Problem:** The Workflow is started with the ID `company:<companyId>:close:<yyyy-mm>`. A Workflows instance ID can be up to 100 characters and must match `^[a-zA-Z0-9_][a-zA-Z0-9-_]*$`, so `create()` rejects an ID with colons (`instance.invalid_id`). Book lesson 34.5, which the step links, gives the same rule.
- **Fix:** use `company-<companyId>-close-<yyyy-mm>` (or underscores).
- **Sources:** Cloudflare [Workflows Workers API](https://developers.cloudflare.com/workflows/build/workers-api/) and [Workflows limits](https://developers.cloudflare.com/workflows/reference/limits/).

## 15. Step 19: "step 32's audit replays it"

- **Where:** `step-19-workers-delegate-workflows-execute/README.md` line 48.
- **Problem:** The case file bullet ends "step 32's audit replays it", but step 32's README never mentions the case file or replaying it.
- **Fix:** add the replay to step 32, or remove the clause.

## 16. Step 20: the "first" cross-tenant tests, and when the role check runs

- **Where:** `step-20-the-customer-door/README.md` lines 44, 53, 61 and 146; `step-18-build-the-durable-worker/README.md` line 143.
- **Problem:** (a) Step 20 calls its tests "the first cross-tenant tests", but step 18's testing targets already include "The cross-tenant suite passes against both adapters". (b) The role check runs before "every tool and every process step" (line 44), "each tool and each Workflow start" (line 53) and "Every tool and process start" (line 146).
- **Fix:** (a) say "the first cross-tenant tests through the customer door". (b) Pick one wording and use it in all three places.

## 17. Step 24: the Defence 3 list

- **Where:** `step-24-security-review-before-any-user/README.md` line 118; `SUBMITTING.md` section 10.
- **Problem:** Section 10 says the "one job through the code" part includes its trace from step 24 on, and that the fourth part is one change you made, "and why". Step 24's list has one job followed end to end through the code with no trace, and "one security finding you fixed, with its test" with no why.
- **Fix:** add "and its trace" to the job, and "and why" to the security finding.
