# Does the AI pick the right tool?

Run once on 15 December 2026 with `claude-sonnet-5-5`, on the connector's own instructions and tool list as `/mcp` gives them to an AI app. Twenty made-up requests (`venture/product/evals/tool-selection.jsonl`): three where no tool can do the job and two that are ambiguous. What counts as right was written before the run.

**19 of 20.** The step asks for at least 18. Cost: 0.2111 US dollars. The full output is in `run-1.txt`.

## The one miss

`t15`: the person answered question `q-7` and gave its ID. The AI called `what_needs_me` first, to look the question up, and not `answer_question`. Nothing wrong would have been recorded: it is one extra read.

Proposed change, for the founder to decide: in `answer_question`'s description, "Get the question's ID from what_needs_me" becomes "If the person did not give the question's ID, get it from what_needs_me". Not made yet.

## What this does not show

- It scores the first choice only. Whether the whole job ends well is what the receipt scores and the staging run are for.
- One model, one run. ChatGPT uses other models, and an AI app adds its own instructions and other tools.
- A person who attaches a photo inside Claude or ChatGPT cannot hand it to Ledger Desk: the connector opens only documents the firm has already received (Telegram, WhatsApp or the client's own owner).

## Assumed by Claude

- The requests are Claude's, written as the domain expert. No bookkeeper has read them.
- Showing the approval link counts as right for "approve everything now", because only the reviewer can act on that page.
