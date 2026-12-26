# Our worker on a model that isn't Claude

> **Tried again on 26 December 2026, with every paper's words: not a stand-in today.** 23 of 30 right, and 27 were needed. Of the other seven, 3 asked when they should have recorded, 1 asked the wrong question, 1 drafted a wrong entry and 2 broke off when our computer's disk was full ([the second try](second-try/README.md)). This page is the first run, as it was written then.

*Written by Claude, 25 December 2026. One run of GLM-5.3 on the 30 newest AI-written cases. The [marks](../../../venture/product/docs/edge-cases.md#the-same-30-cases-on-a-model-that-isnt-claude) were fixed before it, and the rule for an unfinished run while it ran, before any answer was seen.*

## The result: nothing shown

| Of 30 cases | |
| --- | --- |
| Right | 8 |
| Wrong | 17: it asked in 15 that needed an entry, and asked the wrong thing in 2. Nothing wrong went into the books |
| No answer | 1, stopped by the spending limit |
| Not reached | 4 |

Five cases have no answer, and four are enough for "nothing shown". There is no second run. It took 44 minutes, about 1.7 for each case it answered. It cost $2.39, and $0.11 for the three examples before it: **$2.50 of the $3**, paid by the Cloudflare account, worked out from the tokens used and the public prices.

**Don't read 8 of 30 as a mark for the model. It never saw a single paper.**

## Why: my fault, not the model's

Our worker hands a PDF over in a form only Claude takes (`venture/product/src/worker/document-blocks.ts`). GLM-5.3 reads text only, so the library we use put the words "image omitted: model does not support images" in its place. The model said so again and again: "the file's image did not come through to me". The answers it got right could be worked out from the client's facts and the booked entries.

Two chances to see it were missed, both Claude's:

- **The free rehearsal** used a stand-in that never reads the paper, so it couldn't notice.
- **The three paid examples** all got an answer, and the rule for going on asked only for that. Reading one of them would have stopped the run and saved $2.39.

The test now refuses to send a request in which the paper was left out, and the free rehearsal now fails at once instead of passing.

## What it does tell us

**Our worker can't move to a text-only model as it is.** Another company's model would need either to read PDFs or pictures, or to be given each paper's words. So we depend on Claude for more than its judgement: also for reading the papers. If Anthropic cut us off, that must be built first.

When it couldn't read a paper, the worker asked and put nothing into the books. That is what we want it to do.

## The files

[The run](run-30-cases.txt) and [the three examples](run-examples.txt), unchanged. It is not put with the other recorded runs, because a score beside theirs would look like a comparison.

## Assumed by Claude

- "Not right" covers every case with no answer, as fixed at 14:42 UTC.
- The papers are what kept the score low. That is certain for the cases where the model says so, and likely for the rest.
