# What each foundation did when it was killed mid-run

Test 3 of `test/worker-contract.test.ts`, run 8 December 2026 at 04:11 UTC in the cloud shell with
recorded model answers (no key, no model call). The kill is `abortAllDurableObjects()`: every Durable
Object is torn down at once and its storage is kept, as when Cloudflare restarts an object.
The kill lands after `get_spend` has run and before the final reply: at the kill, 1 tool run and 0 answers.
Drafted by Claude, confirmed by me (confirmed by me on the step 16 close card, 8 December 2026, 10:48 UTC).

| Foundation | After the restart | get_spend runs | Answers | Test 3 |
| --- | --- | --- | --- | --- |
| Pi Durable | The harness resumed from its stored transcript: the tool result was already saved, so the model was asked only for the final reply. | 1 | 1 | Passed |
| OpenAI Agents SDK (as the academy asks: no durability added) | The run lived in memory and was lost. `result` said "unknown request: nothing in memory". The owner would have to ask again. | 1 | 0 | Failed (expected, as Lab 32 predicts) |
| Claude Managed Agents (recorded stand-in for Anthropic's servers) | The session kept going on Anthropic's side while our worker was dead: the tool result had been sent, so the final reply was already in the session history. The restarted worker read the history and found it. | 1 | 1 | Passed |

What this does not prove yet:
- The Managed Agents row uses a test double of Anthropic's servers (`src/managed/fake-managed-agents.ts`).
  The live run is still to come.
- A read-only tool can safely run again after a kill. A tool that writes (step 18's `record_expense`)
  can't: on Pi it needs its key saved with `api.memo()` before the write; on Managed Agents the tool
  runs on our side, so the same rule applies to our code.
