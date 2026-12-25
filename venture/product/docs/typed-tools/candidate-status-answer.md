# Candidate: status answer

**Status: a draft by Claude. Not picked and not approved.** The founder writes or changes what is under "For the founder to decide".

## The activity

A person asks how a month stands, or which balances don't agree. The model calls a tool that already has the exact answer, and then writes it out again in its own words.

## In the records

- "Month status": 4 test jobs, 16 model calls, $0.031261, none failed.
- "List breaks": 4 test jobs, 20 model calls, $0.045950, none failed.
- Both from `step-18-build-the-durable-worker/evidence/live-runs-2026-12-12/sonnet-5-5-run-3.jsonl`. Each job also started its month first, so part of the cost belongs to that.
- How often a real person asks is **not measured yet**. The first month of a real firm's chat would show it.

## What it would take and give

- **In:** the month's record: how many balances are proved, signed and not agreed, how many entries are in each state, and for each break the account, both figures, the dates and the difference.
- **Out:** the finished sentences, always in the same order, with every figure copied and none worked out.
- **"Not mine" when:** the question asks anything more, such as why, or what to do about it.

## Tests it would need

1. A month waiting for approval: the same facts as the recorded answer `status-1`.
2. One break: both figures, both dates and the difference, as in `breaks-1`.
3. No breaks, and no month started.
4. An entry whose outcome is unknown is never called posted or failed.
5. "Why doesn't it agree?" is "not mine".
6. A person who does not work on the client gets nothing.

## What speaks for it, and against it

- **For:** a figure that is copied by code can't be changed on the way. The answer arrives sooner than the 5 to 7 seconds those jobs took on average.
- **Against:** something must first decide that a question is only about status. If a model decides that, one call remains. Inside Claude or ChatGPT the host's own model writes the answer, so the tool would help only on our own chat channels.

## For the founder to decide

- Which exact questions or buttons lead to it:
- The order of the facts, and what comes first when something is wrong:
- When this tool is retired:

## Assumed by Claude

- Buttons and exact commands can lead to it without a model.
