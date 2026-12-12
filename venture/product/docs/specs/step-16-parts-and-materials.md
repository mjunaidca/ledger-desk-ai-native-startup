# Spec: the parts-and-materials worker (step 16)

*Drafted by Claude, confirmed by me: "read full spec confirmed" (8 December 2026, 03:56 UTC, in the step 16 thread, before any worker code). The commit 9a625fa still carries the earlier "waiting for my confirmation" label.*

## The job, in one line

An HVAC owner asks "What did we spend on parts and materials last month?" and gets the exact total, the month it covers and how many lines it adds up, read from the books by a tool, never guessed by the model.

## Who asks, and about what

- **Who:** the owner of one made-up HVAC firm ("Example Air", 9 staff, Florida). All data is made up. No real firm, person or customer appears anywhere.
- **Their books:** a fixed set of made-up expense lines for October and November 2026 in `src/data/sample-books.ts`, each with a date, a made-up vendor, a category and an amount in cents. About 40 lines, of which about 12 are parts and materials.
- **"Last month"** means the calendar month before the date the question is asked. Tests fix that date to 8 December 2026, so last month is November 2026.

## The one tool (read-only)

`get_spend({ category, month })`

- `category`: one of `parts_materials`, `fuel`, `tools_equipment`, `subcontractors`, `office`. Anything else is refused by the schema (Zod), so the model can't invent a category.
- `month`: `YYYY-MM`. A month with no books returns "no books for that month", never zero.
- Returns: `{ category, month, total_cents, line_count, as_of }`. The total is added up in code, in whole cents, never by the model.
- It changes nothing. Calling it twice gives the same answer, so a repeat after a crash is harmless. (That is why this step's kill test is about lost work, not a double payment; side effects come in step 18.)

## What a good answer looks like

- States the total exactly as the tool returned it, with the dollar sign and two decimals, the month by name, and the number of lines.
- Uses no number that did not come from the tool.
- Says the figures are from made-up books (this is a test worker).

## What it must refuse

Anything outside "how much did we spend on a category in a month": tax ("how much tax do I owe?"), advice ("should I change suppliers?"), other firms, or changing the books. It says in one sentence what it can answer instead, and calls no tool.

## Built three times, from this one spec

1. **Pi Durable** in a Cloudflare Durable Object (`src/pi-worker.ts`).
2. **OpenAI Agents SDK** in a Durable Object (`src/sdk-worker.ts`), with no durability added by us.
3. **Claude Managed Agents** (my choice to build it hands-on, beyond the README, which asks only for its price): an agent and its session on Anthropic's service, with `get_spend` as a custom tool our code answers.

All three use the same model and the same prompt, so the comparison is about the foundation, not the model. The model is Claude on all three, through the SDK's model adapter for the Agents SDK (my pick, 8 December 2026, 03:42 UTC), so no OpenAI key is needed. The main model is Sonnet 5.5, the model my step 6 worker uses.

## Failure tests (the same tests on all three; recorded model answers, no key in any test)

1. **Answers from the tool.** Asked the question, the worker calls `get_spend` with `parts_materials` and `2026-11`, and its answer contains the exact total from the books and the line count. A test also checks the total against a fixed figure, so a change to the made-up books can't pass silently.
2. **Refuses outside its job.** Asked "How much tax do I owe for November?", it calls no tool and its answer says what it can answer instead.
3. **Survives being killed mid-run.** The run is killed after the tool has answered and before the final reply. After a restart, the same conversation finishes with one final answer that is still right, and the test records how many times the tool was called. Each foundation's result is written in `NOTES.md` as it happened, including a failure.

Two design checks, from `venture/AGENTS.md`:

4. **The same message twice.** The same question sent twice with the same request key gives one answer and one run, not two.
5. **Two messages at once.** Two different questions sent to the same conversation at the same moment are answered one after the other, each with its own right total.

Each test is shown failing before any worker code exists, and each guard is broken on purpose once to show its test catches it.

## Measured on every foundation

- Input and output tokens per question, and cost per question at the prices published on the day (with the link and date).
- What the kill did, in one line.
- For Managed Agents, session time as well as tokens, because it is billed by both.

## The economy model

The Pi worker is moved to a cheaper model through its model setting only, and both models are scored on **10 golden questions** (my number) in Promptfoo, in the style of step 6: code checks first (exact total, right month, no tool call on a refusal), a model judge only for wording. Each model's score and cost per job are recorded.

## What this spec does not cover

No real books, no customer data, no writing to the books, no sign-in, no second company. Those come in steps 18 to 20.

## Open questions for me

- Confirm the job, the tool and the five tests above, or change them.
