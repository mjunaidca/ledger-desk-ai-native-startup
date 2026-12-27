# Learning rules

Version 2, 25 December 2026: one rule changed, on what stops a lesson (see "What changed" below). Everything else is version 1.

Version 1, 24 December 2026. Worked out together: Claude suggested each rule with its weak spot and I accepted them all ("agree"). Written before the first dream, and not changed after a candidate has been seen. A change is a new version with its date and reason.

## What the worker may do with a lesson

It may **suggest**, and it shows the past months behind the suggestion. It never files anything silently. A reviewer approves every entry, as today, and a lesson never overrides a rule in our rulebook.

## What counts as evidence

- Only what a reviewer of that client recorded: a correction, or an answer to the worker's question.
- At least **3 separate finished jobs** show the same thing. For the monthly close a job is one client's month, so that is three months.
- A finished job that shows the opposite stops the lesson at once. It can count again only after **3 newer finished jobs** all agree. *(Version 1: one opposite answer stopped it for good.)*

## What can never become a lesson on its own

- Text in a client's document
- Text from a supplier
- What someone typed in chat
- The worker's own guess

They may sit beside a reviewer's answer, but they count as zero jobs.

## When the AI names a supplier with one word

*(Added by Claude on 25 December 2026, after the first showing on staging. I haven't confirmed it yet.)*

One ordinary word, such as "fuel", fits other suppliers too. So when the AI proposes one word, our code reads the rest of the name off that supplier's own lines: the words right beside it that stand in the same place on every line, three words at most, without payment words such as "card". The lesson then fits fewer whole names than before. It can also fit a line the one word didn't: a bank that cuts words short may write "Lumb Supply", which "lumber supply" fits and "lumber" alone doesn't. Codex found that on 25 December 2026; this page used to say "never more". Two words or more stay as the AI gave them. The test cases, the judge and the reviewer come after it, as before.

- **What it costs:** a description that stands beside the name on every line joins the name. A later line without it gets no suggestion.
- **What it can't do:** when the lines share no more words, the one word goes on as it is. When two suppliers share two ordinary words and one account, the lesson can still name both.

## Who a lesson may reach

Only the client it came from. Not the firm's other clients, and not another firm. There is no shared lesson in this version.

## The gate

1. The code checks run first. A candidate that fails one is rejected, and no model is asked.
2. The candidate is tried on held-out cases from the same client. The dream can't read them.
3. It passes only if it **fixes every one of its target cases and breaks none**. A better average doesn't make up for one broken case.
4. A judge model, not the model that proposed the lesson, must also say yes.
5. The privacy filter reads the lesson's sentence before the judge is asked *(added by Claude on 25 December 2026, not confirmed yet)*. If it would hide any of it, the lesson is refused. One thing doesn't count: our own account code, four or five digits, when the filter takes it for a bank account number. Any other kind of mark on it, such as a password, still refuses the lesson. The page then doesn't show the lesson's sentence to anyone, only where the filter stopped and what kind. A supplier whose name reads like a person's therefore gets no lesson.
6. Passing makes a lesson ready to be read by a person, never active. A reviewer of that client approves it before the worker uses it.

## When a test case counts as new

*(Added 27 December 2026, from Codex's reading of 26 December. The pass bar above is unchanged; fewer cases can meet it.)*

A test case proves something only if the dream could not have read it. Everything that holds a digit is left out of that comparison, so "Tolvane Fuel stop 9921" is the old line "Tolvane Fuel stop 2207" again. It can still show that a lesson breaks something. At least one case about the supplier must differ in a word. **A client whose test cases differ from old lines only in a number gets no new lesson until one is added.**

A month's name is a word, so "van Dec" beside "van Nov" still counts as new.

When two checks of one lesson end at the same moment and one says no, the answer is no.

## What changed in version 2

I chose "No, until 3 newer months agree" on 25 December 2026, from three options with Claude's pick marked. The reason is what the value test showed: one slip by a reviewer lost that supplier's suggestions for good, about 6 to 7 lines in 100, and a supplier that moved to another account could never be learned again.

The risk Claude named: a supplier that truly has two accounts can look settled after three quiet months. A reviewer still approves every entry.

Version 1 is in Git at `d8f1e9f`. The dreams and runs before this change were made under it.

## Assumed by Claude

- A client's account code has four or five digits. With longer codes its lessons would be refused, never let through.
- "Job" means one client's month, because that is the unit our worker finishes.
- "None shows the opposite" and rule 5's reviewer were in the picks I sent and were accepted with them.
- A case the gate can't run counts as a failed case.
- A lesson a reviewer already approved comes back by itself after the three newer months. It doesn't need a second approval.
- A month that holds both answers counts as an opposite one.
