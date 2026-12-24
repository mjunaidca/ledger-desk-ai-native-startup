# Minimum spec

*Step 42, 24 December 2026. Drafted by Claude from book lesson [33.2](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/write-the-spec/) and the evidence rule in [`scope.md`](../scope.md). Approved by the founder on 24 December 2026 ("Reviewed and approvng all temps").*

**No feature reaches Claude Code or Codex until every line below has an answer.** "None" is an answer if it says why. If it takes more than a page, the feature is too big. A bug fix needs only lines 1, 3 and 4.

Copy from here:

```markdown
# Spec: <name>

1. **Problem.** Who is stuck, doing what, and what does it cost them? No solution in this line.
2. **Evidence.** The scope rule's four tests, each pass or fail, with the file that shows it:
   a. A signed engagement needs it.
   b. We hold the data, with written permission.
   c. The expert has approved the rules, if it changes books or workpapers.
   d. It uses the door, the two walls and the case file.
   Any fail: stop, and add it to the "waits" table in scope.md. An exception is the founder's, in the decision log.
3. **Done when.** One sentence a stranger could check. Written by the founder.
4. **Failure cases.** Each becomes a test that is seen failing before any code:
   - the same call arrives twice
   - the next step fails after the save
   - someone else writes at the same moment
   - a person says no, or never answers
   - each error message: is it true?
   Check the outside system itself, never the worker's own "done".
5. **What it changes outside.** Each side effect, who approves it, and the key that stops it happening twice.
6. **Tenant impact.** Which firm's and client's data it reads or writes, where the firm comes from (the sign-in, never input), and the cross-tenant test that covers it.
7. **Personal data.** What it touches, where that goes, and how it is deleted.
8. **Cost impact.** Per client month, in dollars: model calls, storage, people's minutes. Measured or guessed? Does $25 still keep the 70 percent floor?
9. **Not doing.** What someone will ask for that this leaves out.
10. **Undo.** How it is switched off or rolled back.
```

First feature through it: [the weekly metrics brief](spec-weekly-brief.md).

## Assumed by Claude

- The lesson has no "Done when" line; lines 1, 2, 3, 6 and 8 come from this step's README.
- Lines 7, 9 and 10, and the short form for bug fixes, are Claude's additions.
