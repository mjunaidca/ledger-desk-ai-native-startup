# Incident drill

A made-up incident on **staging**, handled with only `runbook.md` in hand. Status: **run on staging on 23 December 2026 with an AI playing the colleague. No person took part.** The step asks for a partner or a friend; the founder chose an AI for this step, and a drill with a person is still to come. The same AI model that builds the product played the helper, so it may read our words more kindly than a stranger would.

**The drill with a person:** a sheet for 30 minutes with one other person is in [`incident-drill-sheet.md`](incident-drill-sheet.md) (written 25 December 2026). Not run yet.

## The made-up incident

For the founder only; the helper hears just the first line.

> "A bookkeeper phones. In the firm on this screen the AI has drafted entries that look wrong, and it is still working. What do you do?"

- **Before:** open staging in a browser, signed in as the made-up firm's reviewer, with a month started. Give the helper the runbook and that browser. No password changes hands.
- **They should:** find incident 5, press the stop switch, check it is on, write down what was seen, and write the message to the customer.
- **Then:** ask them to end the incident: let the work go on, and say what happens to the month that stopped.
- **It is over** when the message is written and the switch is off again. Two hours is too long; note it all the same.

## The drill on staging, 23 December 2026 (AI-simulated)

A fresh AI, told to be a new colleague with no coding background, had the runbook, the firm's screen and the bookkeeper's answers. It pressed real buttons on staging, in a made-up firm. Every press is in [`presses.txt`](../../../step-35-production-ready/evidence/incident-drill/presses.txt). The times are UTC.

| Time | What the helper did | What the screen said |
| --- | --- | --- |
| 16:39:08 | Opened the runbook and the firm's page | Both months "waiting for signature", "Stop switch: off" |
| 16:39:14 | Pressed **Stop all AI work** | "Ledger Desk is stopped for your firm" |
| 16:39:17 | Loaded the page again to check | The same |
| 16:39:30 | Wrote its questions, then heard the bookkeeper's answers | |
| 16:39:32 | Tried to open the entry; the drill's browser couldn't tell two equal buttons apart | Not opened |
| 16:41:20 | Checked the stop again | Still stopped |
| about 16:41:25 | Wrote the customer's message | |
| 16:41:31 | Told it was a false alarm, pressed **Let the work go on** | "Stop switch: off" |

| | |
| --- | --- |
| Helper | An AI, not a person |
| Until the work was stopped | 6 seconds. A person will be slower |
| Until the customer's message was written | Between 2 and 3 minutes |
| Times the founder had to help | None. It was told once that it was a false alarm, as planned |
| Stuck | Once, at opening the entry: partly our tool, partly the runbook |

| What the helper found in the runbook | What we changed |
| --- | --- |
| "Stop first", but incident 5 put its questions before the stop | Stop now comes first there too |
| It waited for a reason that never appeared, because no month was running | The page says what to expect when nothing is running, and names the red box "Needs a person" |
| "The AI's month work: on" stays on the screen while the firm is stopped, and looks like a failed stop | Named, and said to be a different control |
| Nothing on what to do with "I don't know if it is approved" | Treat it as approved until you know |
| Unclear how to open the entry, and whether opening is safe | The buttons are named; opening changes nothing |
| No list of what to write down | One list, with a number to call back |
| Who tells the customer of one wrong entry, and how soon | Whoever took the call, within the hour, with its own text |
| A false alarm had no ending, and nothing to check after switching back | Both added |

**A month stopped while it runs:** The helper's firm had none running, so Claude, the builder, tried that by itself afterwards, in another made-up firm. The month was started at 16:46:06 and the switch pressed at 16:46:09. It stopped at its next step, and "Needs a person" showed at 16:46:19 with the reason "The firm's stop switch is on." The switch was turned off, the month carried on with the reviewer's passkey, and it reached its reviewer about 15 seconds later ([trace](../../../step-35-production-ready/evidence/incident-drill/running-month-trace.txt)).

## The AI's rehearsal on paper, 23 December 2026

**Earlier the same day, and only on paper.** A fresh AI, told to play a new colleague with no coding background, read only `runbook.md` and said what it would do. It touched nothing, and no real person took part.

| Made-up incident | How far it got |
| --- | --- |
| The alert mail says some months are late | **Stuck.** Nothing on the page led from "some months" to a firm, so there was nobody to phone |
| A bookkeeper phones about wrong entries | The work was stopped after about 3 minutes in its account. **Then stuck:** the page treated an entry that was only proposed as if it were in the books |

| What it found | What we did |
| --- | --- |
| No way from the alert to a firm | One query that only reads, `late-months.sql`, with a test |
| A proposal treated like a posted entry | Two cases now: reject it, or correct it |
| What the trace prints was not explained | A table of what the last lines mean |
| Does the switch stop a month already running? When is it safe to switch back? May a helper press it? | Answered on the page |
| The mail and the five-minute rule confused it | Both reworded |
| Who acts when the founder can't be reached | Chosen: a second person with their own access before the first real firm starts. Not done yet |
| Where the firms' contacts are kept | Chosen: a shared password manager. Not set up yet |

## Assumed by Claude

- The stop switch is the incident to practise, because the step names it. The founder may pick another.
- A drill at the founder's computer counts, because the runbook itself says that only that computer has the access.
