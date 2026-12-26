Done when:

Route: On my own
Hours:

# Step 48 notes: Build go-to-market

*Set up by Claude on 24 December 2026 while the founder was away. The empty lines are the founder's.*

## What was done

*Written by Claude, 24 and 25 December 2026.*

Claude drafted the go-to-market documents and built the weekly report. On 25 December the founder asked Claude to rethink the strategy. Claude proposed a narrower plan; the founder kept the order of 24 December, and the files follow that choice. **Nothing was sent or published.** The founder has not read or approved any of it yet.

- [Segments](../venture/docs/gtm/segments.md), [messages](../venture/docs/gtm/messages.md), [brand voice](../venture/docs/gtm/brand-voice.md) and its [skill](../venture/skills/brand-voice/SKILL.md)
- [Sales playbook](../venture/docs/gtm/sales-playbook.md)
- [Pipeline](../venture/docs/gtm/pipeline.md), with two content drafts and a weekly schedule for the report
- [Weekly report, 25 December](../venture/docs/gtm/pipeline-report.md), from [this tool](../venture/toolkit/gtm-pipeline/README.md)

**What the report says:** 0 paying customers, 5 talks, 137 firms contacted or met. Every stage after the first talk is empty. Step 41's cold email won no customer, so its cost per customer is "none won yet".

**What was checked:** 25 of 25 report tests pass, and the tracker checker's 50. Each guard was broken on purpose and a test caught it, 43 of 43, and four ordinary updates of the cost file left every test passing ([record](evidence/broken-guards.txt), 25 December, after Codex's second review). The report's numbers match step 41's funnel. Both commands of the proposed schedule ran by hand; with a name typed into the deals file, both failed and no report came out.

## Claims we can't prove

The full list is in [messages.md](../venture/docs/gtm/messages.md#what-we-may-claim). The main ones: it saves time, firms use it, it's better than QuickBooks in Claude, it connects to QuickBooks. No message says any of them.

## Main decision

The segments, and the order to open them.

Firms near the founder first, then US practices, with US trades owners closed ([the order, and what stays open](../venture/docs/gtm/segments.md#the-order)).

**Who decided:** the founder, on 25 December 2026. Claude recommended this order on 24 December and the founder accepted it. On 25 December the founder asked Claude to rethink it. Claude argued for a narrower plan (only firms known to keep clients' books, one aim, no cold email) and put both on a card. The founder chose to keep this order. The step wants the founder's pick before the AI's; here the pick came after, and against Claude's second recommendation.

My reason:

## Three things that could go wrong

1.
2.
3.

## Where this differs from the step

*Written by Claude, 24 and 25 December 2026.*

The step wants the founder to choose the segments and their order before the AI builds. The founder was away and asked for as much work as possible, so Claude drafted all three candidates in alphabetical order, with no recommendation. The step also asks for a content and outreach pipeline on a schedule, and for a report that runs on one. The report's schedule is ready and starts with the founder's push. Outreach has been paused since 9 December, so its task and the content task are not scheduled. The step takes the brand voice from case results; there are none, so it comes from our corrected emails and the security page. The work was done in the cloud, not in the founder's local clone.

## Not done yet

- The founder's own reason for keeping the order
- The founder's reading and approval of the messages, voice and playbook
- The report's first scheduled run (the first Monday after the push)
- The co-founder talk ([questions ready](evidence/first-salesperson-questions.md))
- The three tests of the brand voice skill in a new session

## Codex's review, and what was done about it

Codex read this step on 24 December 2026, before the fixes below, and graded it **5 out of 10**. Claude made one round of fixes the same day. Codex looked again on 25 December: see the next section.

| # | What Codex found | What was done |
| --- | --- | --- |
| 2 | Something recorded on a Monday after 07:30 was in no weekly count | **Fixed.** A week is the seven days before the report |
| 3 | Two channels with one ID, or hours that aren't a number, gave wrong sums | **Fixed.** The report refuses them |
| 4 | A firm that said no after a trial stopped the whole report, and a deal could jump straight to "paying" | **Fixed.** The talk and its deals stay on record, and stages are taken in turn. The tracker's checker now lets such a firm keep its talk date |
| 5 | The drafting tasks could draft twice, and didn't fit a first batch of introductions | **Fixed in the instructions.** Neither task is scheduled, and neither was run |
| 6 | The price left out $0.25 for each transaction above 400 | **Fixed** in the messages, the playbook and the segments |
| 7 | Two sums could be wrong without a test failing | **Fixed.** The cost test has two customers, and every baseline figure is compared with step 41's page |
| 8 | Some market counts were wider or narrower than their label | **Fixed.** Each says what it counts |
| 9 | Some drafts didn't say who is writing, or gave no easy way to say no | **Fixed** |

Not fixed, and why:

| # | What Codex found | Why it stays |
| --- | --- | --- |
| 1 | The public report prints words from `channels.json` as they are | Left on 24 December, and that was wrong: Codex raised it again. **Fixed on 25 December,** below |
| 5 | A draft that is lost after its line was written is not made again | Changed on 25 December, below |

## Codex's second review, 25 December 2026

Codex read the step again and graded it **5.5 out of 10**, with seven findings. Claude checked each one against the files. Six held in full and one in part. Each fix in the report's code has a test that failed first ([the trials before and after](evidence/codex-second-review-trials.txt)). Codex has not looked at these fixes.

| # | What Codex found | Did it hold? | What was done |
| --- | --- | --- | --- |
| 1 | A person's or firm's name typed as a channel's label, state or note came out in the public report, and one error repeated what was typed | Yes. Tried: the name was printed | **Fixed.** Every label is now fixed in the report's code. The cost file holds numbers, dates and a state from a list. Any other field stops the report, and no error repeats what was typed |
| 2 | One more hour on the cold channel made a test fail, and the workflow runs the tests before the report, so an ordinary cost update would have stopped Monday's report | Yes. Tried: 1 of 20 tests failed | **Fixed.** The tests use their own fixed costs. Four ordinary updates are now tried on purpose, and all tests must pass |
| 3 | The drafting tasks have no schedule; two outreach runs at once could take the same firm; a failed look at a firm's site left the firm marked as drafted; the "40 research emails" have no list | Yes | **No schedule was made, and none will be while outreach is paused:** the pipeline page and both task files now say so in their first lines. The outreach instructions now read the site before they reserve a firm, mark "started" and "drafted" apart, and allow one run at a time. The pipeline page says that no list of 40 practices exists |
| 4 | Swapping two channels' tracker lists moved 132 cold contacts to "people the founder knows"; the US segment was named "1 to 10 staff" though no firm's size is known | Yes. Tried: 132 moved | **Fixed.** Which first contact belongs to which channel is fixed in code, with a test. The segment is now "US accounting practices", and the segments page says the size is an aim |
| 5 | Ten people asked for an introduction would show as zero until a talk, and the leads "reported elsewhere" were free text | Yes | **Fixed.** Asks are recorded as a date and a count and shown in the report from the day they are made. The leads reported elsewhere are two numbers and a date. They still stand outside the tables, because they have no row in the tracker |
| 6 | 730 is a count for the whole country under "near the founder"; 89,635 is a stand-in; a content draft calls the double payment a planted mistake | The first two, yes. The third, no: the sample client is built with that payment in its books twice, and week 1's table counts 3 of 3 planted problems | **Fixed** the two counts: both now say "not known" first. For the draft, the sources are now named above its text |
| 7 | Some drafts for firms nearby, and the investor text, didn't say who is writing and from where | Yes | **Fixed.** Each now opens with the name, founder, accounting training and the place |

Not fixed, and why:

| What | Why it stays |
| --- | --- |
| Two outreach runs started in the same second could both pass the "no other run" check | The task is paused and has no schedule, and the founder starts each run by hand. A real lock needs a place both runs share, which is a choice for the day it is resumed |
| A name typed into a `source` line of the cost file | The report never prints it, and a test shows that. The file itself is public in Git like every other file, so the rule "no names in Git" covers it, and the file's first line says so |
| The academy's own example says Ledger Desk "sells to three segments" | It is in the academy's README, which this fork doesn't edit |

## Dr. Gilsdorf rounds

*Claude's grades, 24 December 2026.* Round 1: 5/10, the messages mixed proven and unproven claims, a content draft said something the rehearsal record doesn't show, and the playbook had one session count wrong. Round 2: 6/10, those are fixed; what is left needs the founder. Round 3, 25 December: 6.25/10, after Claude argued for another plan and the founder decided. Second AI: 5/10, before the fixes above.

| Rubric line | Points | Claude | Why |
| --- | --- | --- | --- |
| Real evidence | 2 | 1.25 | Real sends and talks, no customer; no segment has proof |
| Builds what the step asks | 2 | 1.5 | Every document exists; the report's schedule hasn't run yet |
| Tested and measured | 2 | 1.25 | The report is tested and matches step 41; the skill and the messages are tried on nobody |
| Honest reasoning | 1 | 0.5 | Gaps are stated. The founder chose between two plans, against Claude's second recommendation; the reason is still to come |
| Safety, isolation, privacy and spend | 2 | 1.75 | Nothing sent, IDs only, no key, no AI cost for the report |
| NOTES in my own words | 1 | 0 | Empty until the founder writes |
| **Total** | **10** | **6.25** | Below the pass mark of 7 |

## Practice

Practice:
Missed:

## Assumed by Claude

- "Complete max work" covers drafting before the founder's choice.
- "Use them" accepts the six recommendations. It doesn't approve sending any message or restarting outreach.
- The founder's tap on "Keep yesterday's order" keeps the whole plan of 24 December, with its 40 research emails still waiting for a "resume".
- Codex's second review is reported from its written findings; Claude tried findings 1, 2 and 4 itself and read the files for the others.
- Six channel states are enough for now.

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
