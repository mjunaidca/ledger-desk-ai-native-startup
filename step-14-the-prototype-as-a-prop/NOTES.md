# Step 14 notes

Done when five HVAC owners or their office managers have used the Monday cash note on claude.ai by a call, video or email. I've written down what each one did apart from what they said, and solution-concept.md version 2 has a build-or-pivot call for the owner side because of it, by 23 Dec 2026.

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

**Deviations (7 December 2026):** the step asks me to show the prop to five people and watch what each does. We don't know yet whether owners will talk by call, video, text or only email (my point, 11:03 UTC), so the prop can also be used with nobody watching: it ends with a one-line summary of what the person tapped, how many seconds the first choice took and the total time, which they paste into a reply. That line records behaviour, not opinion, but it doesn't keep how long each later step took, where they hesitated or why they stopped, and an owner who opens the link and doesn't reply leaves no record at all. So at least 2 of the 5 sessions are watched live (my decision, "2 looks ok"), and the sessions file says which kind each one was. An emailed session counts only if the person pressed "I agree, open Monday's note" (its summary says `consent: yes`; the line added to `consent.md` with my yes at 12:26 UTC). Second, the step started with 0 interviews done: sessions wait for owners who reply to the step 12 outreach, and the step stays open until five real sessions are in. No session is made up or role-played into the evidence. *(Updated by Claude at 12:35 UTC after the Codex review: the first version said the line shows "how long each step took", which was wrong.)*

*How it turned out (line added 25 December 2026; the paragraph above is kept as written on 7 December):* the step did not stay open for five HVAC owners. The sessions file records five sessions on the evening of 10 December 2026, inside the informal talks that came by warm introduction; none was with an HVAC owner or office manager, and four of the five were shown a different page from the Monday cash note (see [Prototype sessions](#prototype-sessions) below). The file records verbal consent given in each talk and no `consent: yes` summary line ([`prototype-sessions.md`](../venture/evidence/prototype-sessions.md), top paragraph). The paragraph above promised that the sessions file would say which kind each session was, watched live or sent by email. It doesn't: it says what each person did, as I reported it the next day, and not how each session was held (in person, on a call, or with me watching the screen). So "at least 2 of the 5 watched live" is not shown by any file; whether it happened is a question for me.

**Correction, 25 December 2026, later the same day** (my answer: "I sent the link and they told me afterwards"): this differs from what I said on 11 December ("just kept watching the screen and quit"), and from the sessions file's wording that the sessions were held "inside" the talks. The two accounts are not settled, by my choice. So no session is counted as watched live.

## Three things that could go wrong (my words, 7 December 2026, 11:03 UTC)

1. No people to show it to.
2. All leads are on email only.
3. They see it and share "it was good, it worked": generic feedback.

## My prediction before any session (my words, 7 December 2026, 11:03 UTC)

"Initially they will feel excited; now the real expression is what happens when they are on screen. Do they get stuck, or discover and use it end to end?"

## My first pick for the core interaction, before Claude showed its pick (my words, 7 December 2026, 11:12 UTC)

"Given it's bookkeeping, maybe they add a receipt or pick from samples or just type or say 'expense x for this'."

*Claude's pick, fixed before mine (10:57 UTC) and shown after: the Monday cash note. Final, my pick on the card at 11:17 UTC: the Monday cash note. Decision log, step 14.*

## My answers at the middle review (my words, 7 December 2026, 11:36 UTC)

- On the demo: "Honestly the demo is of no value to me, but maybe it is for HVACs."
- If 4 of 5 owners tap "I'll handle it myself", what does it say about O2? "O2 shows that this is not a high-value engagement problem, and the owner is already in the mode to solve it themselves." *(Kept as my second prediction.)*
- Email-only owners: the summary line they paste back is the record (a). On also asking for a screen recording: "Asking for a screen recording, I doubt it will be given."
- Rehearsal now (a): "Be yourself the sceptical one."

- Is a tap on "Books checked, $249" proof that an owner would pay? (11:50 UTC) "No, that is not a proof of payment; it just confirms what they say now." *(I typed "aoy"; I confirmed "say" at 12:42 UTC.)*

## Rehearsal (practice only, not evidence; 7 December 2026, 11:38 to 11:42 UTC)

Claude played a made-up owner (Tampa, 14 staff, does the books himself on Sunday nights, busy and sceptical); I ran the session by picking what to say at three moments. Nothing here goes in `prototype-sessions.md`.

| Moment | What I did | Claude's coaching |
| --- | --- | --- |
| Opening | Consent script, then the task line | Right |
| "So what do I do, just pick one?" | "Whatever you'd really do, there's no wrong answer," then quiet | Right |
| "Where'd you get my payroll number?" | Explained the QuickBooks and bank connection | Pitching: it cost his own answer. Ask it back ("Where would you expect it to come from?") and hold every question until the task is done |

The made-up owner's summary line: `LD14 | first: delay (15s) | tried: delay+self | how: no | approved: none | else: no | plan: not-now | time: 40s`. What it would mean if real: he tried the supplier first, saw it didn't fix the gap, never checked the source, and said he'd call the slow payer himself.

## Practice questions (answered alone on 7 December 2026, sent at 11:11 UTC; scored from the answer key's letters and domain lines only)

My answers: 1 B, 2 C, 3 A, 4 C D, 5 B, 6 A, 7 D, 8 C, 9 A, 10 B.

Practice: 10 of 10 (no misses)

Score: 10 of 10. None marked as a guess. No misses.

## What we did (so far)

- **Core interaction** chosen (above) and written up in `venture/docs/solution-concept.md`, version 1: the solution in a paragraph, the Monday cash note, why it is the riskiest, the six behaviours it measures, what it leaves out, and an "unverified" list.
- **The prop** in `venture/prototype/`: one page (`index.html`) and its sums (`cash-note.js`), made-up firm and numbers, no sign-in, no database, no network calls, nothing saved. 16 tests passed at first (`node --test venture/prototype/cash-note.test.mjs`; also run in the shell on my Mac's Linux VM at 11:24 UTC, Node 22.23.5). The sums were written before their tests, so those tests passed first time; the page tests failed first (`evidence/first-run.txt`). Checked in a phone-sized browser in Claude's cloud shell: no errors, no outside requests.
- **Published** as a Claude artifact, "Monday cash note (demo)"; I shared it by link.
- **Redesigned** (11:55 to 12:00 UTC) after I said it "looks a bit rough" and needed a design that fits HVAC owners: an app bar like the job apps owners use, the shortfall in large red figures, a two-week cash line that drops below zero on payroll Friday, job cards with how long ago each was invoiced, and each choice opening its details in place (a bottom sheet first, replaced at 12:09 UTC because I saw the page jump inside claude.ai). Same data, same choices, same summary line. One test added first and shown failing (the chart's daily balances); 17 tests pass, and 10 guards broken on purpose were each caught (`venture/prototype/evidence/broken-guards.txt`).
- **Competitors:** QuickBooks Online's cash flow planner (tier 2) and Anthropic's financial-services plugins (tier 4, at my request) added to `venture/docs/market.md`.
- **Changes from my review (12:11 UTC, my picks):** no prices on the last screen, replaced by "Yes, show me this with my own numbers" or "Not now"; an optional box at the end ("Is your real problem something else, or is this no use to you?") whose words go into the copied reply, kept apart from the taps; no Google Form ("too generic"), so the reply by email stays the way it comes back. Tests written first and shown failing; a browser check found the box's words never reached the reply (a repeated id), so a test for it was added and failed first (`venture/prototype/evidence/first-run.txt`). 20 tests pass; 13 guards broken on purpose, each caught.
- **Fixes from the Codex review (12:19 to 12:29 UTC, after I shared its review):** see the Codex section below. 22 node tests and 10 browser checks pass; 14 node guards and 6 browser guards broken on purpose, each caught (`venture/prototype/evidence/`). Republished at 12:29 UTC. The 22 node tests also pass on my Mac's Linux VM (12:31 UTC, Node 22.23.5); the browser check runs only where Playwright is installed (Claude's cloud shell).

## Codex review (second AI review, I ran it in the Codex app, 7 December 2026)

Codex graded the prop 5 out of 10. It reviewed an earlier version of the page. What it found and what we did:

| Codex finding | What we did |
| --- | --- |
| "I'll handle it myself" was shown in red as "Nothing changes", which treats handling it yourself as doing nothing and leads the owner | It now only says "OK. You'll handle it yourself." with no verdict (browser check B3). `solution-concept.md` says a tap there can support O2 while questioning our role |
| The conclusions were too strong (a tap on made-up numbers can't show paying; "won't pay for one") | `solution-concept.md` narrowed: measure 5 is interest in a follow-up, nothing more |
| Consent for an emailed session didn't match `consent.md`, and "watched or email" was unsettled | Start button "I agree, open Monday's note" with a consent line; `consent: yes` in the summary; line added to `consent.md` (my yes, 12:26 UTC); at least 2 of 5 watched (my decision) |
| The summary could go stale after "I'm done", and the notes said it records how long each step took | The line is worked out again when copied (browser check B5); the deviation paragraph above and the README now say what it keeps and misses |
| The tests only read the code, so a stub page could pass | `browser-check.mjs` clicks through the real page; a stub that passes all 22 node tests fails all 10 browser checks (`evidence/broken-guards-browser.txt`) |
| An 11-day warning is under the two weeks O2 asks about | Payroll moved to 18 days out, a day earlier if it lands on 25 December or 1 January (decision log; test 21) |
| "Every figure links to where it came from" was untrue | Reworded on the page and in `solution-concept.md` |
| The artifact signed out, the 5 sessions, version 2 and my reflections aren't done | Not done yet on 7 December: they waited on real owners and on me. Done by 11 December 2026 ("Where we stopped", its update line), though none of the five was an HVAC owner |

`market.md` also no longer calls Anthropic's financial-services plugins "free" without saying that running them costs Claude usage.

## Prototype sessions

5 of 5, held on the evening of 10 December 2026 in the same informal talks as the step 12 interviews; written up together on 11 December 2026 in [`prototype-sessions.md`](../venture/evidence/prototype-sessions.md):

- S-01, a remodeling manager (not an owner), on the Monday cash note: moved around it easily; saw no direct value he would pay for.
- S-02 to S-05, four CAs (two of them CA interns, CA finalists) on the "Would you approve it?" page: two stopped at the first screen, one said it sounded like a quiz, one said he checks AI by comparing its work on sample data with his own.

**Said plainly (line added 25 December 2026, from [`prototype-sessions.md`](../venture/evidence/prototype-sessions.md)):** only one of the five sessions, S-01, was on the Monday cash note that this step built and tested. The other four, S-02 to S-05, saw a different page, the "Would you approve it?" page in `venture/toolkit/accountant-check/`, and none of those four used it. So the cash note has one session, with a manager who is not an owner, and no session with the buyer it was built for.

**Two accounts, not settled (25 December 2026):** on 11 December I said the CAs "just kept watching the screen and quit"; on 25 December I said "I sent the link and they told me afterwards". I left the difference open. So "moved around it easily" for S-01, and "looked at the page without using it and stopped" for the four CAs, may be what each person reported afterwards, and no session is counted as watched live. The step asks me to watch what each person does, and on 7 December I decided at least 2 of 5 would be watched live. That is not shown as met. Three places in [`prototype-sessions.md`](../venture/evidence/prototype-sessions.md) read as if the sessions were seen; they are listed there and left as written.

**Against my Done when:** it asks for five HVAC owners or office managers on the Monday cash note. None of the five is one; I chose to count these five (decision log, 11 December 2026). The change from watching is in [`solution-concept.md`](../venture/docs/solution-concept.md) version 2: the accountant prop becomes a side-by-side comparison.

## Closing the step (26 December 2026)

I asked on 26 December to close this step now. Claude offered one other way, two more real people trying the note the same day, and I chose to close it as it is. This is what it closes with:

- **Only one of the five sessions was on the page we built.** That is S-01, a manager who is not an owner, on the Monday cash note. The other four saw a different page and didn't use it.
- **No session was with the buyer the page was made for,** and none is counted as watched live.
- **So the prototype tested little.** It didn't test whether an HVAC owner would use the note or choose the way it assumes. What changed the plan was mostly what four accountants said about the other page.
- **What did not happen:** the two watched sessions that would raise the grade. The last grade stands at Claude's 6.5 of 10, below the pass mark of 7. Nothing in this section raises it.
- **No session was made up or role-played to fill the gap.** The rehearsal of 7 December stays marked as practice.

## One watched session, after the close (27 December 2026)

A CA I had interviewed before used the Monday cash note, playing the owner of a heating company. My notes follow it step by step, so it is counted as watched live. It is [S-06](../venture/evidence/prototype-sessions.md#s-06-the-monday-cash-note-a-ca-playing-the-owner-27-december-2026).

- **What went against us:** they weren't sure the invoices were late, because the page shows no due date, and they pressed approve anyway. "I just pressed approve."
- **What they did without help:** understood the warning, looked for who owes money, and opened "How did you get these numbers?"
- **What it doesn't change:** I decided on at least 2 watched sessions, and this is 1. No HVAC owner or office manager has used the note. How I watched, in the same room or on a shared screen, isn't recorded.
- **What follows:** five fixes are [listed as open work](../venture/evidence/prototype-sessions.md#open-work-from-s-06-nothing-changed-yet). The page itself is unchanged.

The section above describes the close on 26 December and stays as written.

## My predictions against what happened (worked out together, 11 December 2026)

| Before the sessions | What happened (`prototype-sessions.md`) |
| --- | --- |
| Prediction 1: "Initially they will feel excited… Do they get stuck, or discover and use it end to end?" | No excitement in my notes. Nobody used a prop end to end that my notes show: S-01 moved around the cash note easily; S-04 and S-05 stopped at the approve page's first screen. |
| Prediction 2: if most owners tap "I'll handle it myself", the owner is "already in the mode to solve it themselves" | Not tested: no owner tapped anything and no HVAC owner took part. S-01's "wouldn't pay" and S-03's own account of how he checks AI don't measure this prediction. |
| Risk 1: "No people to show it to" | Happened for owners: none of the five is an HVAC owner or office manager. |
| Risk 2: "All leads are on email only" | Happened: 132 firms written to (131 by email, one by a contact form), 0 replies, so every session came from people I know. |
| Risk 3: generic feedback ("it was good, it worked") | Partly: "helpful" (S-01) is generic; "it sounded like a quiz" (S-02) and S-03's way of checking AI are specific. |

## Co-founder interview at close (11 December 2026; questions by Claude, answers in my words)

1. **Who has the problem worst now, and what did you see?** "Accounting firms." Then: "We have more contact with accountants than HVACs and small SMBs right now. And for accountants it falls in income gains directly, compared to businesses where it is a good to have AI employee or AI tool."
   - *Claude's pushback:* having more contact with accountants is about who we can reach, not who has the problem worst. "Income gains directly" is a belief to test at the Idea gate: no firm has yet said what AI work would earn or save them.

2. **Why you, for firms, over their own prompts in Claude?** "I understand the finance language and know well how to build with AI. This means I can build AI employees that are governed and reliable. More than that I can walk into firms, understand their processes and help them become AI native. Then it comes to choices: for many small firms or individual CAs, a Max or Ultra Claude plan with our MCP app will give far more value for cost than API pricing or managed agents. This is decision making for which I am better suited, like in step 8 the domain expert was."
   - *Claude's pushback:* "walk into firms and help them become AI native" is a service first, which the academy allows, but it is a different business from selling finished books. The cost claim (a Claude plan with our MCP app beats API pricing for small firms) is unverified: no firm's usage has been measured, and plan limits differ by plan.

3. **The unknown that would change the Idea gate most?** "Maybe HVACs and SMBs have more business value, or at this point CAs are too pilled with Claude and integrations to their normal ledger softwares like QuickBooks…"
   - *Claude's note:* these are two unknowns that point opposite ways. One is that owners may be worth more than firms. The other is that firms may already be served well enough by Claude plus their ledger software's own connectors. The second is the "why us" question; a side-by-side session would test it.

4. **What scares you most?** "Accounting gets fully subsidized for all target firms."
   - *Claude's reading, confirmed by me, 26 December 2026:* the fear is that bookkeeping becomes free or nearly free, for example bundled into ledger software or AI plans, so nobody pays a separate price for it. That is a tier 2 and tier 4 risk in `venture/docs/market.md`.

5. **What evidence by step 15 picks firms, and what sends you back to owners?** "Picking accounting firms if there is no HVAC replies, as we can build better and reliable AI employee, and it can be later deployed to SMBs."
   - *Claude's pushback:* no HVAC replies is an absence of evidence for owners, not evidence for firms. Evidence for firms would be a firm doing something costly, for example running a side-by-side month with its own work, or agreeing to a pilot. Nothing here yet says what would send you back to owners; a reply from an owner is the obvious candidate.

## Checks re-run before the tag (11 December 2026)

- `node --test venture/prototype/cash-note.test.mjs`: 22 of 22 pass (Node 24.18.0).
- `venture/toolkit/accountant-check` (the approve page): 96 of 96 pass with Vitest.
- `node venture/prototype/browser-check.mjs`: **not run**. Playwright's Chromium isn't downloaded on this Mac, so these 10 checks neither passed nor failed today; they last passed on 7 December in Claude's cloud shell.

*Re-run by Claude on 25 December 2026, 07:47 UTC, in Claude's cloud shell on commit f09aebf (after the tag, so it is not part of what was tagged):* `node --test venture/prototype/cash-note.test.mjs` 22 of 22 pass (Node 22.24.0); `node venture/prototype/browser-check.mjs` 10 passed, 0 failed. The browser check is still not run on my Mac.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| Calls to AI models and other paid services | Not recorded | Nothing in this step's files gives a figure |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Gilsdorf grades (Claude's, 11 December 2026, before the second Codex review)

| Row (SUBMITTING section 9) | Grade | Why |
| --- | --- | --- |
| Real evidence (2) | 1 | Five real sessions with real people, none invented. Four are CAs, a target profile only from 11 December, decided after the sessions; none was recorded or written up with exact words |
| Builds (2) | 2 | The prop runs from `venture/prototype/README.md` with made-up data only; no sign-in, no database, nothing sent |
| Tested (2) | 2 | Test 1, "five sessions recorded as behaviour", passes with my 11 December answers: S-01 moved around the note easily, and all four CAs looked at the approve page without using it and stopped. Behaviour is kept apart from what each said. Test 2 (runs from its README, synthetic data only) passes: 22 of 22 node tests today; the 10 browser checks were not run on this Mac |
| Honest (1) | 1 | The gaps are written down: not my target profile, opinions kept apart, the browser check marked not run, the park call left to step 15 |
| Safety (2) | 2 | No names or customer data in the repo; the props send nothing and take no action |
| NOTES (1) | 1 | Done when, what we did, predictions against results, interview, reflection and grades are all here |
| **Total** | **9 of 10** (updated after my answers on consent and on what each CA did, 11 December 2026) | Codex graded 5 before those answers and was not re-run (one review round only); it also took a point off Builds for the missing tasks and exact words, which still stand. Real evidence stays at 1: the CAs became a target profile after the sessions, and no exact words were written down |

## Graded again, 25 December 2026 (Claude's, with my two accounts of the sessions not settled)

The table of 11 December above is kept as it was. Only the rows that the answer changes are listed.

| Row | 11 December | Now | Why |
| --- | --- | --- | --- |
| Real evidence (2) | 1 | 0.5 | The five people are real and nothing is invented. But my two accounts of how I know what each did differ, and there is no recording, no exact words and no pasted summary line, so it can't be checked. Only S-01 was on the prop this step built |
| Builds (2) | 2 | 1.5 | The prop is built and runs. The step's own instruction, to watch what each person does, is not shown as done for any session |
| Tested (2) | 2 | 1 | Test 1, "five sessions recorded as behaviour", is not shown to pass: whether the behaviour was seen or reported is not settled, and my own bar of at least 2 of 5 watched live is not shown as met. Test 2 still passes |
| Honest (1) | 1 | 0.5 | From 11 to 25 December these files presented the behaviour as seen. Today the two accounts are set side by side, with the lines that don't agree listed and not smoothed |
| Safety (2) | 2 | 2 | Unchanged |
| NOTES (1) | 1 | 1 | Unchanged |
| **Total** | 9 | **6.5 of 10, below the pass mark of 7** | Codex's 5 of 11 December was given before any of this and was not run again |

**What would raise it:** two sessions on the Monday cash note that I watch live, on a call or in person, each written up with what the person did as I saw it.

## Second Codex review (11 December 2026, read-only, without Claude's grades)

Codex graded the step **5 of 10, a fail**: Real evidence 1, Builds 1, Tested 0, Honest 1, Safety 1, NOTES 1. It agreed the Tested row is 0 (S-02 and S-03 have no behaviour on the prop) and found no auto-fail. Where it differs from Claude's 7: Builds (the five session records are incomplete) and Safety (the log points to the interviews' consent without saying how consent was given for each session). What we did with its five problems (Claude's summary):

| Codex problem | What we did |
| --- | --- |
| The five don't fit my Done when (no HVAC owner; four saw a different prop) | Already said in NOTES and the decision log; it is my choice to count them |
| No task recorded; S-04 and S-05 share one entry; CAs not matched to interview files | Left as it is: my notes don't hold those details, and adding them now would be invention |
| S-03's habit called a fact, though it is his own report | Reworded in `prototype-sessions.md` and `solution-concept.md` |
| How consent was given for each session isn't shown | Added to `prototype-sessions.md`: verbal consent in each talk (my answer, 11 December 2026) |
| Prediction 2 read as supported by signals that don't measure it | Reworded: "not tested" |

*Two totals in this file (line added 25 December 2026):* the Codex section above speaks of "Claude's 7" and a Tested row of 0, while the Gilsdorf table shows 9 with Tested at 2. The table's total row says it was raised after my 11 December answers on consent and on what each CA did, and that Codex was not re-run after them. So the last independent grade of this step is Codex's 5, and the 9 is Claude's own, not checked by a second reviewer.

## Where we stopped (7 December 2026, 12:41 UTC, so a later session can pick up)

> *Superseded, kept as the record of that day (note added 20 December 2026):* the five sessions and version 2 are in, and the step is tagged. The list below is how it stood on 7 December.

- **Update, 11 December 2026:** the five sessions are in, version 2 is written, and the close items below are done (sections above). Items 1 to 5 are done; item 6 is mine.
- **State:** the prop is built, tested and published; the step is waiting on real people. No `step-14-done` tag until the five sessions are in and the close is done. Due date in my Done when: 23 December 2026.
- **The demo link:** https://claude.ai/artifact/YKrsiUaZZHr6GN4tTTYGsU (shared publicly; the same files are in `venture/prototype/`). The step 12 lead thread keeps this link to offer owners who reply.
- **Checks to re-run before the tag:** `node --test venture/prototype/cash-note.test.mjs` (22 tests) and `node venture/prototype/browser-check.mjs` (10 checks, needs Playwright).
- **Not done yet:**
  1. ~~Open the link signed out in a private window and check that it works to the end.~~ Done by me at 12:44 UTC: it worked signed out, and the copied reply began `LD14 | consent: yes | first: deposit (2s) | ...`. My own test run, not a session.
  2. Five HVAC owners or office managers use it, at least 2 watched live, each written into `venture/evidence/prototype-sessions.md` (what they did kept apart from what they said, no names).
  3. `venture/docs/solution-concept.md` version 2 with my build-or-pivot call for the owner side.
  4. Compare my two predictions (above) with what owners did; one Gilsdorf round; a second Codex pass.
  5. Co-founder interview (5 questions), founder-journey entry, learn-next tracker row, my three reflection lines, one card confirming all drafts (including the deviation paragraph and the 18-day decision-log row).
  6. I commit, tag `step-14-done` and push.

*How the list above ended (line added 25 December 2026):* item 2 was not met as written. Five sessions are in the file, but none is with an HVAC owner or office manager, four were on a different page, and the file doesn't say for each session whether it was watched live. Item 3: version 2 of `solution-concept.md` is written. Item 6: the tag `step-14-done` is on GitHub (checked with `git ls-remote` on 25 December 2026).

*Corrected later on 25 December 2026:* I was asked, and answered "I sent the link and they told me afterwards", which differs from my words of 11 December. It is not settled, so for item 2 no session is counted as watched live.

## Assumed by Claude (25 December 2026)

- (27 December 2026) The sixth session was seen live, as [its record](../venture/evidence/prototype-sessions.md#assumed-by-claude) says.
- Nothing is assumed about how the five sessions were held. The lines added today say only what `prototype-sessions.md` says, and it doesn't say, for any session, whether it was in person, on a call or watched live. Claude did not ask me.
- (Later on 25 December 2026) I was asked and answered "I sent the link and they told me afterwards". Neither that nor my words of 11 December is taken as the true account; counting no session as watched is the cautious reading. The new grades are Claude's and were not checked by Codex.
- That the Gilsdorf total was 7 when Codex ran and became 9 afterwards, as the table's total row says. Claude didn't see the earlier table.
- That moving my three reflection lines to the end of this file, words unchanged, is layout only.

## Reflection (my words, 11 December 2026)

- **What I learned:** Building prototypes early can help you find if the thing you are building is actually a real problem that you are the right fit to solve, before you spend weeks or months in engineering the initial prototype.
- **What was hard, and how I got past it:** It was hard to pick the smallest slice and think how to decide what to build and show that is not like a toy and shows value. Using Claude apps and artifacts helped me build an interactive, outcome-based prototype.
- **What I will learn next on my own:** I will learn to build more interactive and value-driven prototypes to show core value in under a day or 2, by 19th Dec.
