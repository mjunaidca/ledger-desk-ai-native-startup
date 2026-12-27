# Typed tools

A typed tool is plain code that does one fixed job a model did before. It gets typed input, gives typed output, calls no model, and says "not mine" for anything it was not written for. Then the model does the work as before.

**One is built, and none is in use yet.** On 25 December 2026 the founder picked the job, finding what repeats in a client's past lines, with the AI in charge and the code as its tool, and approved its specification: [count-filings.md](count-filings.md). It stays off until it has been compared with the AI alone.

Three other candidates were written before that pick, in no order of preference:

| Candidate | The repeated activity | Specification |
| --- | --- | --- |
| Quiet month | A month is prepared although nothing waits to be drafted | [candidate-quiet-month.md](candidate-quiet-month.md) |
| Status answer | A person asks how a month stands, or which balances don't agree | [candidate-status-answer.md](candidate-status-answer.md) |
| Known receipt | A receipt from a supplier whose layout was read before | [candidate-known-receipt.md](candidate-known-receipt.md) |

## Where the numbers come from

All of them are from rehearsals and made-up firms. **No real client's month has been recorded**, so how often each happens at a real firm is not measured yet.

| Activity | Times in the records | Cost in the records | File |
| --- | --- | --- | --- |
| Preparing a month | 5 signed rehearsal months in December, 1 preparation each | $0.0328 to $0.0459 for one signed month, all its model calls together | `step-36-know-your-numbers/evidence/december-rehearsal.md` |
| Saying how a month stands | 4 of 50 test jobs | $0.031261 for the four, $0.0078 each | `step-18-build-the-durable-worker/evidence/live-runs-2026-12-12/sonnet-5-5-run-3.jsonl`, kind "month status" |
| Listing what doesn't agree | 4 of 50 test jobs | $0.045950 for the four, $0.0115 each | The same file, kind "list breaks" |
| Reading a receipt and drafting its entry | 20 documents, once each | $0.9114 for the twenty, $0.0456 each | `step-21-your-product-as-an-mcp-connector/evidence/slice-03-after-score/README.md`, run 2 and the second set |

The 50 test jobs were chosen by us, not by customers. They show what a job costs, and not how often people ask for it.

## Looked at and left out

- **Matching a payment to its invoice.** Six rehearsal payments named an invoice. Code already looks the number up without a model (`alsoNamed` in `src/prepare/reclassify.ts`), so there is no model work to replace.
- **Reading a bank statement.** Statements arrive as a file that code reads. No model does this today.

## What already exists, whichever is picked

`src/typed-tools/contract.ts` checks both ends of a tool and turns a crash or a wrong shape into "not answered". `TYPED_TOOLS` is an empty list, and each release's manifest names what is in it. From 27 December 2026 the setting `COUNT_FILINGS` can add the counting tool to one staging deploy for a showing (`docs/deploy.md`); it is off everywhere else, and the founder's decision of 25 December stands. `test/typed-tools/contract.test.ts` covers this.

## Assumed by Claude

- One preparation for each signed month: the December file counts model calls for a month, not preparations.
- "Repeated" is read from test and rehearsal records, because there are no others.
