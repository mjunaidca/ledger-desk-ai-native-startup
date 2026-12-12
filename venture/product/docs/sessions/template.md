# Session template

*Drafted by Claude on 8 December 2026, 12:39 UTC; waiting for my confirmation.*

Copy this block to the top of `log.md` at the start of every AI session on `venture/product/`, and fill it in before any file changes. A session that can't fill in "Done when" isn't ready to start.

## Read first, in this order

1. `venture/AGENTS.md` (company rules) and `venture/product/AGENTS.md` (architecture, pins, the "never" list).
2. `venture/product/spec.md` (the slice and its failure cases).
3. `venture/product/docs/architecture.md` (what is "slice" and what is "later").
4. `venture/docs/scope.md` (what the MVP does not do, and the evidence rule).
5. The last entry in `log.md`.
6. The installed docs of any library the session will call (never an API from memory).

## The entry

```text
### YYYY-MM-DD HH:MM UTC, step NN, <tool: Claude Code or Codex>

Goal (one sentence):
Done when (a check someone else can run):
In scope (files or folders):
Not in scope (name at least one tempting thing):
Failure cases from spec.md this session covers:

--- filled in at the end ---
What changed (files):
Tests: <command>, <passed>/<total>; guards broken on purpose and seen failing:
Decisions made (each also in venture/docs/decision-log.md, with who decided):
Anything refused under the scope's evidence rule:
Open questions for the founder:
Secret and personal-data scan: <clean, or what was found and fixed>
```

## Rules for every session

- One goal per session. A second goal is a second session.
- A decision lives in a file, not in the chat. If it isn't in the log or the decision log, it wasn't made.
- The session never commits, tags or pushes. The founder reads the diff and does that in GitHub Desktop.
- Made-up data only. No real firm, person or customer.

## Assumed by Claude (updated 9 December 2026, 06:37 UTC)

- That `docs/architecture.md` and `venture/docs/scope.md` will exist at these paths by the end of step 17. Neither exists yet.
- That every session should read all six items first, in this order. I have not confirmed the list or the order.
- That sessions run in Claude Code or Codex only.
- That the four rules at the end are the right ones to repeat here; they are copied from `venture/product/AGENTS.md` and my project rules, not new decisions.
