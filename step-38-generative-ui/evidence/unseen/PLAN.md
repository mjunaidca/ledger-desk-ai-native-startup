# Unseen dashboard questions: the plan

Written 27 December 2026, 06:21 UTC, before any paid run. The mark below doesn't move after the run starts.

## The question

Step 38's 20 questions scored 17 of 20 on the second run, after the tool's description was improved on the first. Does the AI also pick the right dashboard for questions that nothing was tuned on?

## The questions

- 20 new questions in `questions.jsonl`, frozen at 06:07 UTC. Their fingerprint (sha256) is `9003c919383f621b7622e65b85998a49be8658994e5124dfb2c1cb3fe4913cff`. `tests.mjs` refuses any other file.
- **An AI (Claude) wrote them and their right answers.** They are not an expert's or a customer's.
- **Claude was not blind.** It had read the 20 tuned questions, the list of dashboard parts and the start of the layout code, but not the tool's description, which is what was tuned. One wording that Claude thought unclear, the plural "mock samples", was left out on purpose, and that can make the set a little easier.
- They are never used to tune anything. If someone later changes the tool because of a miss here, this set is no longer unseen, and new questions are needed.

## The test

- Each question is asked **three times** on staging through the Claude API's connector, as in step 34, with step 34's own checks: 60 requests.
- Staging runs the same code as main (build stamp `e23dd5740ceceef50e81bd2816578ff8`, compared at 06:21 UTC). The score is refused if the stamp differs.
- A question is right when **at least two of its three answers** are right. An error counts as a miss.

## The mark, set before the run

**At least 17 of 20 questions right**, the step's own bar. The 60 single answers are reported too. The result is reported whichever way it falls.

## Money

About $0.85 expected: the tuned 20 cost $0.28 on 24 December (`../intents-run-2.md`), times three. $1.50 at most, stopped by code.

## Tried free first

`try.mjs` ran the whole path on a stand-in: 60 of 60 right answers passed and 0 of 60 wrong ones did.

## Assumed by Claude

- Two of three is a fair rule for a question whose answer varies.
- The Claude API stands in for an AI app. A real app adds its own instructions, so its choice can differ.
