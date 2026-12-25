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

## The tabletop drill, 25 December 2026 (an AI as the second person)

**On paper, with made-up data. The second person was an AI, and no other person took part.** The founder played the founder and made the five decisions. Nothing was touched on staging or production. The step asks for a drill with a partner or a friend, and **that part is still not done**: the [30-minute sheet](incident-drill-sheet.md) is waiting for it.

The call was the sheet's own. Behind it was the part of the runbook never tried before: the entry named a client of **another firm**. The [made-up incident](../../../step-35-production-ready/evidence/incident-drill-tabletop/scenario.md) was written before the helper started, and [what the helper said](../../../step-35-production-ready/evidence/incident-drill-tabletop/helper-turns.md) is kept.

| Clock (UTC) | In the story | What happened |
| --- | --- | --- |
| 08:07:57 | 02:10 | The call was read to a fresh AI that had only `runbook.md` |
| about 08:08:29 | 02:11 to 02:15 | Its first answer: incident 5 found, the work stopped before any question, then the questions |
| after 08:08:39 | | First try at the founder's call, not counted: Claude had not saved the helper's notes |
| by 08:11:46 | 02:16 | The founder called, what happened told, the message to the firm drafted |
| 08:12 | 02:16 | Five decisions put to the founder |
| 10:13:04 | 02:16 to 02:20 | The founder's five answers came, and Ledger Desk was closed for every firm in the story |
| 10:13:17 to about 10:13:52 | 02:20 to after 09:30 | A third fresh AI with the same notes sent the message, reopened the firm's work and wrote the closing message |

The two hours between 08:12 and 10:13 were the founder away from the keyboard, not time in the drill.

An AI's seconds say nothing about how long a person would need.

**The founder's decisions, by letter:**

| Question | The founder's answer |
| --- | --- |
| What happens to Ledger Desk right now? | Close it for every firm |
| What does the helper tell the firm that called, within the hour? | The entry looks wrong, the AI is stopped, don't approve it, and the name may belong to another firm and is being checked |
| When is the other firm phoned? | Tonight, as soon as it is known whose client it is |
| What must be true before it opens again? | The reported case is tried again and refused, every test that keeps firms apart passes, and someone other than the founder has looked |
| The founder can't be reached: what may the helper do? | First answer: only phone the firms and ask them to stop their own AI. **Final answer, at 12:37 UTC: close Ledger Desk for everyone, after four checks** |

**Where the first and last answers pull apart** (Claude's argument, 25 December 2026). With the founder awake, a leak closes the product in four minutes. With the founder asleep, it stays open to every firm until they wake, because a firm's stop switch stops the AI's new work and hides nothing. The helper also has no list of firms to phone.

The founder answered that a false closing causes frustration too, and asked how to handle it. Claude proposed four checks before a helper may close, and a quick reopening with a message to every firm after a false alarm. The founder then chose closing. The rule is in the runbook and **is not in force yet**: it needs the helper's own access to that one switch and the list of firms' contacts. The drill itself was played with the first answer; the new rule has not been drilled.

| What the helper found in the runbook | What we changed |
| --- | --- |
| Nothing says to wake the founder for a wrong entry, only when the kind of trouble is unclear | Incident 5: call straight after the stop, and at once for another firm's data |
| "Call twice", and no number or place to find it | The page says the number belongs on the printed copy, never in the repository. **The founder still has to write it there** |
| The message needs the time of the call, and no step says to note it | Added to the list of what to write down |
| Can an entry approved a minute ago still reach the books after the stop? Can a reviewer still reject? | Answered from the code and its tests |
| Closing the address also shuts the approval page and every firm's stop switch | Said on the page |
| No words for "another firm's data was seen", and two rules for who tells the firm | Two texts added. Whoever took the call tells the caller's firm within the hour; the founder phones the other |
| Is a name nobody recognises enough to close everything? | Yes, by the founder's decision |
| The founder doesn't answer during a leak | The helper may close Ledger Desk after four checks, by the founder's final decision; not in force until the access and the contacts exist |
| No order for ending it: reject, switch off, carry on | Written down |
| How is the reported case tried again while the address is closed? | **Not answered yet.** Try it on staging first is the likely way; nobody has done it |
| Other firms hear nothing when the product is closed on purpose | **Not solved.** It needs the list of contacts, which is not set up |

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
- 25 December 2026: another firm's data was chosen as the tabletop incident because the page had never been tried on it. The founder may pick another for the drill with a person.
- Three AIs in a row count as one helper, because each had the notes of the one before.
