# Step 11 notes

**Done when** (my words: my third draft of 6 December 2026, 12:24 UTC, with its last words chosen by me on a card at 14:46 UTC): "Done when venture/docs/discovery/ has 4 target profiles, each with 4 channels ranked; interview-guide.md has 10 questions about the past, written by me first and audited by Claude with the findings recorded, covering O1, O2, O5, P3, P4, P5, plus 2 additional probes; outreach.md has messages for 4 channels and at most 2 follow-ups; consent.md; a tracker with no personal details; and "agreed" defined as booked, or a full written answer."

*Claude's note: my draft ended "defined as consent"; the card at 14:46 UTC replaced those last words with "booked, or a full written answer", which matches the decision log (a booked call, or a written reply answering all 3 questions with a real past event). Claude graded the earlier drafts 5 and 7.5 of 10. Measured against this sentence at 19:40 UTC: the guide now has questions for all six assumptions, but "written by me first" is true for 6 owner questions only; the rewrites and all the practices' questions are Claude's (deviation 19).*

**How we worked on this step:** Claude and I worked on it together as co-founders. I made the decisions; Claude researched, drafted, built, checked and argued against my picks. Sections marked "my words" are mine, with only spelling fixed. Everything else was worked out between us and written down by Claude, so its wording is Claude's and its decisions are mine.

## My guess before any options (my words, 5 December 2026, 23:44 to 23:50 UTC)

"My plan is to parallelize efforts and make them 100x with you Claude. We find relevant sales and marketing and outreach skills and plugins for this and make it worth all." "We still start with HVACs, plumbers and electricians first and accountants in parallel to see how it goes."

## Three things that could go wrong (my words, 5 December 2026, 23:50 UTC, before anything was built)

"No one responds; maybe they are not on emails, and how to get the contact info for the right person; if it's a public directory then they get 100s of messages daily, how do we stand out."

*Claude's note: compared with the reviews at the end of the step. So far: risk 2 (the right person) showed up in the first batch, where a named owner was published by only a few firms and 5 of 18 offer only a contact form; risk 3 (standing out) is what my own review of the first outreach drafts found.*

## What we did (6 December 2026, 13:05 UTC; updated 7 December, 05:15 UTC)

1. **Decisions, all in `venture/docs/decision-log.md` (step 11, 15 rows and the interview summary):** whom to reach first (mine, against Claude's pick); "agreed" means booked; practices hear "a founder in Pakistan" upfront; Claude builds a first batch of 20 leads; a smaller ask (mine); a 60 to 90 second video test; what counts toward step 7's 5; three outreach groups; the 19 December date holds at 40 messages a day; I accept the audit; any HVAC owner's response counts (mine, against Claude's pick); the AI question is folded into the apps question; the rehearsal's fixes; contact forms first; one-part written questions and my name as a placeholder, after the Codex review.
2. **`venture/docs/discovery/target-profile.md`:** 4 profiles, each with 4 channels ranked as guesses; a calendar for the 200 HVAC messages; how the list was built, in numbers only, and what is weak about it; sources and an unverified list.
3. **`interview-guide.md`:** my 6 hand-written owner questions (6 December, 12:24 UTC); Claude's audit (6 rows on my questions, 5 on what is missing, 4 probes, a coverage table), which I accepted on a card; my own call opening; "How I ask"; the owners' guide (9 questions and a close, each split into one question and follow-ups after the rehearsal); the practices' guide (8 questions and a close), written by Claude at my request.
4. **`outreach.md`, version 3 and two later change lists:** messages per profile and channel, a contact-form version, two video scripts, group assignment by ID, follow-up dates, what to do with each kind of reply.
5. **`consent.md`:** the call script, a line for written replies, recording and deletion rules.
6. **`venture/evidence/discovery-tracker.csv`:** 18 columns; 40 rows, all `listed` (the first day's firms: IDs, state, trade, sites, channel and group; no names). No row is `sent`.
7. **`venture/toolkit/discovery-tracker-check/`:** the check, 22 tests, and `break-guards.mjs` (19 tests until the Codex review found a gap; see below).
8. **A private Google Sheet, outside the repo:** a first batch of 20 firms, 5 per profile, 18 passing the screen; then the HVAC rows built up to 200 that pass the screen (numbers in `target-profile.md`, "Where the list lives"); contact-page links for the first day's 40.
9. **The rehearsal** (README prompt 5), my retries after it, and the co-founder interview (decision log).
10. **`step-11-plan-customer-discovery/link-check.md`:** 6 links for my Chrome check.
11. **`venture/docs/market.md`:** the US Census count corrected (see deviation 13).

## Tests (first run on 6 December 2026, 13:05 UTC, last on 7 December, 05:21 UTC)

- `node --test venture/toolkit/discovery-tracker-check/check.test.mjs`: 22 of 22 pass. Before the date-order rule was added, the two new tests for it failed (20 passed, 2 failed), which is the gap the Codex review found.
- `node venture/toolkit/discovery-tracker-check/check.mjs`: the tracker with its 40 rows passes.
- `node venture/toolkit/discovery-tracker-check/break-guards.mjs`: 19 of 19 guards, each broken on purpose in a temporary copy, make a test fail. The first run caught 16: with the ID pattern loosened, a phone number typed as an ID was still refused, but by a later rule whose message printed it. The test now requires the message to hide the value.
- Secret scan of every new and changed file: no keys; the only email-shaped text is `someone@example.com` in a test. No prospect firm's name or website is in a repo file. My own first name was in three files (my call opening and quotes of it); the Codex review flagged that, and on a card at 05:25 UTC I chose to replace it with "[my first name]".

## Practice questions (answered alone on 7 December 2026, sent at 05:14 UTC; scored from the answer key's letters and domain lines only)

My answers: 1 A, 2 C, 3 C, 4 A and D, 5 C, 6 B, 7 D, 8 A, 9 D, 10 A.

Score: 8 of 10. None marked as a guess.

Missed: questions 3 and 10, both Domain 2, Idea Validation and Customer Discovery (2.4 Customer Discovery and Prototypes). Re-read: this step's README, "Key concepts".

## The README's checklist, item by item (first read at 13:05 UTC on 6 December; updated 7 December 2026, 05:38 UTC)

| Item | Status | Evidence or what's missing |
| --- | --- | --- |
| Fork synced with the academy repo | Yes | The academy's `main` is at `144af68` (read from GitHub on 7 December, 05:43 UTC). My fork on GitHub has it (merge `12db050`), and my Mac's copy is on that same merge since I pulled (checked at 05:43 UTC). The pull changed two lines inside this step's practice questions; the answer key's letters are the same in both versions (checked by a script that reads only the letters) |
| Work in `venture/`, notes in this file | Partly | Files are in place; nothing is committed yet |
| No secrets, personal details or customer data | Yes | Scan above; the tracker's 40 rows hold IDs and bands only; firms' names are only in the private sheet |
| The four discovery files exist | Yes | `venture/docs/discovery/` |
| Guide written by hand first, audit findings and my changes recorded | Partly | Hand-written first: 6 owner questions and my call opening. Audit recorded; my choices recorded (section 3). The practices' questions were not hand-written first (deviation 19) |
| Tracker anonymized, list with names outside the repo | Yes | 22 tests; the sheet is in my Drive (a grader can't see that from the repo) |
| NOTES: Done when, what I did, Gilsdorf grades, what I'd do differently | Yes | Done when (top), What was done, Gilsdorf rounds, What I'd do differently (my words) |
| Practice questions: score and missed domains | Done (7 December, 05:14 UTC) | 8 of 10; both misses in Domain 2, objective 2.4 |
| Decision log: main decision, options, who decided, mine first | Yes | Row 1: my pick first, Claude's argument, my final pick against Claude's. Five later rows (accepting the audit, the AI question, the rehearsal's fixes, contact forms first, the two choices after the Codex review) have a "why" that is mine to add |
| Reflection: three lines in my words | Yes | The last section; one sentence of line 3 is a card option |
| Tagged `step-11-done` and pushed | Yes | The tag is on commit `289dd5a` on my fork (read from GitHub on 7 December 2026, 05:55 UTC). My confirmations of five of Claude's drafts and the updated grade came after that push, so they go in a second commit under a new tag, `step-11-done-v2`; SUBMITTING.md says tags are final and the grader reads the highest version. No test, guard or tracker row changed between the two |

README testing targets: "every riskiest assumption is tested by at least one question about the past": each of the six has a question (O1, O2, O5: owners' questions 2 to 4; P3, P4, P5: practices' questions 3 to 6), and five of the six are written or rewritten by Claude. Whether a question tests its assumption well is weaker than that: the Codex review found that O2's question didn't ask for the dates its test needs and that the practices' branch mixed US and offshore help; both were changed on 7 December and neither has been tried on a real person. "The tracker has no column that could hold a name, email, phone or company name" is met and tested.

Done since 13:05 UTC on 6 December: the rehearsal (prompt 5), the interview summary in the decision log, the practice questions. Done on 7 December after that: the Codex review, the three Gilsdorf rounds, my reflection, and this step's learn-next row. Still not done: my founder-journey line, the five "why" cells, my column in `link-check.md`, the commit and the tag.

## Interim grade against the rubric (6 December, 13:05 UTC; graded by Claude; kept as the record of where the step stood then)

| Part | Then | Why |
| --- | --- | --- |
| Real evidence (2) | 1.5 | Every source was opened today and linked; three claims are marked unverified. No real person has been contacted, which is right for this step |
| Builds what the step asks (2) | 1 | Four files, tracker and audit exist, but the guide has 6 of 10 questions, none for practices, and no row is accepted |
| Tested and measured (2) | 1.5 | 19 tests and 17 broken guards; the README's first testing target isn't met |
| Honest reasoning (1) | 1 | My pick came first and stood against Claude's; three rule changes are logged as changes, not hidden |
| Safety, isolation, privacy and spend (2) | 1.5 | No personal details in Git and a check that enforces it; the footer address, the laws that apply to me, and the US number are open; no spend |
| NOTES in my own words (1) | 0 | No final Done when, no deviation paragraph, no reflection |
| **Total** | **6.5 of 10** | Below the pass mark of 7 until the guide and my own lines are done |

## The second review (Codex, run by me in the Codex app on 7 December 2026, 05:19 UTC)

**Scores:** correctness 6, safety and privacy 5, clarity 7, each out of 10. Its verdict: "Step 11 is not ready for submission."

| # | What Codex found | What was done (Claude, 05:21 to 05:23 UTC) | Still open |
| --- | --- | --- | --- |
| 1 | My own first name is in the guide, these notes and the decision log, against the no-names rule as written | Replaced with "[my first name]" in all three files (my card, 05:25 UTC) | None |
| 2 | The consent script didn't say that anonymized notes are public and read by a reviewer and an AI; some messages had no line at all; the deletion promise left out Git history | `consent.md` and every message in `outreach.md` now say so | I confirmed `consent.md` in the chat at 05:50 UTC on 7 December ("consent is ok, I read") and `outreach.md` at 05:53 UTC ("I have confirmed outreach as well") |
| 3 | The guide couldn't test what it claimed: a practice using only a US contractor went down the offshore branch, and O2's question never asked for the dates its test needs | Practices' question 2 asks where the help was based; questions 6 and 7 ask what was decided, not what "stopped" them; owners' question 4 has two new follow-ups | Untried on a real person |
| 4 | The written questions still hold two parts each, and Claude's reason for leaving them ("a written message can't ask a follow-up") was wrong | The wrong reason is removed; each written question is cut to one part, with the second part asked by reply (my card, 05:25 UTC) | A first reply now says less; `outreach.md` says when a reply counts as full |
| 5 | The tracker check accepted a conversation held before it was booked or sent | A date-order rule, 3 tests and 2 broken-guard checks; the 2 new tests failed before the rule and pass after | None |

Also fixed from its tables: "a real story" in two places described Claude's made-up rehearsal answer; the guide's first line claimed more hand-writing than I did; the count of empty "why" cells was wrong (four, not three); the first probe assumed there was a time things weren't fine; the lists kept for "like what?" still offered answers. Noted and left: the cash-tip video primes answers about late payers (already named in `outreach.md`); the private sheet's counts can't be checked from the repo; the decision log's words on the video groups differ from `outreach.md` (listed there as open).

**My three risks, written before anything was built, beside what the review found (Claude's comparison):** I named no one replying, not reaching the right person, and not standing out among hundreds of messages. All three are about what owners do. Codex found none of those, because no message has gone out. Everything it found is about what the plan does: what people are told, whether a question can test its guess, and whether the check can be fooled. None of that was on my list.

## Running notes (started 6 December 2026, 12:25 UTC, at my request; formalized at the end of the step)

### Deviation facts

1. **Wider than step 7's group.** Step 7's kill rule names Florida and Arizona HVAC owners. I chose to reach HVAC, plumbing and electrical owners and practices in parallel (decision log, 5 December 23:59 UTC). The kill rule is still judged on HVAC rows only.
2. **Electricians are outside the sized market.** `market.md` counts NAICS 238220 (plumbing and HVAC); electricians are 238210, not counted.
3. **Follow-ups changed from 1 to 2.** Step 7 counted 200 messages with 1 follow-up; my Done when now says at most 2 (the README's limit).
4. **"Agreed" defined as booked** (card, 02:23 UTC), counted the day a time is set.
5. **Claude built the first 20 leads** from public business listings into my private Google Sheet (card, 03:14 UTC). No names in the repo; only IDs.
6. **Extra build:** a check for the tracker with 22 tests (19 before the Codex review) and a script that breaks each of its 19 guards on purpose (`venture/toolkit/discovery-tracker-check/`), not asked for by the README.
7. **My guide has 6 questions, all for owners** (12:24 UTC); my Done when says 10 covering P3, P4 and P5 too.
8. **Outreach version 1 replaced** (12:42 UTC): my review called it generic; version 2 asks for 3 reply questions or 10 minutes, not the README's 20 minutes.
9. **A video test on 20 firms** (card, 12:41 UTC): 60 to 90 second personal videos, compared with plain messages through a new `variant` column in the tracker.
10. **What counts toward step 7's 5 changed** (card, 12:55 UTC): a booked call, or a written reply answering all 3 questions with a real past event. Step 7 said "agreed conversations".
11. **A third outreach group** (card, 12:55 UTC): one recorded cash-tip video for 20 firms.
12. **Claude reviewed its own drafts at my request** (12:55 UTC: "do in-depth review and improve all aspects") and changed them at 13:05 UTC: outreach version 3, the consent rules, the target profile and the audit's rewrites. Each file lists what changed. On 7 December I confirmed the consent script (05:50 UTC) and the outreach file (05:53 UTC) in the chat; the target profile, the owners' guide as split after the rehearsal and the practices' guide I confirmed on a card at 05:54 UTC.
13. **A step 10 file changed after its tag:** `market.md`'s US Census row was marked unverified on 5 December; Claude re-read the count in my Chrome with a working link on 6 December (33,735 confirmed) and corrected three lines.
14. **The interview is planned for 10 minutes, not the README's 20,** which is why the guide needs a must-ask order.
15. **Step 7's date was kept on purpose** (card, 14:20 UTC): 200 HVAC first messages go out Monday 7 to Friday 11 December at 40 a day, with follow-ups closer together than usual, so counting can end on 19 December.
16. **Claude built the HVAC list, not me** (same card). Between 14:25 and 14:47 UTC Claude found 253 candidates on Google Maps in 8 cities, tried to read 246 of their sites with a page reader, and put the 196 that passed into the private sheet beside the 4 from the first batch. I haven't checked any row. The README has the founder building the list with the co-founder's help.
17. **The list is tilted in ways I chose not to fix today:** only firms with a website and 15 to 700 Maps reviews were candidates, only 8 cities were searched, Arizona is 30% of the list against 23% of the Census sites, and staff size is not shown for any of the 196 new firms.
18. **Who counts toward step 7's 5 was widened** (card, 15:03 UTC, my pick against Claude's recommended option): a counted response from any Florida or Arizona HVAC owner counts, whatever the firm's size. Step 7 named contractors of 5 to 20 staff. The tracker still records each firm's size band, and the result is reported both ways.
19. **Claude wrote the practices' questions, not me** (19:38 UTC: "you write the questions"). The README has the founder write the guide by hand before the co-founder audits it, and my Done when says "written by me first". Claude built section 4 of `interview-guide.md` from the step 12 wording I kept in `problem.md` in step 9, changed three questions that assumed their answer, and listed each change. I wrote 6 owner questions by hand; nothing for practices.
20. **The first channel is contact forms, not the channel ranked first.** My card (7 December, 04:37 UTC): email needs a postal address in its footer and calls need a US number, and I have chosen neither. Forms reach whoever answers service requests, so their reply rate is read apart from email's (`channel` = `web_form`). The 10 HVAC firms in the two video groups wait for their videos. For the first day's 40 (the next 40 plain-group HVAC IDs with a contact page), Claude read 43 home pages on 7 December and wrote 38 contact-page links into the private sheet (2 more were there already); 5 home pages showed no contact link and wait. Claude checked only that each link is on the firm's own site, not that the page has a form with a message box. The tracker now has those 40 rows as `listed`, with `channel` = `web_form`, `role` = `owner` (the person I'm aiming at, not yet a person who replied) and `size_band` = `unknown`; 32 are in Florida and 8 in Arizona.
21. **The step did not end the day it started.** It began on 5 December at 23:37 UTC and its files were finished on 7 December; my own rule is to end a step the same day.
22. **After the Codex review (7 December):** each written question is one part, with the rest asked by reply, so a first reply holds less than when I set what counts toward the 5; every message and the consent script now say that my no-name notes are public; my first name is a placeholder in the step's files.

### Unverified, and what checks each

- The channel ranking, the 4 minutes per message, and practices' slow season: the tracker in step 12.
- That LinkedIn restricts accounts using automation tools: its help pages refuse automated readers; my Chrome check.
- Which laws on unsolicited messages, call recording and personal data apply to me in Pakistan and to people in each US state: only the FTC's CAN-SPAM guide and Florida's recording statute were opened. An official source or a local adviser, before the volume grows past the first 200.
- The cash-tip video's claims (deposits, stage billing, same-day invoicing help): Claude's general knowledge; I check each against my training and a source before recording.
- That the firms that passed have 5 to 20 staff: visible for 2 of the first batch and for none of the 196 added on 6 December; asked first in every reply or call. Some are flagged in the sheet as probably smaller (new or owner-operated) or larger (long-established, several trades).
- Each real detail, phone number, email and owner's name in the private sheet was read from the firm's site once by a page reader, some from a stored copy up to a day old; I check each on the site before using it. Names are marked "verify" in the sheet.

### Raw points for my reflection (my words as I said them)

- On the first outreach drafts (12:24 UTC): "too Claude pilled and generic. I get similar questions every week on email, it's just bad and blocked by me. We need to know what is extra effort we can show them that convinces them to do this. Coming on call to a stranger is effort."
- On scaling outreach (5 December, 23:44 UTC): "parallelize efforts and make them 100x with you Claude."
- On counting by trade (23:59 UTC): "at end know each cat performance outcome."
- On the video test (12:46 UTC): "we want to show we are going for an extra mile"; "we will improve the outreach later using best copywriting skills and through thinking."
- On my question "3 of 20 video vs 3 of 180 plain" (12:46 UTC): "it shows video is more impactful."
- On who counts toward the 5 (19:38 UTC): "all size counts as we need real people talking to us, that is goal here."
- On 3 of 6 full answers coming from 2-person firms (19:38 UTC; Claude read my "2." as the answer to this question): "I do accept it as we got real info."
- On the practices' questions (19:38 UTC): "you write the questions."

### Rehearsal (README prompt 5; 6 to 7 December 2026)

Claude played a made-up owner of a made-up 9-person HVAC firm, polite, busy and not interested. "Dale" (the owner) and "Linda" (his bookkeeper) are names Claude made up for the rehearsal; no real person or firm is behind them, and nothing here is evidence about real owners. I typed 5 lines between 19:46 UTC on 6 December and 01:37 UTC on 7 December, with a 6-hour break in the middle.

- **My opening** (my words, spelling fixed only): "Hello Dale, this is [my first name], an Anthropic certified AI developer. This is not a sales call. I am building an AI accountant and talking with HVACs to understand how they work daily. Let's start." Then: "I build gals like AI employees that don't sleep."
- **What the owner did with it:** didn't understand the title, heard a software pitch and a threat to his bookkeeper of eleven years, and cut the time from 10 minutes to 5.
- **Asked:** 2 of the guide's 9 questions (who did the books and what it cost; a week when cash was short). Not asked: staff size and offices, the late-paying job and payroll (O1), the close ("who else should I talk to?"). No consent line.
- **Not followed up:** "the usual for around here" (cost), "why do you need to know that?" (answered two turns later, with the word "struggles", which he rejected), "we manage" (cash), "about two grand a month, and the CPA at tax time".
- **Learned about the assumptions:** O5, half an answer (an in-house bookkeeper at about 2,000 dollars a month who also answers the phones, plus a CPA at tax time; no figure for the books alone). O1 and O2, nothing.
- **I ended the call** with about 2 of his 5 minutes left.
- **Claude's own fault, found by the rehearsal:** the guide's question 4 is four questions in one sentence, written that way in Claude's audit. On the phone the owner answered one part and asked which one I wanted.

**After the rehearsal: my retries (my words, 7 December 2026, 01:42 to 04:33 UTC; marks out of 10 by Claude)**

- **Opening, second try** (01:42): "Hi, I am understand how HVACs manage books in real life and the impact of well maintained book and accountant on their business." Claude: 5. No pitch now; no name, no "not selling", no time asked, and "the impact of well maintained books" tells the owner what I expect to hear.
- **Opening, third try** (01:44): "Hi, this is [my first name]. I'm a software builder and teacher. I'm not selling anything. I'm asking HVAC owners how they work and manage finances especially cash flows and accounts. Do you have 10 minutes?" Claude: 8. Placed in `interview-guide.md` as my call opening.
- **When the owner says "we manage", first try** (01:47): "Right, can you share a past event and how did you manage it then, is it personal cash, credit line or just stress on business." Claude: 6. It asks for a past event, then offers three answers; the owner took "credit line, I guess", which can't count for O1.
- **Second try** (01:48): "Right, can you share a past event and how did you manage it then." Claude: 8. With no choices offered, the owner told a story (a late invoice in August, that week's payroll on the business card).
- **"Why do you need to know what I pay?", first try** (01:50): "For HVACs cash flow is important for both buying side and profit. Part of my research is to identify the steps HVAC take to flourish their work and keep growing." Claude: 4. It doesn't answer him, and "research" hides that I plan to build something; the owner skipped the question.
- **Second try** (01:52): "Fair question. I'm planning to build AI automations for HVACs to solve the real pain points with AI. I write down notes from these interview and never share them. If at any moment you want to we can close interview." Claude: 6. Honest about building. "Never share them" isn't true (anonymized notes go in a public repo, to a grader and to an AI reviewer); the reason doesn't reach the price; and it offers to end the whole call over one question.
- **Third try** (04:33): "Yes, your name and info is anonymized. Linda is your accountant while many HVACs don't have one or have a busier ones so I want to understand if Linda can use AI and it adds value to their work more." Claude: 6.5. The privacy part is true now. It still doesn't say why I need his price, "many HVACs don't have one" is a guess I'm testing, and there is no small way out (a range, or skipping the question). **Not settled; mine to write.**
- **Decided on a card (04:34 UTC, the option Claude recommended):** my opening is placed, every stacked question in both guides is split into one question and follow-ups, and a no-answer-choices rule is added ("How I ask" in `interview-guide.md`). Decision log, 7 December.
- **What Claude changed that I didn't ask for by name** (inside the card's "split" and "no menus"): the practices' questions 6 and 7 lost their list "a client, an insurer or a rule"; owners' question 2 lost its list "catch up or fix, or a cash forecast"; `outreach.md`'s owner question 3 says "find out" instead of "see it coming".

### Things Claude pushed back on (for "what I'd do differently")

- Counts versus rates: I first read "HVAC 2, plumbers 8" as "plumbers are more interested"; it depends on how many messages each got.
- Sending stays with me: I asked Claude to send messages after my review.

## Gilsdorf rounds (7 December 2026; graded by Claude)

| Round | Correctness | Safety and privacy | Clarity | What changed |
| --- | --- | --- | --- | --- |
| 1 (05:15 UTC) | 7 | 7 | 6.5 | The status sections of these notes still described 6 December at 13:05; refreshed. The rehearsal had shown stacked questions and offered answers in Claude's own rewrites; both guides split |
| 2 (05:23 UTC, after Codex gave 6, 5 and 7) | 7.5 | 8 | 7 | The five Codex findings: date order in the check (2 new tests failed, then passed), consent and every message now say the notes are public, the practices' branch and O2's follow-ups, wrong claims in these notes |
| 3 (05:35 UTC) | 7.5 | 8.5 | 7.5 | My name replaced by a placeholder; written questions cut to one part; `target-profile.md` no longer claims an even split across channels; the fork-sync row says what is true today |

Evidence for each grade. Correctness stays under 8 because no question has met a real person, most of the guide is Claude's wording, the list's counts can't be checked from the repo, and Claude's own review missed all five things Codex found. Safety and privacy: no secret, no prospect's details, a check with 22 tests and 19 broken guards; under 9 because I hadn't confirmed the consent script when this round was graded (I did at 05:50 UTC), recording law outside Florida and any rule where I live are unchecked, and the email footer has no address yet. Clarity: the guide and `outreach.md` now carry three layers of change lists, which is honest and slow to read.

## Final grade against the rubric (7 December 2026, 05:35 UTC, updated at 05:52 UTC after I confirmed the consent script; graded by Claude)

| Part | Grade | Why |
| --- | --- | --- |
| Real evidence (2) | 1.5 | Every outside source was opened and linked on the day; my own column in `link-check.md` is empty. No real person has been contacted, which is right for a planning step |
| Builds what the step asks (2) | 1.5 | The four files, the tracker, the audit, the rehearsal and the interview exist. The guide was hand-written first only for 6 owner questions |
| Tested and measured (2) | 1.25 | 22 tests and 19 broken guards, with one gap found by Codex and closed. The questions themselves are tested only by one rehearsal with a made-up owner |
| Honest reasoning (1) | 0.75 | The main decision is mine, held against Claude's argument, and one later pick went against Claude too. Five "why" cells are empty, and most later cards were Claude's option tapped within seconds |
| Safety, isolation, privacy and spend (2) | 1.75 | No personal details in Git and a check that enforces it; consent now says where notes go, and I read and confirmed the script at 05:50 UTC ("consent is ok, I read"), which moved this from 1.5. Open: the laws that apply to me, the footer address. No spend |
| NOTES in my own words (1) | 0.5 | Mine: Done when, my guess, three risks, the reflection, what I'd do differently. Claude's: the deviation paragraph (at my request; I confirmed it on a card at 05:41 UTC without changing it) and every fact list. One sentence of my learn-next line is a card option |
| **Total** | **7.25 of 10** | Just above the pass mark of 7. It was 7.0 at 05:35 UTC, before my consent confirmation. Codex's scores before the fixes were 6, 5 and 7 |

The first tag, `step-11-done` (commit `289dd5a`), holds this table at 7.0; the 7.25 is in the second commit.

What would raise it: my own deviation paragraph, the five "why" cells and my column in `link-check.md`.

## Deviations

This step left its README and my own earlier rules in six ways. First, I reached for four groups at once (HVAC, plumbing and electrical owners, and practices) where step 7's rule names HVAC owners only; my reason was that I would "at end know each cat performance outcome", and the rule is still judged on HVAC rows alone. Second, I wrote 6 questions by hand, all for owners, where my Done when says 10 that also cover practices; I accepted Claude's rewrites and told Claude "you write the questions" for practices, so most of the guide is Claude's wording, and none of it has met a real person. Third, Claude built the list of 200 firms, not me, so that my 19 December date could hold at 40 messages a day; the list holds only firms with a website, and staff size is unknown for almost all of them. Fourth, what counts toward step 7's 5 changed twice: a full written answer now counts as well as a booked call, because "coming on call to a stranger is effort", and an owner of any size counts, because "we need real people talking to us"; Claude argued against the second and I kept it. Fifth, the call is planned for 10 minutes, not the README's 20, and the first channel is contact forms, because I have not chosen a postal address for email or a US number for calls. Sixth, the step ran from 5 to 7 December, not one day. I gave no reason in the chat for the second or the sixth. The full list of 22 facts is under "Deviation facts" above.

## What I'd do differently (my words, 7 December 2026, 05:33 UTC)

I will start the mock interviews earlier and do more rounds after finalizing the outreach and audience persona.

## Reflection (my words, 7 December 2026, 05:29 to 05:31 UTC)

1. **What I learned:** I had just a rough idea of customer discovery but never knew the real flow and how to plan it. This step have given me applied experience now I have prepped about what to say on each platform in different ways like text and calls.
2. **What was hard, and how I got past it:** The interview roleplay was difficult as Dale behaved like real person asking difficult things. I got past it by answering questions after thinking about the planned outreach and discussion with my cofounder Claude.
3. **What I will learn next:** Now I will use the plan and start actual outreach from 7 Dec 2026. I will learn how many of my first 40 messages get any reply, by 9 December 2026. *(The second sentence is an option I picked on a card at 05:29 UTC; Claude wrote the options.)*
