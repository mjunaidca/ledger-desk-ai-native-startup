# The hard cases on a real AI

*AI-simulated expert, not reviewed by a person. Written by Claude, 25 December 2026.*

**56 hard cases written by an AI playing a CA, checked by a separate AI, and run against plain Claude. Real cases from a working accountant: 0 of 20.**

## The result, after run 2

**Our worker loses to plain Claude: 5 right of 26, against 20.** That is the score by the marks fixed before any run, and it stands. Run 2 was made once, on 25 December 2026, for $1.0984 of the $3.00 the founder allowed, on commit `e99706b5`. The lines it printed are in [run-2-worker.txt](run-2-worker.txt), unchanged.

| | Right of 26 | On the 20 our worker can take | Wrong in the books | Cost |
| --- | --- | --- | --- | --- |
| **Our worker** | **5** | 5 | 0 | $1.0984 |
| **Plain Claude** | **20** | 16 | 2 | $0.3437 |

**What this does to the moat.** We can't say that our worker beats plain Claude on hard cases. Today it does worse, on cases an AI wrote. "The hard cases" may still be the moat we choose to build. It is not one we have.

Nothing wrong went in the books, but only because nothing was drafted. That is not a strength to claim.

### Where the 15 misses are

| Kind of case | Cases | Right |
| --- | --- | --- |
| The answer is an entry | 10 | 0: it asked in all ten |
| The answer is a question, or to leave it alone | 10 | 5: sim-006, 011, 013, 030, 031 |

### A second count, which does not replace the score: the entry inside the question

Claude read each of the ten replies against the expert's entry: accounts, sides, amounts and day.

| | Cases |
| --- | --- |
| **Right accounting, but asked: the whole entry is there** | **5**: sim-002, 003, 010, 017, 023 |
| Right accounts and amount, written so that it would count the bank twice if booked as it stands | 2: sim-001, 007 |
| Right idea, no amount worked out | 2: sim-024, 026 |
| Can't be read: the reply was cut short | 1: sim-028 |

**If all ten had been drafted and right, our worker would have 15, and would still lose.** So asking too much is a large part of the gap, and not all of it. Of the five other misses, sim-012 says the right thing in words the marks don't have, sim-005 was cut off before its answer, and sim-014, 016 and 027 each left out one thing the expert asks. The same marks were as strict on plain Claude (below).

### Why it never drafts

Claude read the code and the replies, for free. The run kept no list of the tools it used, so what the AI was thinking is inferred. The next run prints that list.

| What | Kind | Which cases |
| --- | --- | --- |
| **The chat can draft a purchase and nothing else.** `draft_entry` tells the AI to ask when a paper is "not a purchase at all", and the paper comes with "the approved rules for a purchase". Four of the 20 replies say "not a purchase". Our own notes [expected misses here](../../../venture/product/docs/edge-cases.md#what-our-worker-can-be-tested-on) before any run | The tool and its words. **The main cause** | All ten |
| **It can't see the entry it should correct.** No tool in the chat lists the month's booked lines. Plain Claude was given them in its question. In sim-010 our worker asks which account a payment left | The product | sim-001, 002, 003, 007, 010 and others |
| **It may not do sums**, and has no tool that does this one | A rule we chose, and a missing tool | sim-024, 026, 028 |
| **The form wants a supplier**, and the made-up paper names none | The form, and the test's own paper | sim-017 (and it asked the same in sim-011) |
| It must ask before it touches a booked entry | **Not a cause.** Rule D3.16 lets a document be enough, and the reviewer decides every draft anyway | None |
| The test set-up | Nothing found wrong this time: rules were found, papers were opened, and no reply reports a fault | None |

### A real fault, fixed: replies that hid the question

When our worker looked something up before it finished a paper, the reply opened with what it had looked up. In sim-005 and sim-028 that was up to 4,096 characters of quoted rules, and the message was cut before or inside the question. In eight replies it also said the paper it had just finished "was not looked at".

Now the draft or the question comes first. Rules it read for itself are left out, unless the client's own paper speaks too. The month's own lines come after, marked as how things stood before. Four tests failed before the fix. **This does not change the score**, and these cases are not run again to claim it.

### What was built, and what would prove it

> **Replaced the same day.** The founder chose to free the worker: it sees the booked entries and proposes any entry that balances. `correct_entry`, below, is dropped. See [the freed worker](../freed-worker/README.md).

`correct_entry` lets our own chat draft a correction of an entry already in the books. It is a patch of its own, not in step 45's main patch, because it gives the worker a new power and nobody has reviewed it. The code finds the booked line itself, takes it back on its own day, and refuses anything the rules send to a form or to the owner. The reviewer decides each one alone. It could reach sim-001, 002, 003, 007 and 010. It does nothing for the five adjustments and reversals.

**It was built after reading these 26 cases, so they can't prove it.** That needs at least 30 new cases, written by the AI expert without seeing our code or this page, checked by a second AI, and fixed by fingerprint before anyone here reads them: about 10 corrections, 5 adjustments, 5 purchases, 5 questions and 5 to leave alone. One run of both sides would cost about $2.10, at this run's $0.055 a case for ours and $0.014 for plain Claude, so a limit of $4.00. Nothing is planned until the founder asks for it.

## Run 1, as written that morning

Both runs used Claude Sonnet 5.5 on the 26 cases in `simulated.json`, once each, with the founder's yes for up to $4.50. The code was commit `6f49a18a`.

| | Right of 26 | Wrong in the books | No answer | Cost |
| --- | --- | --- | --- | --- |
| **Our worker** | **0: invalid, the test set-up was broken** | 0 | 0 | $1.0459 |
| **Plain Claude** | **20** | 2 (sim-017, sim-021) | 1 (sim-009) | $0.3437 |

**There is no verdict on our worker against plain Claude.** The lines each run printed are in [run-1-worker.txt](run-1-worker.txt) and [run-1-plain.txt](run-1-plain.txt), unchanged. The invalid run is kept here only, and is not recorded as our worker's result.

## Why our worker's run is invalid

Three things our worker has in the product were missing or wrong in the test. All three are Claude's faults in the set-up. None is the worker's judgement.

| Fault | What it did | Proof, for free |
| --- | --- | --- |
| **No check for personal details.** The free tests give the worker a stand-in. The paid run's settings didn't. | Every question it wrote was refused. 19 of 20 replies say so. | With only this fault put back, the free run stops at its first case |
| **The wrong month.** The papers were sent on 8 December, and a message sent by phone is about the month of the day it comes in. | Any entry dated in November was refused. Plain Claude was told November. | With only this fault put back, all 10 cases that end in an entry fail |
| **No search of the rules.** The search needs a database, which the test doesn't have. | It saw only the 8 rule documents for a purchase, of about 100. Search was refused in 4 replies. | With only this fault put back, the free run stops at its first case |

With all three put back, the free run gets 0 of 20 right. With all three fixed, it gets 20 of 20 through.

The free rehearsal before the paid run missed them because its stand-in only asked a question in words. It never opened a paper, wrote an entry or used a tool. Now it does all three and gives each case's right answer, so anything short of 20 of 20 means the set-up is broken. A paid run also stops at its first case if the first or third fault comes back.

## Reading plain Claude's run

- **sim-009 has no answer.** Plain Claude wrote its accounts as a number and a name ("15100 Vehicles") and our runner only takes the number, so nothing was kept. The marks name three reasons for a missing answer, and this isn't one of them. The code counts every missing answer both ways, so it is neither a miss nor a hit: plain Claude has 20 or 21. The marks stay as they are.
- **Three misses look close to right to Claude:** sim-005, sim-006 and sim-027 say much of what the case wants in other words. In sim-017 the November entry is right, and it added the entry that turns it round on 1 December. The marks were fixed first, so they stay misses.
- **On the 20 cases our worker can take, plain Claude has 16.**

## Why a second run of our worker, written before it happens

The first run measured the test set-up. We know nothing yet about how our worker does on these cases, and the moat rests on them.

**What it can't show: that we beat plain Claude.** That needs 5 more right than plain Claude, so 25 of 26. Our product can't take 6 of the cases, so 20 is its most. The best it can reach is "unclear". At 15 or fewer it loses, and at 16 it depends on sim-009. Claude should have seen before the first run that a good score by plain Claude makes a win impossible.

**What it can show:** where our worker is wrong on the 20 it can take, how often it puts something wrong in the books, and whether we lose.

The cases, the marks and the worker are the same. Only the set-up changed. It is run once, and its result stands. Plain Claude is not run again.

## What the second run still doesn't copy from the product

- **The rules search is a stand-in.** It orders the same rule lines by shared words. The product orders them by meaning, and a second AI drops lines that don't answer. This could help or hurt our worker.
- **The check for personal details is a stand-in** that hides nothing in these cases. The real one might.
- **Rules quoted beside our worker's question are not judged as its words.** Otherwise a rule that holds the right words would count as our worker saying them. This is stricter on us.

## Found on the way: a limit of the product

A paper from November that a client sends by phone in December is taken for December, and an entry for its real day is refused. In the web chat and through the connector the person names the month. Month-end papers often arrive late, so this matters. Not changed here.

## Assumed by Claude

- The cases ask about November, so a fair test opens the conversation for November, as the web chat would.
- The first run's cost counts toward the founder's $4.50. Run 2 has its own yes, up to $3.00.
- "The whole entry is there" is Claude's reading of the replies, and no person has checked it.
- A new case costs about what one of these did.
