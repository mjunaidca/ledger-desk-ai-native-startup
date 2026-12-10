# Dry run of the two question lists (10 December 2026)

> **Not interviews. Not evidence about any customer. Not my spoken rehearsal.** Eight made-up people (six at first), written by Claude, asked by Claude and answered by Claude. Nothing here goes in the tracker, and nothing here counts toward any test.

> **Updated on 10 December 2026 at 11:24 UTC (by Claude).** Most of this page describes the first run of that morning, with six made-up people. Later the same day two more were added: DRY-O-D, an owner with no shortfall, and DRY-P-D, a practice that sends work outside the US. Each record is now also read out of the answers by a program (`derive.ts` in the scorer's folder) and compared with the one kept by hand: 135 of 170 readings by the program, 35 by hand. The call script lost its question about recording, because no call is recorded, and the timing was measured again at 11:01 UTC. The current figures are in `dry-run.md` here and in section 7 of the guide, under "Time". The timing table below is the first measurement (09:46 UTC), kept as the record. Where this page and `dry-run.md` differ, `dry-run.md` is right. 17 of the 67 questions in the owners' list and 4 of the 62 in the practices' list are asked of nobody; `dry-run.md` lists them at its end. A second round of deliberate breaks found that 56 of the checks on these conversations have no test proving them (`venture/toolkit/problem-test-scorer/evidence/broken-guards-round-2-2026-12-10.txt`), so a "yes" in `dry-run.md` under "Checks" is weaker than it looks until they do.

Written by Claude on 10 December 2026, after I put steps 9, 10, 11 and 13 in Claude's ownership that day (typed in chat: "9, 10, 11, 13 are in your ownership", spelling fixed). I had not read it when it was written.

## Why it was done

That morning Codex's reviews of steps 9 and 11 found the same two gaps. The scoring rules in `venture/docs/problem.md` had never been applied to a whole conversation, and the two lists in section 7 of `venture/docs/discovery/interview-guide.md` had never been run from start to end or timed: the lengths written beside them were estimates from one rehearsal of a shorter list.

A rehearsal needs me, and an interview needs a real person. This is what could be done with neither: ask every question in the live lists, in order, of made-up people, write down what I would write down, score it with the rules, and time the words.

## What is here

| File | What it is |
| --- | --- |
| `cases.json` | The six made-up people. For each: every question asked, each made-up answer, what would be written down after each part, the record that is scored, and the score expected for it, worked out by hand from the rules |
| `dry-run.md` | Printed from `cases.json` by the script: the checks, how each person scored, the time tables, and each conversation in full with its record. Never edited by hand |
| `timing.json` | The speech lengths behind the time tables |

The code is in `venture/toolkit/problem-test-scorer/`: `dry-run.ts` prints the report and does the timing, `dry-run.test.ts` holds the checks, and `score.ts` is the rules (`SPEC.md` there describes them).

## The six made-up people

| ID | Case | What it is there to try |
| --- | --- | --- |
| DRY-O-A | Ordinary owner | Two clear gaps from unpaid finished jobs and a short week found out about late: O1, O2 and O5 all count |
| DRY-O-B | Owner with missing answers | Can't give one gap's size, another's cost, or the day they found out: "not measured" on O1 and on O2 |
| DRY-O-C | Mixed owner | One gap with a known low cost, one unknown, one from another cause; knew about the short week 20 days ahead: doesn't count on any |
| DRY-P-A | Ordinary practice | Late in 2 of the last 3 months and turned 3 clients away for lack of room: P1 and P5 count, P4 doesn't |
| DRY-P-B | Practice with missing answers | A month it can't give, a fee it can't give, never looked at sending work abroad, a bar that covers one client: "not measured" on P1, left out of P5 |
| DRY-P-C | Mixed practice | No late month, an AI tool it has used for under 3 months, an insurer's rule still in force, fees given as a range: left out of P4, doesn't count on P1 or P5 |

A few people on each side are far too few for a verdict, and the script checks that it gives none: with the eight, O1 reads "not finished" with 4 of 10 places filled, and P1 reads "not finished" with 2 of 5. (With the first six, O1 had 3 of 10.)

## How it was done

1. Each conversation was written by asking that person's live list, one question at a time, and writing a short made-up answer to each.
2. After each part, the line I would write down was added; at the end, the record the rules are scored from.
3. The standing expected on each test was worked out by hand from `problem.md`, section 3, and written into the case.
4. The checks in `dry-run.test.ts` then have to pass: every question asked is word for word in that person's live list (a reworded question fails the check); every conversation opens with the consent script as `consent.md` has it; the consent lines, the screen and the scored questions come first; each record scores as the case expects; and three people give no verdict.
5. For the timing, each part's words were turned into speech with the Mac's `say` tool and the length of the sound file was read. The sound files are thrown away.

## What it found

**Filling in the records (09:21 UTC).** Nine places where a list did not ask for something the record needs, and two rules that did not say what to do with an answer. The list changes are entries 23 to 31 at the end of section 7 of the guide (for example: no question fixed which week O2's days are counted back from; no question told an outside bookkeeper from an employee). The two rule additions are in `problem.md`, section 3: a fee given as a range is taken at its midpoint (point 5), and a bar that covers only some clients is "not confirmed" (point 4).

**Timing (09:46 UTC; the first measurement, since replaced by the one at 11:01 UTC).** Speech only, with one-line made-up answers. The tool spoke at 167 to 175 words a minute. "Seconds each answer can have at most" in the table is an average over the questions, not a limit on any one answer.

| | Owners | Practices |
| --- | --- | --- |
| Questions in the whole must-ask list, follow-ups included | 53 to 61 | 39 to 44 |
| The whole list, said aloud | 5:04 to 5:35 | 4:31 to 5:05 |
| The consent lines, the screen and the scored questions, said aloud | 4:12 to 4:48 | 3:51 to 4:17 |
| Seconds each answer can have at most in a 10-minute call, scored questions only | 7.9 to 10.8 | 11.9 to 14.0 |
| The same in a 15-minute call | 13.7 to 18.3 | 20.2 to 23.7 |

Two changes followed, both Claude's picks under my delegation and both mine to change (section 7 of the guide, "The order on every call" and "Time"; decision log, step 11, 10 December 2026):

- The questions that feed a scored test now come first on every call. Before, that was the order only for someone who gave a few minutes.
- When I offer a call, I offer 15 minutes. The files had said 10 in one place and 15 in another.

The first timing, at 09:31 UTC, was of the old order. The lists were put in the new order at 09:40 UTC and timed again; only the second timing is kept.

## What it does not show

- **Whether a real person understands a question, answers it, or stays on the call.** The same author wrote the questions, the answers and the rules, so the answers are tidier than real ones and fit the record better.
- **How long a real call takes.** The times are speech only, at the tool's pace: no pauses, no thinking, nothing looked up, no notes taken. A real call takes longer, and by how much is not measured.
- **That these are the right rules or the right questions.** It shows the lists can collect what the rules need, and that the rules give one result for one set of answers.
- **Anything about owners or practices.** No figure here is a finding.

The conversations say the call script as `consent.md` has it now, which asks nothing about recording while no call is recorded (`consent.md`, "Unverified"). Until the second timing they still said the older script, with its question about recording.

## Still mine

- Say both lists out loud from start to end, with someone playing the other side, and time it.
- Read the picks made from this dry run and change any I disagree with.

## Run it again

From `venture/toolkit/problem-test-scorer/`, with no key and no network:

```
npm test
npm run dry-run
node --experimental-strip-types dry-run.ts --time > ../../../step-11-plan-customer-discovery/evidence/dry-run-2026-12-10/dry-run.md
```

The last line needs a Mac, takes about five minutes, and rewrites `timing.json` and `dry-run.md`.
