# Step 22 notes

**Done when:** we have interactive review screens in Claude and ChatGPT rendered by our MCP app. It will include a review screen, open tasks, monthly progress. Same page will be rendered on main and for approvals as passkeys cannot work from screen so user can get a link to open and approve.

*(My words of 15 December 2026, 05:03 UTC.)*

**Where the product runs:** staging https://ledger-desk-staging.mr-junaid-ca.workers.dev. Production came later, in step 26: https://ledger-desk-prod.mr-junaid-ca.workers.dev.

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## What could go wrong (mine, before building, 06:29 UTC)

1. We blindly design screen and inside it what happens before discussion and finalizing the concept.
2. It's too generic theme making it more bad. Each screen must have a well thought and designed user journey and they flow together.
3. We spend too much time thinking and don't test live early.

*(My words. Compared with the review's findings at the close.)*

## Practice questions

8 of 10, answered on 15 December 2026 at 05:03 UTC, without AI. Missed: Q4 (picked A and B; the answer is A and C) and Q6 (picked B; the answer is A), both Domain 4, Building Universal AI Applications (4.9 MCP Apps and Generative UI).

Practice: 8 of 10

Missed: Q4 and Q6, both Domain 4, Building Universal AI Applications (4.9 MCP Apps and Generative UI). The section I re-read is not recorded anywhere in the repo.

*(The two lines above repeat the paragraph before them in the layout the academy's checker reads; no new fact. Claude's log, 25 December 2026.)*

## Where it stands (15 December 2026, 09:35 UTC)

| Part of "Done when" | Now |
| --- | --- |
| Review screens in Claude, rendered by our MCP app | Done on staging (version de7d9167). The front page, the month screen (open tasks, review, progress) and the entry cards with every account line, live in Claude (`claude.png`, `evidence/full-ui-walkthrough/`, `evidence/after-codex/`) |
| The same in ChatGPT | Done on staging, after I refreshed ChatGPT's connector at about 09:20 UTC: the month screen, the strip, the review view and entry cards with every account line (`chatgpt.png`, `evidence/chatgpt/`). In ChatGPT's dark theme the "Rule" and ID chips were unreadable; fixed test first, deployed (6b70097a) and seen readable at 09:34 UTC after my second refresh |
| Open tasks, review, monthly progress | Done: one month screen that opens on my next decision (my pick B), with a strip that counts every open item |
| The same page on our own site for approvals, because passkeys cannot work inside the screen | Done: the approval page is now drawn with the chat screen's own entry card (`web/screens/shared/EntryCard.tsx`), and live it refuses a made-up link in words. A real link with entries has not been opened live: none was open |

*Added 27 December 2026:* a real approval link with an entry on it has now been opened and used live, on staging on 26 December, once for the ChatGPT month and once for the Claude month. Muhammad approved the entry, it was posted, and the workpapers were signed ([the record](../step-23-long-work-in-the-chat/evidence/live-2026-12-27/README.md)). The record shows that the link was used, not what the page looked like.

## What was done

- A live spike first, then a clickable prototype of the whole journey, before any real screen (my risks 1 and 3).
- The front page: my clients, and for an owner or admin "Try Ledger Desk with a sample client" (last month's made-up books, one click).
- The month screen: lands on the next decision, a strip of counts, notes written for 19 scenarios (`evidence/month-screen/scenarios.md`), "Look again", questions answered on the screen, entries reviewed with "Looks right" and "Question it".
- One screen, two faces: the approval page behind signed links became a React page with the same entry card, under a strict content rule with a nonce on every script and style.
- A half-finished review survives: a reviewer's marks are kept for their firm and their person, never for anything typed, by a tool only the screen can call.
- Fixes from the Codex review, each test first (below).
- Tests: 998 Workers and 407 database tests pass, typecheck and architecture check clean, on 15 December 2026 at 09:28 UTC. Every new guard was broken on purpose and its test seen failing, then restored (27 breaks this step; 2 were not caught at first, and their tests were tightened until they were).

## Deviation: where the review marks live

The step asks for the half-finished review to be kept in a Durable Object named `org:<orgId>:user:<userId>`. Ledger Desk keeps it in the firm's existing coordinator object (`firm:<firmId>`), under a key made of the person, the client and the month. A new Durable Object class needs a remote migration, and remote migrations wait for my approval, which was not asked for in this step. The firm still comes only from the object's own name, and another firm's ID is refused (`venture/product/test/month/drafts.test.ts`). What would change it: I approve the migration, or marks must outlive the firm's coordinator. Logged in the decision log for me to confirm.

## The Codex review (15 December 2026, `evidence/codex-review/`)

| Finding | Severity | What was done |
| --- | --- | --- |
| The approval page hid each entry's account lines, so two entries with the same vendor and total looked the same | High | Fixed: the card shows the memo and every line, debit and credit; rendered in a test (`test/native/entry-card.node.ts`) and seen live |
| A reject link read as an approval | High | Fixed: the heading and button say the link's own decision; an unknown decision offers nothing (`test/approval/page.test.ts`), seen live |
| Two screens saving marks at once erased each other's | Medium | Fixed: each click sends only its own mark, merged in one step in the coordinator |
| A holding-account question could not be answered on the screen | Medium | Fixed: it goes to the chat ("Answer it with Claude"), where an account and its document can be given |
| The screen said "not kept" when it did not know | Medium | Fixed: a missing answer is said as unknown; the refresh is separate |
| The size budget measured only the bundle; a stale bundle passed | Medium | Fixed: at most 100 items per list with the true counts (a 1,000-item month stays under 128 KB), and the bundle carries a hash of its sources |
| The sample card points at the wrong month after the calendar turns | Medium | Not done yet. Seen only after a month changes; the sample keeps its own month, the front page computes last month |
| The sample function trusts the user ID its database caller passes | Medium | Not done yet. Reaching it needs the Worker's own database role; no path from tool input was found |
| Some screen tests read source rather than render | Low | Partly done: the shared card is now rendered with a hostile memo; the approval page is still not pressed in a browser test |

**Later (25 December 2026, read on main at `f09aebf`):** the two rows marked "Not done yet" were true on 15 December and were both closed the next day, in step 24.

- *The sample card's month.* The front page and a second press now read the month from the sample's own books, not from today's date (`venture/product/src/sample/add.ts`, `sampleMonth`; `venture/product/src/tools/firm.ts`). Tests: "F-16 (step 24): the sample keeps the month its books are for when the calendar turns" in `venture/product/test/native/sample-client.node.ts`, and the front-page tests in `venture/product/test/mcp/server.test.ts`. Record: row F-16 of `venture/docs/security-review.md` ("Fixed in code 16 Dec 2026, on staging since 15:35 UTC").
- *The sample function's trust in a passed user ID.* The function the app may call no longer takes a user ID: the person is the one set on the transaction, like the firm, and the old function is closed to the app's role (`venture/product/src/sample/signed-in-user.sql`, `second-sample.sql`). Tests in `venture/product/test/native/sample-client.node.ts`. Record: row F-08 of `venture/docs/security-review.md`. Left over, as that row says: the database still trusts our Worker to set the right person, as it does for the firm.

## My three risks against what was found

| My risk | What happened |
| --- | --- |
| 1. Designing screens before agreeing the concept | Avoided: the journey was agreed on a clickable prototype first, and the one-screen choice (B) was made before building |
| 2. A generic look with no journey | Partly: the screens follow one journey and the host's theme; the Codex review found the approval card left out what a reviewer must see, which is a journey fault this risk names |
| 3. Testing live too late | Avoided in Claude, live from the first hour; not in ChatGPT, first tried at 09:23 UTC, where the dark theme showed a fault no test had. Live use found two things no test could: Claude asks before a screen speaks, and where a note sits changes whether Claude repeats the screen (and once, at 09:20 UTC, it repeated it anyway) |

None of my three risks named the money risk Codex found first: a reviewer approving lines they cannot see.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| Model calls | No paid model calls | this step's `NOTES.md`, grade table |
| Other calls to AI models and paid services | Not recorded | Nothing in this step's files gives a figure |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Self-grade against the rubric (Claude's grade, one Gilsdorf round, 15 December 2026, 09:25 UTC, for me to confirm or change)

| Part | Grade | Why |
| --- | --- | --- |
| Real evidence (2) | 2 | Live in Claude and ChatGPT on staging, every view and the approval page, with screenshots; text by itself from the live connector |
| Builds what the step asks (2) | 1.5 | Every part built and shown in both apps; marks kept in the firm's coordinator, not a new Durable Object (the deviation above) |
| Tested and measured (2) | 2 | All 998 + 407 tests pass, 27 guard breaks made on purpose, and both testing targets met: the screen tests, and the same review in Claude, ChatGPT and text by itself |
| Honest reasoning (1) | 1 | The deviation, the two open Codex findings and the time Claude repeated the screen are written down |
| Safety, isolation, privacy, spend (2) | 1.5 | Firm and person from the session in every new path, cross-firm and unassigned-client tests, made-up data only, no paid model calls. Open: the sample function's trust in its caller |
| NOTES in my own words (1) | 1 | My Reflection lines and what I would do differently are mine; the learn-next line has a number (1 gen UI screen) and a date |

**9 of 10 now** (Claude's grade, for me to confirm or change).

Gilsdorf round 1: 9 out of 10 (the same grade as the line above, in the layout the academy's checker reads).

## What I would do differently (mine)

From now we will slow down to be fully clear on value props and then ship.

*(My words of 15 December 2026, 09:34 UTC.)*

## Co-founder interview (15 December 2026, 09:37 UTC)

| Question | My pick |
| --- | --- |
| The problem | B: approving by typing in a chat isn't safe, so the screen shows the work and approval happens on our page |
| Who has it worst | A: the reviewer, who approves money they didn't prepare |
| Why me | A: I've built steps 18 to 22 end to end, test first, so I know where the guards are |
| What I don't know yet | A, B and C: whether a real reviewer marks entries on the screen or still exports to a spreadsheet; whether 100 items per list is enough for a real client's month; whether firms trust a link outside the chat for approval |
| What scares me | A: a reviewer approving lines they didn't read, as Codex found on our own page |

**Claude's push-back:** "Why me" says why I can build it, not why a firm would trust me with its approvals. That answer needs a real firm, not this step.

**What we agree on (five lines, confirmed by me, 26 December 2026):**
1. The screen shows the work; approving and signing stay on our page, behind the reviewer's passkey.
2. The reviewer carries the risk, so the screen must show every line they approve, never only a total.
3. One month screen that opens on the next decision, tested for who lands where.
4. The same core answers in Claude, ChatGPT and text alone.
5. Guards are proven by breaking them, and live use finds what tests miss (Claude's prompt, ChatGPT's dark theme).

**The three biggest unknowns:** whether a real reviewer uses the screen at all rather than a spreadsheet; whether 100 items is enough for a real month; whether a firm trusts an approval link outside the chat. Each needs a real firm (the Idea gate's reversal tests).

## Assumed by Claude

- That I answered before opening the answers; I did not say so.
- That "main" in my Done when means our own website (the approval page), not the Git branch.
- The self-grade is Claude's; the step's rubric is SUBMITTING.md section 9, read as in step 21.
- 25 December 2026: the two closed Codex findings were read in the code and tests on main at `f09aebf`; the tests were not run again for this note, and "on staging since 15:35 UTC" is the security review's line, not checked live today.
- The 26 breaks add this step's rounds from the thread: landing 2, screens 5, scenarios 3, approval page 4, note first 1, marks 5, Codex fixes 6, dark-theme chips 1.

## Reflection (my words)

- **What I learned:** How to design and plan what UIs to design, as we are designing headless apps and everything is in Claude. For this we brainstormed together and defined the value-driven flows and implemented them.
- **What was hard and how I got past it:** It was difficult to pause first and think before we start building. The learning from the previous step help us pause and think.
- **What I will learn next on my own:** By 19th of Dec we will revisit UIs as get to gen UI step. 1 gen UI screen.

*(My words of 15 December 2026, 09:34 UTC: "brainstomed", "togather", "vlaue", "implelnted", "dififcult", "ause", "buildiing", "leanring", "puase", "propes". Words unchanged.)*
