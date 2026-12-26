# The freed worker

*Written by Claude, 25 December 2026. Built and tested with no AI spend. A real AI used it the same day: [29 of 30 new cases right](../three-way-test/README.md), with plain Claude at 30. It is not a moat: anyone can give Claude such tools.*

The founder's pick that day: "Free our worker: it sees the booked entries, does the accounting and proposes any entry. Code only guards safety, and a person approves."

## What changed, in our own chat only

| Before | Now |
| --- | --- |
| It could draft one purchase from a paper, on a form | It proposes any entries that balance: up to ten from one paper, forty lines each (`propose_entries`) |
| It couldn't see what was already booked | It can look through the month's entries (`month_entries`) |
| It was given 8 of the rulebook's 126 numbered rules, and could search for the rest | It has a list of all 143 rule documents and can read any (`read_rules`) |
| It was told not to work anything out | It does the accounting, and shows its working to the reviewer |

The tools an AI app gets through our connector are the same as before.

## What the code still refuses

A paper we never received; an entry that doesn't balance; a line of zero; an account the client doesn't have; a day outside the month; a rule nobody approved; the same entry twice; a paper that was already finished. All entries from a paper are checked before the first is proposed.

**A person approves every entry.** Any entry that is a judgement, and not one plain purchase, needs a decision of its own and can't ride in a batch. The reviewer sees the working, a low confidence, and whether the same amount is already in that account. The working is never written in the client's books.

## Proof

- [19 of 19](break-freed.txt): each check was taken out on purpose, and a test failed each time (`break-freed.mjs`). The first run caught 18; a test was added for the last.
- 2,543 of 2,543 Worker tests passed on 25 December 2026.
- Database tests: all passed but three. Two script tests fail in the same way without this change, on this cloud computer. The third says the built screens are older than their sources; it passes once they are built again, which is done when the patches are joined.
- With a made-up AI that gives the right answer, all 26 old cases get through, 6 of them for the first time. That proves the way is open, and nothing about what a real AI would answer.

## What is not known

- How much better it is than the old one. 5 of 26 was for the old tools on other cases, and stands.
- Whether our rules help. [One test](../three-way-test/README.md) couldn't tell.
- A freer worker can be wrong in more ways. The reviewer is the guard for that, not the code.

## Assumed by Claude

- "Safety" is the list above. Whether an entry is good accounting is left to the AI and the reviewer.
- The limits of ten entries and forty lines are Claude's.
- 126 counts the rules with a number under a letter; the build holds 143 documents, with the parts that say how to use them.
