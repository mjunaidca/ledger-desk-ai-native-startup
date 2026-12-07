# Step 14 notes

**Done when** (my words, first draft, 7 December 2026, 11:03 UTC; spelling fixed only): "Done when five HVACs have used the AI accounting prototype on claude.ai and I've changed or updated the workflow requirements because of what they did and struggled, by 19 Dec 2026."

*Graded 7/10 by Claude: it has a number, the right people, a date and a change that comes from behaviour; "the AI accounting prototype" doesn't name the one moment.*

**Done when, second draft** (my words, 7 December 2026, 11:46 UTC; spelling fixed only): "We build a sample prototype and show it to at least 5 different people through any medium and observe how they react to it. Noting down their expressions, we will evaluate our idea and see how to proceed with build or pivot. It will be documented in venture/docs/solution-concept.md, built as a Claude artifact, a single page HTML or demo."

*Graded 5/10 by Claude: no date (draft 1 had 19 Dec 2026); "5 different people" isn't the target profile; "how they react" and "their expressions" are opinion, while the step records what people did; the Monday cash note isn't named; "build or pivot" isn't something a stranger can check. Which draft is final is my choice.*

**Done when, third draft** (my words, 7 December 2026, 11:50 UTC, from Claude's frame and options; spelling fixed only): "Done when HVAC owners or their office managers have used the Monday cash note on claude.ai by a call, video or email. I've written down what each one did apart from what they said, and solution-concept.md version 2 has a build-or-pivot call for the owner side because of it, by 23 Dec 2026."

*Graded 8/10 by Claude: names who, what, how, the record and a date; the number of people (five) dropped out of this draft.*

**Final Done when** (my answer "five", 12:18 UTC, added to the third draft; nothing else changed): "Done when five HVAC owners or their office managers have used the Monday cash note on claude.ai by a call, video or email. I've written down what each one did apart from what they said, and solution-concept.md version 2 has a build-or-pivot call for the owner side because of it, by 23 Dec 2026."

**How we worked on this step:** Claude and I worked on it together as co-founders. I made the decisions; Claude researched, drafted, built, checked and argued against my picks. Sections marked "my words" are mine, with only spelling fixed. Everything else was worked out between us and written down by Claude.

**Deviations (drafted by Claude, 7 December 2026):** the step asks me to show the prop to five people and watch what each does. We don't know yet whether owners will talk by call, video, text or only email (my point, 11:03 UTC), so the prop can also be used with nobody watching: it ends with a one-line summary of what the person tapped, how many seconds the first choice took and the total time, which they paste into a reply. That line records behaviour, not opinion, but it doesn't keep how long each later step took, where they hesitated or why they stopped, and an owner who opens the link and doesn't reply leaves no record at all. So at least 2 of the 5 sessions are watched live (my decision, "2 looks ok"), and the sessions file says which kind each one was. An emailed session counts only if the person pressed "I agree, open Monday's note" (its summary says `consent: yes`; the line added to `consent.md` with my yes at 12:26 UTC). Second, the step started with 0 interviews done: sessions wait for owners who reply to the step 12 outreach, and the step stays open until five real sessions are in. No session is made up or role-played into the evidence. *(Updated by Claude at 12:35 UTC after the Codex review: the first version said the line shows "how long each step took", which was wrong.)*

## Three things that could go wrong (my words, 7 December 2026, 11:03 UTC; spelling fixed only)

1. No people to show it to.
2. All leads are on email only.
3. They see it and share "it was good, it worked": generic feedback.

## My prediction before any session (my words, 7 December 2026, 11:03 UTC; spelling fixed only)

"Initially they will feel excited; now the real expression is what happens when they are on screen. Do they get stuck, or discover and use it end to end?"

## My first pick for the core interaction, before Claude showed its pick (my words, 7 December 2026, 11:12 UTC; spelling fixed only)

"Given it's bookkeeping, maybe they add a receipt or pick from samples or just type or say 'expense x for this'."

*Claude's pick, fixed before mine (10:57 UTC) and shown after: the Monday cash note. Final, my pick on the card at 11:17 UTC: the Monday cash note. Decision log, step 14.*

## My answers at the middle review (my words, 7 December 2026, 11:36 UTC; spelling fixed only)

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

Codex graded the prop 5 out of 10. It reviewed an earlier version of the page. What it found and what we did (Claude's summary of its review):

| Codex finding | What we did |
| --- | --- |
| "I'll handle it myself" was shown in red as "Nothing changes", which treats handling it yourself as doing nothing and leads the owner | It now only says "OK. You'll handle it yourself." with no verdict (browser check B3). `solution-concept.md` says a tap there can support O2 while questioning our role |
| The conclusions were too strong (a tap on made-up numbers can't show paying; "won't pay for one") | `solution-concept.md` narrowed: measure 5 is interest in a follow-up, nothing more |
| Consent for an emailed session didn't match `consent.md`, and "watched or email" was unsettled | Start button "I agree, open Monday's note" with a consent line; `consent: yes` in the summary; line added to `consent.md` (my yes, 12:26 UTC); at least 2 of 5 watched (my decision) |
| The summary could go stale after "I'm done", and the notes said it records how long each step took | The line is worked out again when copied (browser check B5); the deviation paragraph above and the README now say what it keeps and misses |
| The tests only read the code, so a stub page could pass | `browser-check.mjs` clicks through the real page; a stub that passes all 22 node tests fails all 10 browser checks (`evidence/broken-guards-browser.txt`) |
| An 11-day warning is under the two weeks O2 asks about | Payroll moved to 18 days out, a day earlier if it lands on 25 December or 1 January (decision log; test 21) |
| "Every figure links to where it came from" was untrue | Reworded on the page and in `solution-concept.md` |
| The artifact signed out, the 5 sessions, version 2 and my reflections aren't done | Not done yet: they wait on real owners and on me |

`market.md` also no longer calls Anthropic's financial-services plugins "free" without saying that running them costs Claude usage.

## Prototype sessions

Not done yet: 0 of 5. Waiting for owners who reply to the step 12 outreach.

## Where we stopped (drafted by Claude, 7 December 2026, 12:41 UTC, so a later session can pick up)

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

