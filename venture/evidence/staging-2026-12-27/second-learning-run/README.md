# Second learning run on staging, 27 December 2026

Times are UTC. Firm, people, client and suppliers are made up: "Made-up Learning Firm 2", client `mock_sample_2`. Staging version `8ee2d2d4-2bb7-4853-96ec-0644a23857e8`, commit `398c0bc5`. One paid run, week 2026-12-21, $0.001554 (two Claude calls). The gate was not changed.

| | First run, 08:08 | Second run, 14:13 |
| --- | --- | --- |
| Suppliers in the past answers | Sample Fuel Stop, Sample Supply Co | Bluefinch Fuel Stop, Rivetline Supply Co |
| Cost | $0.004278 | $0.001554 |
| Fuel lesson, 62100 | "fuel stop": **rejected** by the judge as too general | "bluefinch fuel stop": **rejected** by the privacy filter, which took the supplier's name for a person (`name: private_person`); no judge was paid |
| Supply lesson, 51100 | none proposed | "rivetline supply": **passed** the code checks (1 of 1 right), the filter and the judge |

## What was changed for the second run

The first run's suppliers both began with "Sample", so the AI left that word out. The second run used names that differ from each other (`test-set-up.diff`). The past answers are seeded by a script and not typed by a reviewer, as in the first run.

After the fuel lesson was refused, one more made-up unsorted line was put in the open month for the supply lesson: L7, Rivetline Supply Co, 52.80 (`add-supply-line.mjs`). That was after the result, so that the lesson that passed had a line to show on.

## Approval and trial: passed

The made-up reviewer approved the supply lesson with a virtual passkey, release 1 passed its check, and its trial started (`approve.txt`, `show/`). Claude pressed the buttons.

## The suggestion in the open month: NOT shown

The month was asked three times. It listed the line L7, without a suggestion (`see.txt`, `show/what-needs-me.json`).

Likely cause, from the log (`log-see.txt`) and the code: a page waits 5 seconds at most for suggestions (`WAIT_MS` in `src/learning/suggest.ts`), and the lines go through the privacy filter one after another. This month has three unsorted lines, and each filter call took about 1 to 1.5 seconds. With the check of the lesson itself that is four calls, and each question took about 6 seconds in all. So the time ran out before L7's suggestion was ready. This has not been proven by a change that fixes it. If it is right, a client with three or more unsorted lines often sees no suggestion.

The month already belongs to release 1, so it can be asked again for free once that is repaired.

## Assumed by Claude

- The names Bluefinch and Rivetline name no real supplier. This was not searched.
- The timing in the log is close enough to the real order of the calls.
