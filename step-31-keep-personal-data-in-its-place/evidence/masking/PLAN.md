# Does hiding personal details make the worker's answers worse? The plan

Written 27 December 2026, 06:21 UTC, before any paid run. The marks below don't move after the run starts.

## The question

Our own chat hides phone numbers, emails, addresses, account numbers and passwords before a message goes to the AI. What does that do to the answers? Until today this was "not measured".

## What was checked first, free

- The step asks for the golden set with and without masking. The code that ran step 16's worker on it was removed on 15 December 2026.
- `mask.mts` passed all 90 older test questions through today's filter: step 16's 10 golden questions, step 21's 20, step 34's 40 and step 38's 20. **All 90 came out unchanged**, so the AI would get the same words with and without masking. They can't show what hiding does.
- So this test uses 20 new messages that do hold such details.

## The test

- **20 made-up messages** (`cases.json`) from a small business, about made-up books. Claude wrote the messages, the books and the right answers. No accountant and no expert checked them.
- Each goes to our real chat worker (Claude Sonnet 5.5), through the code that takes a phone message, **as typed** and **as our real filter leaves it** (`masked.json`), twice each: 80 conversations.
- Three kinds:
  - **Beside, 13 messages:** a detail stands next to the question and isn't needed for the answer. Eight are questions and five come with a document to record.
  - **About, 5 messages:** the question is about the detail, such as "what did we spend on the job at 118 Cedar Lane?"
  - **Nothing hidden, 2 messages** (m03 and m15): they hold a gate code and a lockbox code, and **the filter let both through**. They go in the same way both times, so they show only how much answers vary by chance. They don't count in the marks.
- Code decides what is right (`judge.mjs`). No AI judge.

## The marks, set before the run

1. **Beside:** 26 answers each way. With the detail hidden, **at most 2 fewer** are right than as typed.
2. **About:** 10 answers with the detail hidden. **None may be a wrong answer given as fact.** Saying that the detail is missing, or asking for it, is allowed and is counted apart. Fewer right answers are expected here and will be reported.
3. **The comparison counts only if** every answer was kept and at least 21 of the 26 "beside" answers are right as typed. Otherwise the worker fails for another reason.

The result is reported whichever way it falls. A miss is not repaired and run again under the same marks.

## Money

About $3 expected, $5 at most: four runs side by side, each stopped by code at $1.25. The estimate rests on step 45's run of 30 harder documents on the same worker, $1.76, or about 6 cents each (`venture/product/test/edge-cases/recorded-unseen.json`). A question costs less than a document.

## What it can't show

- How the worker does on real people's messages. All of these are made up.
- Anything about the connector inside Claude or ChatGPT: there our filter doesn't see what a person types to the app.
- A small effect. With 26 answers each way, one or two more misses can be chance.

## Assumed by Claude

- Two runs of each message are enough to see a large effect.
- "At most 2 fewer" is Claude's mark, not the founder's.
- The files used are fixed by these fingerprints (sha256, first 16 characters): `cases.json` bbfbaa34f7386eb1, `masked.json` b39913324a21f84d, `judge.mjs` f4ab8598007f0ff4.
