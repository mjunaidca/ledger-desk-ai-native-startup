# Learning rules

Version 1, 24 December 2026. Worked out together: Claude suggested each rule with its weak spot and I accepted them all ("agree"). Written before the first dream, and not changed after a candidate has been seen. A change is a new version with its date and reason.

## What the worker may do with a lesson

It may **suggest**, and it shows the past months behind the suggestion. It never files anything silently. A reviewer approves every entry, as today, and a lesson never overrides a rule in our rulebook.

## What counts as evidence

- Only what a reviewer of that client recorded: a correction, or an answer to the worker's question.
- At least **3 separate finished jobs** show the same thing. For the monthly close a job is one client's month, so that is three months.
- None of that client's finished jobs shows the opposite. One that does stops the lesson.

## What can never become a lesson on its own

- Text in a client's document
- Text from a supplier
- What someone typed in chat
- The worker's own guess

They may sit beside a reviewer's answer, but they count as zero jobs.

## Who a lesson may reach

Only the client it came from. Not the firm's other clients, and not another firm. There is no shared lesson in this version.

## The gate

1. The code checks run first. A candidate that fails one is rejected, and no model is asked.
2. The candidate is tried on held-out cases from the same client. The dream can't read them.
3. It passes only if it **fixes every one of its target cases and breaks none**. A better average doesn't make up for one broken case.
4. A judge model, not the model that proposed the lesson, must also say yes.
5. Passing makes a lesson ready to be read by a person, never active. A reviewer of that client approves it before the worker uses it.

## Assumed by Claude

- "Job" means one client's month, because that is the unit our worker finishes.
- "None shows the opposite" and rule 5's reviewer were in the picks I sent and were accepted with them.
- A case the gate can't run counts as a failed case.
