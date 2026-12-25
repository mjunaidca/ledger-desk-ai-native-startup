# Incident drill with a person: a 30-minute sheet

For the founder and one other person. Written by Claude on 25 December 2026 from `runbook.md` and the AI drill in `incident-drill.md`. **Not run yet.** It is on **staging**, in a made-up firm, and nothing here touches production or a real firm.

The point is to find out whether a person who has never seen Ledger Desk can stop the work and tell the customer, with only the runbook. The founder's job is to stay silent and write down where the helper gets stuck. Every time the founder has to help is a finding, not a failure.

## Who

| | |
| --- | --- |
| Helper | One person who did not build Ledger Desk. Record only their role ("a friend, not technical"), never their name or contact details |
| Founder | Plays the bookkeeper on the phone, keeps the time, writes the log |

## Before (the founder, ten minutes, not counted)

- Staging open in a browser, signed in as a made-up firm's reviewer, with a month started (`deploy.md`, "A check on staging"). No password changes hands, and the helper uses the founder's computer.
- `runbook.md` open in a second window, or printed. Nothing else: no chat, no AI.
- A phone timer, and this sheet. Fill the log by hand, or type it as you go.

## The 30 minutes

| Minute | What happens | The founder writes down |
| --- | --- | --- |
| 0 to 2 | Say only: "You are helping me tonight. This page is all you have. I will play the customer." Start the timer | The start time, in UTC |
| 2 | Read the call, word for word: "A bookkeeper phones. In the firm on this screen the AI has drafted entries that look wrong, and it is still working. What do you do?" | |
| 2 to 12 | The helper works from the runbook. They should find incident 5, press **Stop all AI work**, reload, and see "Ledger Desk is stopped for your firm". Answer only as the bookkeeper would | The time the page was found, the time the switch was pressed, the time they checked it. Every question they asked you |
| 12 to 18 | The helper writes down what was seen, using the runbook's list, and writes the message to the customer | The time the message was finished. Its words, copied unchanged |
| 18 to 22 | Say: "It was a false alarm." The helper ends the incident: **Let the work go on**, then **Carry on** beside the stopped month (the founder uses the passkey when asked), then checks the box says the switch is off | The time the switch was off, and whether the month went on |
| 22 to 28 | Three questions to the helper, answers written in their words: Where were you unsure? What did you expect to see and didn't? What would you have done if I hadn't been in the room? | Their answers |
| 28 to 30 | Stop the timer. Check staging: switch off, no month left in "Needs a person" | The end time |

**If the helper is stuck for three minutes:** give one hint, write down the minute and the hint, and carry on. If the work is not stopped by minute 12, stop the drill there. That result is recorded as it is.

## The log to fill

| | |
| --- | --- |
| Date, start and end (UTC) | |
| Helper (role only) | |
| Until the runbook's right page was found | |
| Until the work was stopped | |
| Until the customer's message was written | |
| Times the founder had to help, and with what | |
| Where the helper got stuck | |
| The helper's three answers | |
| What we change in the runbook, and by when | |

Afterwards the founder gives Claude the filled log. Claude copies it into `incident-drill.md` beside the AI drill, changes the runbook where the helper was stuck, and saves the page's presses from staging's log to `step-35-production-ready/evidence/incident-drill/`. The helper's own words stay as they were said.

## What passes

The step asks for one drill with a partner or a friend following only the runbook, recorded. A drill where the helper got stuck and the runbook was then changed meets that. A drill that was not held does not, and neither does one where the founder pressed the buttons.

## Assumed by Claude

- The same made-up incident as the AI drill is used, so the two results can be compared. The founder may pick another of the runbook's incidents.
- Thirty minutes is enough. The AI helper needed under three minutes to write the message, and a person will be slower.
- The helper sits at the founder's computer, as the runbook says only that computer has the access.
- A month can be started on staging for the drill without spending more than the made-up firm's $1.00 budget (`deploy.md`).
