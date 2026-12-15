# Step 22: bootcamp feedback

| Date | What happened (logged by Claude) | What I learned |
| --- | --- | --- |
| 15 Dec 2026 | Muhammad's three risks before building were designing screens before agreeing the concept, a generic look with no journey, and testing live too late. A tiny live spike went into Claude first, then a clickable prototype of the whole journey (progress, tasks, review, approval page), before any real screen was built. | |
| 15 Dec 2026 | Live in Claude, the screen's "Open December 2026" button did not send its message straight away: Claude asked the person first ("wants to send Claude a message… These are the app's words, not yours"). Tests could not have shown this; it is the host's own guard. | |
| 15 Dec 2026 | Claude first repeated the whole list under the screen, even though the result told it to say one line at the end. Moving that note to the top of the text fixed it in the next live run. Where a note sits in a tool's text changes what the model does. | |
| 15 Dec 2026 | After the mid-review Muhammad answered "not sure" to both questions and asked to think about all scenarios and test. Writing the scenarios down found three real faults: a viewer told "Nothing to answer" when one thing waited, a break hidden from the review view, and no way to refresh a stale screen. | |
| 15 Dec 2026 | Breaking guards on purpose found four tests that passed for the wrong reason (a viewer's data, a button with no words, marks for entries that do not wait, a skipped door check). Each was tightened until it failed when broken. The screens had also never been typechecked: the web config included only `src/`. | |
| 15 Dec 2026 | The step names a Durable Object per firm and person for the half-finished review. A new Durable Object class needs a remote migration, which waits for the founder's approval, so the marks went into the firm's existing coordinator object under the person's key. Written up as a deviation in `NOTES.md`. | |

## Assumed by Claude

- These rows come from this thread and the evidence folders; Muhammad fills "What I learned".
