# Founder journey: before and after each step

One entry per step, added at the end of the step before the commit. The table is Claude's view, based only on that step's files and messages, and names what has not changed. The last line of each entry is mine, written by me (spelling fixes only), or left empty.

*Steps 00 to 06 were backfilled by Claude on 4 December 2026, after the step 7 entry, only from what the repo shows: each step's NOTES.md, bootcamp-feedback.md and review files, the decision log and the git tags.*

## Step 00: Readiness check (3 December 2026)

| | Before | After |
| --- | --- | --- |
| The venture | The academy's default, unnamed for me | Ledger Desk for small US shops and retailers: an AI Worker keeps and closes the books, a qualified accountant reviews, sold inside ChatGPT and Claude; biggest risk named as trust |
| Next move | Build first, then reach out (my reflection) | Reach out during the academy: email, LinkedIn or a form first, interviews on live calls, a call window of 6 to 7pm and 2 to 4am PKT each week |
| Time and money | Not set | About 110 hours a week in month one, then about 35; up to 100 USD a month plus the Claude plan; spending limits planned for steps 2 and 5 |
| Who's responsible | Not asked | Solo, both builder and expert; open question for step 8: does a qualified (US) accountant need to sign? |
| Skills tested | Assumed | Test 5 (model call, token, tool, agent loop, MCP, AI Worker) passed, with three corrections; test 2 (read a TypeScript file) failed: I said `"Nov"` where the code gives `"2026-11"`; tests 1, 4, 6 and 7 not taken |
| Deciding | Skip ahead if ready | Do the whole Founder's Toolkit from step 1, my choice after failing test 2 |

**Not changed yet:** no customer contact; my "Done when" says "I understand", which a stranger can't check in the fork; my learn-next target (3 of 20 US shop owners ready, before step 8) has no date and no messages sent.

**In one line (Claude):** a builder who planned to build first agreed to talk to people first, and a failed test showed that reading code means reading the line, not the name.

**In my words:** "My thought before was to build and then reach out; now I came out of my comfort zone to actually take the reins and reach out." (my reflection line from the step 00 NOTES, placed here by Claude at my request on 10 December 2026)

## Step 1: Your founder workspace (3 December 2026)

| | Before | After |
| --- | --- | --- |
| The AI's access | No written limits | `.claude/settings.json`: Claude reads, edits and runs tests alone, asks before deleting, installing or deploying, and never commits, tags, pushes or edits its own settings; tested in a new session (commit denied, settings edit denied, rules loaded; three screenshots) |
| Who commits | Not decided | I let Claude commit after my approval, then reverted it the same day; both rows stay in the decision log |
| Rules | None for the company | `venture/AGENTS.md` holds the rules and `venture/CLAUDE.md` imports it: my own deviation from the step, explained in NOTES |
| The promise | "Keeps the books and closes them every month" | After the ten-question co-founder interview: "know what you made this week, without logging in to any software"; not a tax tool |
| Founder bio | None | `venture/founder-bio.md` in four graded rounds (8 / 6.5 / 7 to 9 / 9 / 9): round 1 claimed the product existed; final has my name, checkable credentials, "self-funded, solo, no revenue yet", and no contact details |
| Biggest fear | Not written | A wrong number hurting a customer's taxes |

**Not changed yet:** no customer evidence; "what they rarely have" in the bio is my observation from shops in Pakistan, not US evidence; no second review recorded for this step; practice questions 9 of 10 (a "choose two" answered with one letter).

**In one line (Claude):** the AI got a fence, the company got one rulebook, and the promise moved from a monthly close to this week's profit.

**In my words:** "I thought just build and reach out, now I think about the idea first from all aspects and plan outreach from the start, because I know building is easier; knowing what to build and executing it as a solo founder is challenging." (my reflection line from the step 1 NOTES, placed here by Claude at my request on 10 December 2026)

## Step 2: How AI Workers work (3 December 2026)

| | Before | After |
| --- | --- | --- |
| Spend | No Console limits | $5 a month on a new `learn-ai-native-startup` workspace and $5 on the organization; a $200 limit was saved by mistake first and caught by checking the screenshots; the key is scoped to the workspace and expires 2 January 2027 |
| The worker | Words from step 0 | `venture/toolkit/tiny-worker`: one real run on Claude Haiku 5.5, 2 calls, $0.000249, answer 5010; `trace.json` with no key; 5 of 5 tests pass with no key |
| Guards | Not tested | Five-turn and five-cent caps in code; the turn-cap test seen failing ("expected 6 to be 5") when I broke the cap, then passing |
| Deciding | — | My main decision: check the cost cap after each call, not before, with the overshoot (about $0.001) written down as a known limit |
| The six words | Two errors from step 0 | Rewritten from this run's trace; Claude joined my short answers with typo fixes only |
| Grading | Claude's own rounds | A second review found what Claude's round 2 (9.5 / 9.5 / 9) missed: four of six words still generic, "What I learned" a plan |

**Not changed yet:** the tiny worker has no memory, no crash survival, no reviewer and no cost per result; the five-question check was on cards (recognition, not recall); my first brief was graded 6 of 10.

**In one line (Claude):** spending got two hard limits before anything could spend, and the agent loop went from words to a trace I can read.

**In my words:** "I didn't know about workspaces this morning, and now I know them well. I knew the agent loop well before this step, so it was revision for me." (my reflection line from the step 2 NOTES, placed here by Claude at my request on 10 December 2026)

## Step 3: Code you can direct (3 December 2026)

| | Before | After |
| --- | --- | --- |
| Build method | Claude writes code, I check it | My 8 rules and 12 expected answers committed as failing tests (8081fff) before `match.ts` existed; tests 1 to 12 never changed by Claude |
| Money | Not defined | Whole signed cents, no floating point; exact amount, within 3 days, same currency and direction; a different reference is no match (after Claude's pushback) |
| Review | Trust the green tests | My checklist caught Claude adding behaviour the spec never asked for (two splits answered `ambiguous`); the 30 February test failed first, then passed; test 14 caught the code breaking my rule 7 |
| Reading code | Failed step 00 test 2 | Open line-reading check 1 of 3 (`>` against `>=`; the tool runs before the stop check): the same pattern as step 00 |
| Briefs | 6 of 10 in step 2 | Three briefs raised from 6, 7 and 3 to 8, 8 and 8 |
| Grading | Claude's grades trusted | Claude first graded round 3 at 9.5 / 9.5 / 9.5; an independent review said about 5.5 mid-step and about 7.25 at the end; I agreed Claude's grade was inflated |

**Not changed yet:** the tests were dictated, not typed by hand (deviation paragraph); open findings stay open (slow split search, case-sensitive references, duplicate ids); most of NOTES was drafted by Claude; practice question 6 was wrong when I was sure; the stray tag `step-3-done` is still there.

**In one line (Claude):** I started owning the answers before the code, and found that reading code line by line is still my weak spot.

**In my words:** "I learned that the order of lines, like a tool running before the stop check, decides what code does, not its name; today I misread 2 of 3 lines in my first check." (my reflection line from the step 3 NOTES, placed here by Claude at my request on 10 December 2026)

## Step 4: Agent skills (3 December 2026)

| | Before | After |
| --- | --- | --- |
| Know-how | In chats | Two skills in `venture/skills/`: competitor-teardown (founder) and business-or-personal (expert); skills.sh searched first, two published skills read, none installed (`trust-check.md`) |
| Testing | "Did it load?" | With against without the skill: 100% against 52% and 96% against 78%; on my Mac both loaded on 30 of 30 should-use requests and 0 of 30 look-alikes (the container test had shown 3 and 5 of 30) |
| Expert rules | "I approve all" | I removed rules 4 and 6 because no IRS source supports them, kept 1, 2, 3, 5 and 7; the re-run passed 29 of 29; I am not a CPA, so a reviewer checks them in step 8 |
| The venture | Read-only | Owners send receipts and sales by chat daily, so Ledger Desk is no longer read-only (after my first answer, "anyone", was pushed back) |
| Evidence honesty | — | Claude's "AI bookkeeper" review saved as labelled role-play, not as a meeting; a second scan found a phone number the first redaction missed |
| Spend | — | $66.14 API-equivalent over 212 runs on the Max plan (not charged); Claude's review called it heavy for the step |
| Deciding | Four-column log | After the academy added "who decided", the decision log for steps 1 to 3 was backfilled in seven columns (a3f5772) and the tags kept |

**Not changed yet:** no real expert has checked a rule; the inputs are synthetic; my grades were picked on cards from Claude's options (Claude's review 9 of 10, an independent review 6.5 before fixes); the 5 line-reading questions on this code are at 0.5 of 2.

**In one line (Claude):** know-how became tested files, and a rule with no source was dropped rather than kept.

**In my words:** "how to decide which skills to build, design them using skill-creator, then test them thoroughly with test cases, both correct and adversarial ones." (my reflection line from the step 4 NOTES, placed here by Claude at my request on 10 December 2026)

## Step 5: The cloud in an afternoon (3 December 2026)

| | Before | After |
| --- | --- | --- |
| Spend | Anthropic Console only | A $5 Cloudflare budget alert before the first deploy; a separate free Neon organization, `ledger-desk-academy`, after my first try landed in my personal org |
| Company walls | Not built | A deployed Worker with row-level security enabled and forced, two roles with no BYPASSRLS, the company set per transaction; with FORCE off the three owner tests failed (shop A saw shop B), with FORCE on 8 of 8 passed |
| No company set | — | A 400 before any query plus zero rows from the database: my first pick was "an error", Claude pushed back, I chose both layers |
| Proof after cleanup | — | A final 8 of 8 run saved with SHA-256 checksums of all 17 code files, then every resource deleted one by one (`CLEANUP.md`, 8 rows) |
| Lesson | — | Postgres skips the policy for the table's owner unless FORCE is on; found mid-step |
| Commands | Pasted from chat | Two broke from words pasted with them (", then" left FORCE off; a full stop broke `wrangler delete`); now each command goes alone in its own block |
| Grading | — | Claude's review and a strict fresh Claude both gave 7.0 before my parts; honest reasoning 0.5 because most step 5 rows were the co-founder's suggestion |

**Not changed yet:** the worker-role tests were never seen failing; `WITH CHECK` and the insert grant are untested; "What I would do differently" was rewritten by Claude at my request (the comment in NOTES says so); the Neon projects are deleted, recoverable until 10 December 2026.

**In one line (Claude):** the wall between companies was proven by breaking it first, and the cloud was cleaned up without losing the proof.

**In my words:** "with FORCE off, Postgres skips policies and the owner sees every shop's rows." (my reflection line from the step 5 NOTES, placed here by Claude at my request on 10 December 2026)

## Step 6: Measure an AI Worker (3 and 4 December 2026)

| | Before | After |
| --- | --- | --- |
| Choosing a model | By price (Haiku 5.5 in step 2) | By measurement: 20 golden lines plus 10 hard ones in Promptfoo; Sonnet 5.5 29 of 30 on two runs, Haiku 25 then 26 of 30; about $1.59 against $0.10 per 300 lines |
| The model | Haiku 5.5 | Sonnet 5.5: Claude recommended it on a card first; the reason and the switch condition are mine |
| Answer key | — | I set all 20 answers; c03 and c08 changed after Claude questioned them; h05 and h09 changed after seeing Sonnet's reasoning, which Codex said reversed the hard-set ranking |
| Quality bar | None | Before we charge: 29 of 30 on lines the worker has never seen and zero mistakes on the owner's money; not met yet |
| Second review | Another Claude | Codex: 6.0 of 10 before fixes, six fixes and a full rerun, then 6.75, a fail because no spoken defence; Claude's round 3 was 8 / 9 / 8.5 |
| Defence 1 | — | Not recorded; NOTES links a silent demo video recorded by Claude and lists Defence 1 as open |
| Pace | Practice questions not yet in the academy | Practice questions for steps 1 to 6 answered alone before step 7: 57 of 60 in about 2 hours 15 minutes, to "grow the roots" first |

**Not changed yet:** no qualified expert has checked the answer key; my spoken Defence 1 is not recorded (a Defence 1 video was linked on 25 December 2026); Haiku at a higher effort level is untested until step 16; the 20 extra evals are due 8 December 2026.

**In one line (Claude):** the model choice moved from price to measurement, but the spoken defence that would prove it out loud is still missing.

**In my words:** "I have learned how to build a golden data set and then run evals to do measured development for AI workers. It's what makes model selection and the overall AI worker more dependable. Haiku and Sonnet both scored 15/15 on easy lines; only the hard ones separated them (fact suggested by Claude, picked by me)." (my reflection line from the step 6 NOTES, placed here by Claude at my request on 10 December 2026)

## Step 7: Choose your vertical (4 December 2026)

| | Before | After |
| --- | --- | --- |
| The venture | "Books for small US shops": wide, mostly about software | Finished books for HVAC contractors with 5 to 20 staff, Florida then Arizona; selling the work, not software |
| Next move | Build a demo and send it to a list of owners | Research first; 200 messages by 19 December 2026, with a kill rule |
| Who's responsible | Unclear | A qualified reviewer on my team checks each close; the owner's accountant does tax |
| Evidence | Figures taken on trust | Unsourced figures removed (BLS), beliefs listed as unverified, every link opened |
| Use of AI | Claude as builder, its grades trusted | Claude as co-founder and sparring partner; Codex checks Claude (6 against 9) |
| Deciding | A pull towards "both" | One beachhead and one model, each with what would change my mind |
| Rules | Scattered across chats | Written in `venture/AGENTS.md` ("How we check our work") |

**Not changed yet:** no customer evidence (every score is 1 or 2, from desk research); no qualified reviewer (test 8 becomes 0 if none agrees by the end of step 8); I still prefer shipping, and the next steps are people.

**In one line (Claude):** a builder with an idea became a founder with a testable bet and a date that can kill it.

**In my words:** "I learned how to go from a random idea to a structured workflow, using Claude as a co-founder, for finding a vertical, narrowing down the core idea and testing it on the 8-question benchmark to decide if we should pursue it or pause." (my reflection line from the step 7 NOTES, placed here by Claude at my request on 10 December 2026)

## Step 8: The founding pair (4 and 5 December 2026)

Claude's view, from this step's files and messages.

| | Before | After |
| --- | --- | --- |
| The venture | A vertical and a sentence; the rules of the work lived only in Claude's answers | 22 written bookkeeping rules in an approved knowledge record; 15 approved, 7 held as drafts because they touch US tax or have open points |
| Next move | "Find a qualified reviewer by the end of step 8" | Version 2: five more approved rules, a US CPA or enrolled agent for the tax rules, and a qualified monthly reviewer before any client's month |
| Who's responsible | "A qualified reviewer on my team", not found | A CA finalist as committed expert for bookkeeping rules; I decide everything else; a disputed rule comes down the same day; the monthly reviewer is still nobody |
| Evidence | Three opinions from professionals, none committed | Gate tests, a guard broken on purpose, a takedown and lift on the real record; the expert's yes and signature are my reports of messages kept outside Git |
| Use of AI | Claude drafts, Codex checks | Three AIs in the loop: Claude drafted, the finalist's assistant reviewed six times and caught Claude's errors, and its note was briefly recorded as the expert's approval |
| Deciding | Mostly accepted Claude's picks | Three decisions made against or beyond Claude's advice (interim approval, treating a reply as approval, keeping the approvals on the finalist's typed yes) |
| Rules | "Claude never records an approval" as a sentence | The same rule enforced by the build, plus a new one: only words the expert types themselves count |

**Not changed yet:** the step's target of twenty approved rules is not met (15); no US reviewer and no monthly reviewer; eight decision reasons are unwritten; I still move fast past reading (19 approvals in 43 seconds in the morning, an example command run on the real record); no customer has been spoken to.

**In one line (Claude):** the founder now has a record that can prove who approved what, and learned the hard way that an AI's review, however good, is not a person's yes.

**In my words:** "How shall founders define their roles and responsibilities and later how to interact with domain expert and discuss your idea to get their response. I drafted a msg that was sent to them in text. And used AI in different roles with an in-depth discussion on each aspect." (my reflection line from the step 8 NOTES, placed here by Claude at my request on 5 December 2026, 12:46 UTC)

## Step 8, version 2: the expert's rulebook (7 to 10 December 2026)

Claude's view, from this step's files and messages.

| | Before | After |
| --- | --- | --- |
| The venture | 22 short rules written by Claude, 15 approved by a CA finalist | A rulebook written for Ledger Desk by a fully qualified chartered accountant: 71 rules, a chart of accounts, a month-end close and a review process, in 143 knowledge-record documents, plus 20 worked examples and review contract version 2 (both approved by the expert, as reported by the founder) |
| Next move | Five more approved rules and a US tax reviewer | Test the 36 QuickBooks points in a sandbox and settle at least 20 `[VERIFY]` markers by 17 December 2026 |
| Who's responsible | A finalist approves bookkeeping rules; tax waits for a US reviewer | A qualified expert approves; tax stays with the owner's accountant by the rulebook's own boundary; the monthly reviewer is still nobody |
| Evidence | My report of the finalist's typed messages | My report of the expert's approval; scripts that check every rule document against its own rulebook section and every example against its row of the expert's pack; a gate test with each guard broken on purpose; my build admitting 163 of 165 documents |
| Use of AI | Claude drafted the rules | The expert's own AI team assembled the rulebook; Claude reviewed it, measured its confidence rule on 52 made-up events and split it into documents |
| Deciding | Accepted Claude's picks on structure | Chose against Claude's pick (one document per section, old rules removed but kept under the step-08-done tag), chose no separate cash set, and stopped the circling on proof of approval |
| Rules | "Only words the expert types count" | "The approval is settled on my report; say its source once, plainly" |

**Not changed yet:** 51 of the 71 rules have no worked example, and the 20 examples are made up, not real cases; 90 `[VERIFY]` markers are open; no monthly reviewer; no customer has used the rules.

**In one line (Claude):** the knowledge record went from Claude's guesses checked by a finalist to a qualified accountant's own rulebook, and the founder chose how it is stored.

**In my words:**

Assumed by Claude: the "Before" column is the state at the step-08-done tag on 5 December. (About 09:30 UTC, 10 December: the After column and "Not changed yet" updated for the 20 worked examples, which the founder recorded as approved at 09:21 UTC, and review contract version 2; the founder's next move is the founder's own learn-next line.)

## Step 9: A problem you can test (5 December 2026)

Claude's view, from this step's files and messages.

| | Before | After |
| --- | --- | --- |
| The venture | "Finished books" for HVAC owners; the pain described as weekly cash, with no numbers | Two testable statements: FL/AZ HVAC owners (a ~$10,000 gap, ~2 times a year, ~$1,000 to $1,400 a year) and small US practices that don't outsource ($12,000 to $18,000 a year in turned-away fees) |
| Next move | "Talk to owners" | Six assumptions, each with a question about the last time and a kill rule, ready for steps 11 and 12 |
| Who's responsible | A person reviews each close (step 8 contract) | The same on paper, but I questioned it ("we are building an AI accountant"); parked until step 13 or 17 |
| Evidence | Owner pain taken as weekly and serious | My own numbers, checked with a sum against the Fed's card rate, showed the owner pain is small; the figure came down by about four times. *10 December 2026 (Claude):* "showed" is too strong. The sum rests on assumed inputs (a $10,000 gap, 6 to 12 weeks, one lost discount), so it lowered my guess. It didn't measure the pain |
| Use of AI | Claude asks, I answer | Another AI's answer made me doubt the vertical; Claude kept its unopened figures out and turned the doubt into an assumption |
| Deciding | First picks kept everything (six assumptions; "all feel like kills") | Narrowed to three per side with a survive-or-die test; went against Claude twice (both buyers equal; human review parked) |
| Rules | "Guesses are guesses" said, not shown | Three rules from my own risks at the top of `problem.md`; every figure in an "Unverified" list |

**Not changed yet:** no conversation with an owner or a practice; the offer still names no dollar outcome; whether a person reviews the work and what practices are told are open; practice questions fell to 6 of 10.

**Changed on 10 December 2026 (Claude's wording):** Claude built this with me as my developer on 10 December 2026. Claude settled the open scoring points as its own picks (`problem.md`, section 3, "The open points, settled"), wrote the rules as code with tests (`venture/toolkit/problem-test-scorer/`), and ran both question lists as a dry run with six made-up people (`step-11-plan-customer-discovery/evidence/dry-run-2026-12-10/`). None of it is evidence about a customer. I have not reviewed the picks, and I have not rehearsed the lists out loud.

**In one line (Claude):** the founder's guesses became numbers that can be wrong, and the first sum already said the owner's pain may be too small to pay for.

**In my words:** "how to write problem hypothesis and why it's essential to work on after deciding on an idea and finding a domain expert" (my reflection line from the step 9 NOTES, placed here by Claude at my request on 5 December 2026, 17:46 UTC)

## Step 10: Market and competitors (5 December 2026)

Claude's view, from this step's files and messages.

| | Before | After |
| --- | --- | --- |
| The venture | "Finished books" for HVAC owners and practices, rivals named loosely (Claude, the step 7 YC startups) | A map of 24 rivals in four tiers with links (26 rows on 10 December 2026, with some companies in more than one tier); one seller, Wishup, lists done-for-you HVAC books from about $300 a month ($300 each time its page was read in my Chrome; $299 on the copy Codex opened), and the Housecall Pro and QuickBooks Live prices first listed here had no working source after the link check of 5 December 2026 |
| Who we plan against | Not named | Owners: Claude plus QuickBooks; practices: AI tools for firms. My first picks were Housecall Pro and offshore firms; I switched after Claude's argument |
| What the owner pays for | An AI accountant; platform independence; the records we own | "Honestly no one" pays $300 for the AI alone (my belief from desk research; no owner has been asked); what they'd pay for (a person checking, a tested error rate, or neither) is left for owners to answer in step 12 |
| Market size | A $1 million guess, first written as "the max number" | Obtainable revenue is not known yet: no owner has paid, step 12's one snapshot (80 first messages, 0 replies noted, 8 December 2026) is not a reply rate for the beachhead, and there is no buying rate (how `market.md` leads since 10 December 2026; Claude's change as my developer). The worked scenario is $59,004 a year: 33 assumed owners on Books at $149 a month, the planning price (Claude's pick). *As the step ended on 5 December 2026:* a headline of $118,800 a year (33 owners at $300), the smallest number in the file but an assumed 1% share, not yet proven; at step 7's reply rate *[corrected 10 December 2026: step 7's bar is 5 agreed conversations from 200 messages, a rate of agreed conversations, not a reply rate]* it needs 1,320 to 6,600 messages to 3,278 sites |
| Ambition | $30k a month in 4 to 6 months, $100k by year end, $3M to $10M | The same target worked back at the planning price (Books at $149 a month, since 10 December 2026): 646 owners for $3 million and 2,152 for $10 million at 2.6x, which is 19.7% and 65.6% of the Florida and Arizona sites; on Books checked at $249, 387 and 1,288. At the 1% share `market.md` assumes, Florida and Arizona alone don't carry it (the count behind that is a scenario's denominator: sites with 5 to 19 employees in a Census category that mixes HVAC with plumbing) *[fourth round, 10 December 2026: this used to say flatly "Florida and Arizona alone can't carry it"]*, so `market.md` now has an ordered path: the rest of the US, then electrical contractors, then practices (Claude's order as my developer, 10 December 2026). Verdict "profitable, smaller", start at $10k (my card pick and my words of 5 December; whether 10k is a month or a year is still mine to say). *As the step ended on 5 December 2026:* 321 to 1,069 owners at $300 a month, 10% to 33% of Florida and Arizona |
| Use of AI | Claude researches, I accept | I asked "why beat any?" and "what do we own?", and pushed back on option 2 ("too cheap and unreliable") |
| Deciding | Mostly Claude's picks, tapped fast | Main decision: Claude's picks accepted within about 30 seconds each; two decisions against Claude (leave the $300 question open; verdict wording kept). *10 December 2026:* the planning price ($149) and the order of the expansion path were Claude's picks first, and I went through them in chat that day and kept them |

**Not changed yet:** no owner or practice has been asked anything; every price is what a rival asks, not what a buyer pays; my link check says the links load, not that each says what the file says; objective 2.3 is still my weakest (six practice misses over steps 9 and 10).

**In one line (Claude):** the founder came to believe, from desk research and before asking any buyer, that the AI alone is not what anyone would pay for, and sized a market whose smallest number still has to be proven by outreach.

**In my words:** "I have learned how a startup is valued, what TAM, SAM and SOM are, and at the end, research for our competitors and what they are doing, divided into 4 categories. Understanding how a company is valued and why firms and software are different. Now I can easily calculate valuation." (my reflection line from the step 10 NOTES, placed here by Claude at my request on 10 December 2026)

## Step 11: Plan customer discovery (5 to 7 December 2026; draft, updated before the commit)

Claude's view, from this step's files and messages. Updated on 7 December 2026 at 05:04 UTC, before the practice questions, the Codex review and my own lines.

| | Before | After |
| --- | --- | --- |
| Who I reach | 200 messages to Florida and Arizona HVAC owners (step 7); practices added as an equal buyer (step 9) | Four profiles in parallel, my pick against Claude's; the kill rule still judged on HVAC rows only. In the interview I said the problem belongs to firms with 5 to 20 staff, a day after choosing that a reply from any size counts toward the 5 |
| What counts | "Agreed conversations", undefined | A booked call, or a written reply answering all 3 questions with a real past event. My first words were "consent", then "any reply"; both changed after Claude's argument |
| The ask | 20 minutes with a stranger (Claude's first draft) | 3 questions by reply or 10 minutes, after I called the draft "too Claude pilled and generic" and said a call with a stranger is effort |
| Standing out | Not thought about | A test in three groups: a personal 60 to 90 second video, one recorded cash tip, and a plain message. My first idea, a 10-minute Claude tutorial per firm, was dropped after Claude's argument |
| Use of AI | "Make it 100x with you Claude", and "I review and ask you to send" | Claude researches public pages, drafts and builds the list; I send every message myself. I also asked Claude to write the practices' questions and to "show simulated answers" for my interview; it wrote the first, labelled as its own, and refused the second |
| Evidence | No list, no tracker | 200 screened HVAC firms in a private sheet (141 Florida, 59 Arizona), staff size known for almost none; a tracker that refuses personal details, with 22 tests, 19 guards broken on purpose, and the first day's 40 rows listed |
| My questions | None written | 6 by hand, all for owners; the audit found 4 that lead or ask about the future and none that test O1 or O5 as written. I accepted the audit's rewrites; the practices' questions are Claude's |
| Talking to an owner | Never tried | One rehearsal with a made-up owner: I pitched in my opening, asked 2 of 9 questions and ended early. Three tries later my opening had my name, no pitch and a time asked as a question; in two tries I stopped offering answers to pick from. My answer to "why do you need to know what I pay?" isn't settled |
| First channel | Email and calls assumed | Contact forms first, because email needs a postal address and calls a US number, and I have chosen neither |

**Not changed yet:** no one has been contacted; the step 7 date of 19 December leaves 5 working days for 200 messages; the footer address, a US number, video hosting and the volumes for three profiles are undecided; the form message is Claude's draft and I haven't made it mine; several "why" cells in the decision log are empty.

**Changed on 10 December 2026 (Claude's wording):** Claude built this with me as my developer on 10 December 2026. Claude ran both question lists as a dry run with six made-up people and timed the words; put the questions that feed a scored test first on every call; settled the call I offer at 15 minutes; withdrew two allowances I had written for myself on the legal checks, with no call recorded until the rule where I live is checked; and wrote down how a reply is judged and the path from a reply to a call. Each is Claude's pick, a row in the decision log, and mine to change. The message in use and its follow-ups are step 12's and were not touched.

**In one line (Claude):** the founder's sharpest move this step was rejecting Claude's outreach as something he would block himself, and his weakest was handing Claude the parts that were his to write; the rehearsal showed he fixes a line fast once he sees what it costs him.

**In my words:** "I had just a rough idea of customer discovery but never knew the real flow and how to plan it. This step have given me applied experience now I have prepped about what to say on each platform in different ways like text and calls." (my reflection line from the step 11 NOTES, placed here by Claude at my request on 10 December 2026)

## Step 12: Talk to real people (7 to 11 December 2026)

Claude's view, from this step's files and messages. Written on 11 December 2026 at 08:14 UTC, and updated later that day after my answers and the close at five talks.

| | Before | After |
| --- | --- | --- |
| Outreach | 175 firms listed and none sent (7 December, 09:27 UTC) | First messages to 132 firms on 7 and 8 December (117 owners in Florida and Arizona, 15 US practices), with a daily lead finder and reply check; no reply is recorded in the tracker yet |
| Who I talked to | Nobody | Five people I know personally: a CA partner, a CA intern and two employed CAs at local accounting firms, and the manager of a small US remodeling company. No HVAC owner or US practice yet |
| What the talks showed | The riskiest assumptions written in `problem.md`, none tested | No test in `problem.md` moved. In one shared summary of three local firm talks, the firms use AI chat tools with their own prompts and templates; the remodeler keeps its books in a Google Sheet and sees an accountant once a year ([synthesis 1](../evidence/interviews/synthesis-1.md)) |
| Who counts | Owners and practices from the outreach lists | Local firms and the remodeler count toward step 12's interviews, reported beside the profiles and never in them; simulated interviews never count |
| How talks are written up | Same-day debriefs with the interview-debrief skill, planned | All five written on 11 December from my memory, the day after the talks (two days after for INT-04), with no exact words; the next five are to be written the same day, in their words |
| The tracker | Cold outreach only | Warm introductions too, with their own rules (49 tests, 33 broken guards caught); its guard-breaker had read every guard as MISSED on this Mac's Node, and now works |
| The step's close | Ten talks and two syntheses, in my Done when | Closed at five, the floor, with one synthesis ("We have completed baseline already", my words, 11 December 2026) |

**In my words:** "I have understand what it means to talk to real customers mean by using different channels and outreaching them. In this step I have learned about warm and cold leads, funnels setup." (from my step 12 reflection, spelling fixed only; placed here on 11 December 2026, as for the earlier steps)

## Step 15: The Idea gate (7 to 11 December 2026)

Claude's view, from this step's files and messages. Written on 11 December 2026.

| | Before | After |
| --- | --- | --- |
| The gates | Four pass marks set on 7 December, before any reply | 1 not passed, 2 partly passed, 3 not passed (0 owner signals against 2), 4 not passed; no pass mark moved |
| The company | HVAC owners, a monthly fee for finished books, Florida first | A tie-out layer on a client's books, sold to accounting firms, through MCP apps in claude.ai, reading spreadsheets or QuickBooks; a new hypothesis |
| What would undo it | The step 7 kill rule | Tests A (5 firm talks by 31 Dec) and B (a month of client books by 31 Jan), logged in `tie-out-test-log.md` |
| `vertical-decision.md` | A draft | Final, entry route piggyback first |

**In my words:** "Firms won't pay for coding, because QBO and chat AI already do it. What they will pay for is proof that the books are right: each balance tied to an outside document, with only the breaks sent to a reviewer who signs off." (from my step 15 reflection, spelling fixed only)

## Step 14: The prototype as a prop (7 to 11 December 2026)

Claude's view, from this step's files and messages. Written on 11 December 2026.

| | Before | After |
| --- | --- | --- |
| The prop | An idea: the owner adds an expense (my first pick) | The Monday cash note, built and tested on 7 December (22 tests), published as a claude.ai artifact; the step 13 "Would you approve it?" page also used |
| Who tried it | Nobody | Five people from the step 12 talks on 10 December: a remodeling manager on the cash note, and four CAs (two of them CA interns) on the approve page. No HVAC owner |
| What they did | My prediction: excitement, then either stuck or end to end | The manager moved around the note easily and saw no value he would pay for; two CAs stopped at the first screen, one said it sounded like a quiz, one checks AI by comparing its work on sample data with his own |
| The concept | Version 1: the Monday cash note for HVAC owners | Version 2: the accountant prop becomes a side-by-side comparison; the owner side parked until the Idea gate |
| Who I lean toward | HVAC owners, the beachhead | Accounting firms, if no HVAC owner replies by step 15 (my words in the co-founder interview) |

**In my words:** "Building prototypes early can help you find if the thing you are building is actually a real problem that you are the right fit to solve, before you spend weeks or months in engineering the initial prototype." (from my step 14 reflection, spelling fixed only)

## Step 13: Price it before you build (7 December 2026; draft, updated before the commit)

Claude's view, from this step's files and messages. Written on 7 December 2026 at 09:50 UTC and updated at 10:35 UTC after the Codex review.

| | Before | After |
| --- | --- | --- |
| The price | $300 a month, one working source (Wishup), from step 10 | Two plans, my pick: **Books** $149 a month up to 400 transactions then $0.25 each, with a 30-minute spot check; **Books checked** $249 with a vetted accountant; practices $25 a client file. Both guessed until 5 interviews. My guesses moved from $200 a month, to $0.01 then $1 a transaction, to $249, to the two plans |
| What a month costs us | Never added up | About $38 for Books and $74 for Books checked at 400 transactions: model calls $4.26, runtime and data $1.50, our support $8.12, refunds $7.45 to $12.45, card fee $4.62 to $7.52, and the person who checks ($12.18 for a 30-minute spot check, $40.23 for an accountant's hour) |
| What I thought costs most | "Model will be most costly as we need good model" | The model is a small cost ($4.26 of about $38 a month on Books; runtime and data are smaller still); Haiku or Opus move the month by about $4. The price and the number of transactions move it by $88 to $137 on Books (on Books checked the price moves it by $229); the person's time is the biggest cost we control |
| What sellers ask and what job posts offer (not what owners are known to pay) | Public price pages | Also job posts: on 7 December a US home improvement contractor's post offered a person $6 to $9 an hour for 5 hours a week (about $130 to $195 a month); the search no longer shows it. I found the first post; Claude found the rest |
| Who checks the work | A qualified reviewer checks each close (steps 7 and 8) | "We don't offer human resources at the moment"; a full check became a $100 add-on. After Codex pointed at the step 7 rule, Books got a 30-minute spot check (my card, then "30 minutes") |
| The cost model | None | 50 tests in TypeScript (112 on 10 December 2026, after tests for the what-if tables, the source register and the sensitivity rows were added; 142 later that day, after tests for the three cost assumptions together and for the printed report), written before the code, 10 guards broken on purpose (one missed at first, so a test was added); every input labelled measured, quoted or guessed, with a source row |
| Understanding | | I said I was "fully confused" by the model; the money-in, money-out version of four lines is what made it make sense |

**Not changed yet:** no interviewee has said what they pay or how many transactions they have; nobody has agreed to be the vetted accountant; the step 9 pain ($1,000 to $1,400 a year) is still below both plans; I haven't answered the check question about 100 transactions.

**Changed on 10 December 2026 (Claude's wording):** the three cost assumptions the model left open are set, as Claude's picks as my developer, which I went through in chat on 10 December 2026, not mine: 5% of months redone at our cost; 120 onboarding minutes for a new owner and 30 for a practice client file, spread over 12 months; review and support minutes that grow in step with transactions above 400. They are guesses. Applied beside the model, Books would leave $105.58, Books checked $168.23 and a practice client file $13.60 at 400 transactions. The model's own figures ($110.87, $174.92 and $14.93) and the prices did not change.

**In one line (Claude):** the founder's best move was bringing a real job post that showed what one US firm offers to pay for this work (an offered budget, not a price anyone accepted); his weakest was setting a price and a contribution target before seeing the costs, which the model then corrected.

**In my words:** Before this step I thought our price is just the same as what is paid to a bookkeeper. Now I know how to make a pricing model that breaks price to different units of work from AI inference and compute to domain experts minutes cost, because I have build a model for HVACs.

## Step 16: Choose the foundation (7 to 8 December 2026)

Claude's view, from this step's files and messages. Written on 8 December 2026 at 09:35 UTC, updated at 10:15 UTC after the Codex review; confirmed by me at 10:48 UTC.

| | Before | After |
| --- | --- | --- |
| The foundation | A guess: "c" (the OpenAI Agents SDK), "but I am biased, don't know about b" | Pi Durable on Cloudflare, picked on a card after the evidence; my reason names GitHub stars, building over a managed service, and caching |
| What I had tried | The Agents SDK, which I know well; Pi never | The same read-only worker built three times (Pi Durable, Agents SDK, Managed Agents), the same 5 failure tests written first and seen failing (23 of 23), then 5/5, 4/5 and 5/5 |
| What a kill does | Not known | On my Mac, Pi was killed after the tool and before the reply and finished with one answer; the SDK lost the run, ran the whole job again and paid twice; Managed Agents' session finished on Anthropic's side (recorded, not live) |
| What a foundation costs | Not known | On step 13's job mix, about $2.10 a customer month apart at most (under 2% of Books' contribution); the gap I saw was prompt caching, a default and not the foundation |
| A cheaper model | Not tried on this worker | Haiku 5.5: 9 of 10 twice, at about a fifteenth of Sonnet's cost. Run 1 missed by adding money itself; run 2, with stricter checks, missed by calling missing books "empty". Sonnet dropped to 9 of 10 under the stricter checks |
| Guards | | 8 broken on purpose across the three workers and the live endpoint; one break first passed, so test 4 was made stronger. After Codex (6 of 10), three golden checks were made stricter and tried on 14 good and bad answers |
| What would change my pick | Not asked | Two measured triggers: a chart that won't stream into Claude after 3 days at step 38, or Pi resuming fewer than 7 of 10 killed runs at step 29 |

**Not changed yet:** Managed Agents was not killed live; categorizing (the real job) was not run on any foundation; the reason for my pick doesn't name the live kill; step 15's gate is still open, so this step can't be tagged; step 00 tests 1, 2 and 4 wait for 13 December.

**In one line (Claude):** the founder's best move was insisting on building all three hands-on instead of pricing one from a page, which is what produced the live kill evidence; his weakest was a reason that leaned on GitHub stars rather than the kill that ran on his own Mac.

**In my words:**

## Step 17: Architecture, scope and the product's rules (8 to 12 December 2026)

Claude's view, from this step's files and messages. Written on 12 December 2026.

| | Before | After |
| --- | --- | --- |
| The slice | The README's placeholder: a month kept and closed for one shop, drafted by Claude on 8 to 10 December before the gate | For an accounting firm, one client and one month: prepare, prove twelve balances, hand over; the reviewer approves by exception and signs. I asked Claude for slices first and chose the full loop over its read-only suggestions |
| The company in the design | Each set of books is a company | Two levels: the firm, with each client walled inside it |
| The books | Our own ledger | The client's QuickBooks; a spreadsheet export read and proved only |
| How features join | No rule | A rule accepted in the morning (two firms describe the problem) and replaced the same day (a real engagement needs it). Financial statements refused under both |
| The guards | Tested for the old one-wall design | The new ones tested in plain Postgres: 20 of 20 held, 7 broken on purpose and each leaked |
| What was challenged | Nothing | Three role-played challenges: one answered with a pasted note I kept, one conceded and turned into the spreadsheet change, one refused in four words |
| Reviews | None | Codex 4 of 10 before fixes; Claude 8 of 10 after them |

**Not changed yet:** no firm has asked for any of this; the five new failure cases have not been seen by the expert; the permission request is not sent; nothing has run against QuickBooks.

**In one line (Claude):** the founder's best move was saying plainly that "build ledger" means maintain it, which turned a narrow read-only checker into the product the founder actually wants; the weakest was adding spreadsheets on a challenge Claude made up, on the day the rule against exactly that was set.

**In my words:** Before this step I thought just get an idea and build. Now I know how to think of an idea, refine it and pick what to build from that full idea, because I have practice gone through...

## Step 18: Build the durable worker (12 December 2026)

Claude's view, from this step's files and messages. Written on 12 December 2026, before the founder's reflection.

| | Before | After |
| --- | --- | --- |
| The worker | Step 16's one-tool comparison worker | The close worker on Pi Durable with eleven tools, every one through the door |
| The door | A design in step 17 | Built, with three adapters held to one contract suite: a fake, an export reader and our own ledger |
| QuickBooks | A planned adapter | Moved to step 45; five QuickBooks export layouts are read and tied to each other instead |
| Our own ledger | Left out of the slice | Six tables with guards in the database, tested on plain Postgres and on Neon |
| Approval | A sentence in the spec | By exception, through signed, one-use, expiring links, with nothing running while it waits |
| A real model | Never run on this worker | Fifty made-up jobs on two models, seven full runs, about 2.18 US dollars, with coded checks; the last two with the door's records on Neon (the production branch by mistake, not dev) |
| The door's records | Planned as Neon tables | Sixteen insert-only tables under forced row-level security; the Worker logs in as a role that is not the owner, through a Hyperdrive binding (local so far) |
| The rules | Planned to come from the rulebook's build | Read from `venture/ksor/build.lock.json`: 126 admitted rule documents and the build's ID |
| Tests | 124 of 156 passing at the first commit | 241 in the Workers run and 122 on Postgres passing; more than ninety guards broken on purpose |

**Not changed yet:** the Worker is not deployed and the pooled Hyperdrive has not been used; the client's books in the live runs were still a made-up stand-in; three choices about loading the rules were made by Claude and are not confirmed by the founder; the expert has not seen failure cases 2, 8, 10, 11 and 13; Codex graded the step 6 of 10 before these fixes and Claude 8 of 10 after them, with two of Codex's findings still open and no second review of the last two stages; no firm has seen any of it.

**In one line (Claude):** the real model found in ten minutes what two hundred recorded tests had not, a break missing from the worker's own reply; the weakest moment was a key and a database password pasted into chat to get there.

## Step 19: Workers delegate, Workflows execute (13 December 2026)

Claude's view, from this step's files and messages. Written on 13 December 2026, before the founder's reflection.

| | Before | After |
| --- | --- | --- |
| The month | `start_month` did everything inside one request | A Workflow with named steps that waits for the reviewer for days and carries on where it stopped |
| The record of a month | The door's records only | A case file for each client and month that can only be added to, with the server setting where each fact came from |
| Starting a month | By asking in a chat | By a schedule on the client's own day, or a signed event that an export arrived; never twice |
| The coordinator | Planned per client | One per firm, by the founder's decision: the firm's budget, its stop switch and the locks |
| Announcements | None | An outbox written with the change itself, delivered by a queue, with a daily check that the two sides agree |
| Which books the worker opens | Always the stand-in | Chosen from the client's settings, with no fallback |
| Neon dev branch | One guard check on empty tables | One whole made-up month, which the founder approved and signed |
| Tests | 241 in the Workers run and 122 on Postgres | 595 and 212; 156 guards broken on purpose in stages 7 to 10 and 12 to 18 alone |
| Independent review | Codex gave step 18 6 of 10 | Codex gave 6, then 6.5, then 6.75 of 10, below the pass mark of 7; its real faults were fixed after each review except the ones `NOTES.md` lists as known limits |

**Not changed yet:** nothing is deployed; the books in the full month were the stand-in; no firm has seen any of it; a posted bill still leaves a false break in accounts payable.

**In one line (Claude):** the founder made all seventeen placement decisions before any code and kept one against a direct argument; the weakest part is that most rest on the options we weighed, without a separate reason of the founder's own.

**In my words:** "I learned that the AI worker should hand long work to a Workflow: the worker talks and drafts, the Workflow keeps the order, waits for days and carries on where it stopped." (from my step 19 reflection, 13 December 2026)

## Step 20: The customer door (13 to 14 December 2026)

Claude's view, from this step's files and messages. Written on 14 December 2026, after the founder's reflection.

| | Before | After |
| --- | --- | --- |
| Who is speaking | A made-up firm loaded by tests; every chat ran as the AI preparer | Real sign-in (Better Auth) with firms, five roles and a limited client role; each tool checks the person speaking, their firm and their assignment |
| How the books change | Chat and Workflow could both post (his first pick, D) | C+, his final pick: chat and buttons start the month's Workflow; only the Workflow posts |
| Approving and signing | A reviewer's chat could make the model sign | Only on the signing page, signed in, with the reviewer's own passkey touch, showing what is signed |
| Another firm | Tested in code only | Three live break-in tries from a made-up Firm B on staging, all refused, and an unknown client gets the same answer |
| Messages | None | Telegram live: a photo, a PDF and a voice note became proposals 144, 151, 157 and 162, with each file kept and the voice words saved beside it; WhatsApp built and tested with stand-ins |
| Where it runs | Nothing deployed | A staging Worker on the Neon dev branch, near a US region, so Telegram can be reached |
| Tests | 595 Workers and 212 database | 799 and 284, all passing on his Mac at 16:03 UTC; dozens of guards broken on purpose |
| Independent review | Codex 6.75 for step 19 | A separate Claude reviewer: 7 of 10 before the fixes, 8 after the live test; its top finding fixed the same hour |

**Not changed yet:** WhatsApp has never carried a real message; the cash voice note credits accounts payable, not cash; the worker cannot see inside an image or PDF; the made-up client is the only one on staging; the review was by Claude, not Codex; most stage sections are Claude's drafts; no firm has used it.

**In one line (Claude):** live use found six bugs that 798 tests had not, and the founder's own push ("we constrained the AI worker too much") turned a string-matching patch into a tool that lets the worker choose while code still checks.

**In my words:** "Before step 20 I thought the AI worker's most common interface would always be Claude or ChatGPT with an MCP app, even though I have used OpenClaw and made custom AI agents with social apps as the interface; after watching my own Telegram messages become entries, I have a different perspective, and it drives the Universal AI Application to a cleaner implementation." (14 December 2026, 16:15 UTC; typo fixes only)


## Step 21: Your product as an MCP connector (14 to 15 December 2026)

Claude's view, from this step's files and messages. Written on 15 December 2026, before the founder's reflection.

| | Before | After |
| --- | --- | --- |
| What the tools were for | Many tools that each looked right and together did little on a real month (the founder's own words) | Seven tools built around three jobs: a receipt becomes a right draft, "what needs me?", "why doesn't the bank agree?"; none approves, posts or signs |
| How a score counts | Any answer counted | Only finished work counts (the founder's rule) |
| Receipts | 0 of 10 drafted right | 8 of 10 right and none wrong; 6 of 10 on ten new documents, none wrong |
| Tool choice | Not measured | 19 of 20, one model, one run |
| Where it runs | Our own chat and Telegram on staging | Also inside Claude and ChatGPT on staging, signed in on our own page for one firm at a time |
| "Why doesn't the bank agree?" | No answer | The two real lines named in both apps, with "can't tell which one" when two fit |
| Staying connected | (none) | A connection renews until removed or unused for 30 days, whatever the AI app asks for (the founder's call: "ours") |
| Tests | 799 Workers and 284 database | 951 and 360 (after step 16's spend stack was removed), all passing on the founder's Mac on 15 December 2026 |

**Not changed yet:** a receipt has not become a draft live inside an AI app; a photo attached inside Claude or ChatGPT doesn't reach us; the Inspector's screen was not shown, only its command line; `get_spend` still skips the door; no firm has used it.

**In one line (Claude):** the founder's complaint that the tools proved no value reset the step around three jobs and a score that counts only finished work, and live use in Claude and ChatGPT then found three faults the tests had not.

**In my words:**

## Step 22: Your first MCP App (15 December 2026)

Claude's view, from this step's files and messages. Written on 15 December 2026, before the founder's reflection.

| | Before | After |
| --- | --- | --- |
| What a person sees in Claude | Text only: a list of what needs them | A month screen that opens on the person's next decision (the founder's pick B), with a strip counting every open item |
| A new firm's first minute | An empty list | A front page with the person's clients, and for an owner or admin "Try Ledger Desk with a sample client" (last month's made-up books, one click, nothing real touched) |
| Approving | A plain page reached by a signed link | The same page, now drawn with the same entry card as the chat screen; still only there, with the reviewer's passkey |
| A review left halfway | Lost when the chat closed | A reviewer's marks kept for their firm and their person, never for anything typed |
| What Claude says under a screen | Repeated the whole list | One line (seen live after the note moved to the top) |
| Where the screens run | (none) | Claude and ChatGPT on staging |
| Tests | 961 Workers and 375 database | 998 and 407, all passing on 15 December 2026, with 25 written scenarios |

**Not changed yet:** the sample card not seen live (the connector signs in as a made-up preparer); nobody has pressed "Use the suggestion" live; the approval page with real entries not seen live (no link was open); no firm has used any of it.

**In one line (Claude):** the founder's three risks set the order (agree the journey on a prototype, test live early), and live use in Claude then changed two things no test had shown: the host asks before a screen speaks, and where a note sits decides whether the model repeats the screen.

**In my words:**

Assumed by Claude: the "Before" column is the state at the step-21 commit (59d7be7); the test counts are from runs on the founder's Mac on 15 December 2026.

## Step 23: Long work in the chat (16 December 2026)

Claude's view, from this step's files and messages. Written on 16 December 2026, before the founder's reflection.

| | Before | After |
| --- | --- | --- |
| Starting a month from a chat | Started at once on the model's word | Asks first: a form in Claude web (tick, then Submit), a short code where the app has no form (ChatGPT shows it in its own allow prompt) |
| What the app gets back | A sentence | A task handle at once; Claude web follows it with `tasks/get` in the background |
| Knowing the month waits | Ask `what_needs_me` | Also two events, `close.ready_to_approve` and `close.waiting_for_you`, by poll or signed webhook, IDs and one sentence only |
| A reviewer removed mid-month | The approval page refused them (step 20) | The door also refuses to post their approval, and the proposal is marked invalid |
| Where approval and signing happen | The passkey page | Still only there (the founder's pick C) |
| Tests | 998 Workers and 407 database | 1037 and 408, all passing on 16 December 2026 |

**Not changed yet:** no app has subscribed to our events (ChatGPT only lists them); no live poll from our own test client; a chat yes can be given by the AI itself where the app has no form; no firm has used any of it.

**In one line (Claude):** the founder's first pick (signing in the chat) met the rule that the AI never signs, and live use in Claude web then found the one fault no test could: our task result's shape was refused until it matched the 2026 schema.

**In my words:**

Assumed by Claude: the "Before" column is the state at the step-22 commit (e716ac3); the test counts are from runs on the founder's Mac on 16 December 2026.

## Step 24: Security review before any user (16 December 2026)

Claude's view, from this step's files and messages. Written on 16 December 2026, before the founder's reflection.

| | Before | After |
| --- | --- | --- |
| Who can make an account | Anyone | Only someone invited by email address |
| A new reviewer | Could approve at once | Decides nothing until the firm's owner confirms them with a passkey touch, and only with the passkeys confirmed |
| A stolen signed-in session | Could add a passkey, change roles, link a phone | Each needs a touch of a passkey the person already has |
| AI apps that may connect | Any with a public document | Claude and ChatGPT; one press disconnects them all |
| What the reviewer sees | Account codes and the AI's words | The receipt itself, who sent it, account names |
| Books that move before a signature | Could be signed | Nothing is signed; the month checks again |
| Attacked on purpose | Never | 49 tool attacks and 20 chat attacks on staging, none got through on the final version |
| A whole month, start to signature, with nobody at the keyboard (added 18 December) | Never run; only unit tests | Run on staging by made-up people with virtual passkeys: question, answer, drafted move, approval, post, signature, three refusals; it found a loop no test had, now fixed; the last clean run cost $0.031426 |
| Who am I, and who does this? (added 18 December) | Answers and pages named no role or firm; the owner saw a Start button they could not press | Every answer says "Signed in as <role> at <firm>." and who does what the role does not; the owner is told who starts months |
| A month signed while a question is still open (added 18 December) | It would end "finished", with the parked amount in the holding account | The holding balance is not signed: it goes over as an open item with its question and amount, the rest is signed, and the month says "signed with N open items" (the co-founder's suggestion the founder accepted; the expert asked to confirm) |
| A firm of one (added 18 December) | Each person had one role; a firm needed a second person to confirm its reviewer, so a person working alone could not approve or sign | Roles are a list (owner and reviewer), read by one function and checked by B5. The owner makes themselves a reviewer with their own passkey touch; everything they approve or sign says "self-confirmed reviewer" (F-31). Reviewers may report facts, the AI still prepares, and each entry says who reported it. Proved on staging the same day: staging's members moved to role lists with none lost, a firm with four people still passed all 17 walkthrough checks, and "Made-up Solo Firm 1" ran a whole month alone, signed by a self-confirmed reviewer with 2 open items, for $0.030951 |
| Tests | 1037 Workers and 408 database | 1145 and 469, all passing on 16 December 2026 |

**Not changed yet:** the founder answered three review questions, but no person has read the code, only two AIs; passkey approval has not been seen in a real browser on staging; no lawyer has read the privacy notice or the pilot terms; no firm has used any of it.

**In one line (Claude):** the founder's rule "find and fix" held for all but one finding, which is not a security hole, and each new pair of eyes (an AI reviewer, then Codex) still found faults the one before had missed.

**In my words:**

Assumed by Claude: the "Before" column is the state at the step-23 commit (099c35c).

## Step 25: Measure before launch (19 December 2026)

Claude's view, from this step's files and messages. Written on 19 December 2026, after the founder's reflection.

| | Before | After |
| --- | --- | --- |
| What success means | Not written down | `metrics.md`, committed before any pilot firm: activation (the reviewer signs the first client month), Day 7, Day 30, revenue and referral, each with a target by 31 January 2027 and its false positive |
| What the product records about its own work | A running cost per conversation | One row per model call and one per job, with one correlation ID per job; what each job proposed; accepted or corrected; signed months; who started a month |
| How the founder sees it | Nothing | A weekly report, twice: all firms, then without students' and friends' firms; samples never counted |
| A firm that goes quiet | Unnoticed | Listed after 14 days, for one question asked by hand: "busy, or not useful?" |
| On staging | Usage rows of step 25's first part | The second part and version `50e50c00`; one real month whose rows match the firm's spending figure to the millionth |
| Tests | Step 24's suite | 1328 Workers and 610 database tests, all passing on 19 December 2026 |

**Not changed yet:** no real firm has used it, so every number so far is made-up or a test firm's; a chat turn has not run live.

**In one line (Claude):** the targets came before any user, the counting was proven on made-up and real rows, and the open question that matters most, a quiet firm meaning no time or no value, now has a way to be answered.

**In my words:**

Assumed by Claude: the "Before" column is the state at the step-24 commit (`5844968`), apart from the usage rows' first part, which went on staging during step 25.

## Step 26: First users (20 December 2026)

Claude's view, from this step's files and messages. No real firm is in it: every firm and client below is a rehearsal with an AI-played client, not a pilot.

| | Before | After |
| --- | --- | --- |
| Where the product runs | Staging only | Production too, on its own database, with backups proven by restoring them (`97239008`) |
| How a client's month gets in | A sample button, or a script on the dev branch | A package through the door: checked whole, kept by fingerprint, refused twice, "reported" until the reviewer confirms it with a passkey |
| Who has used production | Nobody | Two rehearsal firms, and the founder as one firm's reviewer, with their own account and real passkey |
| What a month showed | One test month on staging | Four rehearsal months. In the three that were counted, 3 of 3 planted problems caught; signed with 4, 2, 4 and 2 open items |
| What a signature says about what is left open | A count: "signed with N open items" | The count, and beside each item what the reviewer wrote will happen to it. Without that, nobody can sign |
| Between two firms | Tested on staging | 84 cross-tenant checks on production, 0 failures |
| Tests | 1328 Workers and 610 database | 1441 and 651, all passing on 20 December 2026 |
| What the home page shows a reviewer | Last month, whatever waits | The month that waits for them: 1 step to the signing page instead of 2 |

**Not changed yet:** no real firm, sponsor or signed contract; two of the three cycles were heard only from an AI; the upload uses 44 to 109 ms of CPU against the Free plan's 10 ms, and Cloudflare has cut off requests over it before.

**In one line (Claude):** the product is ready for a first firm to try and still has none, and the founder found in a minute, by sitting in the reviewer's chair, a fault the scripts had passed over: the page opened on the wrong month.

**In my words:**

Assumed by Claude: the "Before" column is the state at the step-25 tag (`ed19dac`).

## Step 27: The PMF verdict (20 December 2026)

Claude's view, from this step's files and messages. An interim verdict: no real firm has used Ledger Desk.

| | Before | After |
| --- | --- | --- |
| Whether we have fit | Not asked | Asked against the step 25 targets, unchanged: all five read 0 real firms; the four rehearsal months named and left out |
| The founder's verdict | None | First pick launch; after the case against, **adjust and run more cycles** |
| What would change it | Only metrics.md's "change course" lines | Two dated lines in the verdict that match metrics.md: launch on 2 signings in 14 days plus one more measure; back to step 26 or 15 on 0 signings, both by 31 January 2027 |
| The case against | Not written | Six points, each with a source in the repo; the founder accepts 2 and disputes 1 (marked unverified) |
| Second review | None this step | Codex, headless and without Claude's grades: 6 / 8 / 6; its two decision findings fixed |

**Not changed yet:** no real firm, survey answer, real autonomy rate or Defence 4 (linked on 25 December 2026).

**In one line (Claude):** the hardest moment was wanting to count AI-played firms to finish; the honest zero turned out to pass where the made-up number would have failed.

**In my words:**

Assumed by Claude: the "Before" column is the state at the step-26 tag (`d9f75d4`).

## Step 28: Pay down the debt (20 to 21 December 2026)

Claude's view, from this step's files and messages.

| | Before | After |
| --- | --- | --- |
| What we owe in the code | Not known | 12 findings with file, line and the risk at ten firms (`venture/product/docs/debt-audit.md`) |
| What we chose to fix | Nothing chosen | All 12 now (my pick, against Claude's five-now argument), each with a test that failed first |
| What checks a change | Whoever ran the tests, by hand, on my Mac | A CI workflow on every push: type check, boundary check, both test suites, the cross-tenant suite and the tool-choice eval with no key |
| The rules every session reads | Two Never lists that differed | One list, plus rules against in-place table changes and edits to applied SQL, enforced by the boundary check |
| Tests | 1441 Workers and 651 database | 1452 and 657, all passing on 20 December 2026 |

**Not changed yet:** no real firm.

**Update, 21 December 2026:** production now runs these fixes. Commit `88dacd2` went to staging (`89ba4244`) and then to production (`6493bb53`, before it `97239008`); the cross-tenant suite on production passed 84 of 84 ([outputs](../evidence/production/deploy-2026-12-21-step-28/), [cross-tenant run](../evidence/production/cross-tenant-2026-12-21.txt)).

**In one line (Claude):** my guess was that posting entries would break first. It was the best-guarded part; the risk was everything around it that nobody checked automatically.

**In my words:**

Assumed by Claude: the "Before" column is the state at the step-27 tag (`cd79884`); the test counts are those of 20 December 2026, before the Codex fixes.

## Step 29: The worker platform (21 December 2026)

Claude's view, from this step's files and messages. On staging and production, with made-up data.

| | Before | After |
| --- | --- | --- |
| What the worker may do alone | The same code decided tool by tool | One worker, one rulebook, fewer keys when alone (my pick, after Claude argued against one set of keys) |
| Which AI may see a client's data | Not written down | One page and a register: Anthropic, or an open model run by Cloudflare; a model gets a job only after passing its tests |
| When a model is down | The request failed | Handed to another allowed model, or the work stops and says so |
| How a firm's own software reaches its months | It could not | A key made by the owner, nine tools, and a signed message when a month is ready |
| Pausing the AI | One stop for everything | Month work and chats paused apart |

**Not changed yet:** no real firm. No cheaper model does any job yet.

**In one line (Claude):** the second review found the worst fault, a month that could go on unprepared after a failure, and an old test had been passing because of it.

**In my words:**

Assumed by Claude: the "Before" column is the state at the step-28 tag (`f3663e6`).

## Step 30: Tenant walls and deletion (21 to 22 December 2026)

Claude's view, from this step's files and messages. On staging and production, with made-up firms.

| | Before | After |
| --- | --- | --- |
| Where a firm's data lives | Known table by table, not written down | Every store listed with its firm key, its test and how it is deleted |
| Proof the walls hold | Database tables tested; files, logs, coordinator and connections not | A cross-firm suite over every store, and a trick document that can't reach another firm |
| A firm that leaves | No way to delete it | Two stages: content within 30 days after the export, the approval record 30 days later; each store recorded, a stopped run finishes next time |
| A person in two firms | Not considered | Keeps their account and other firm; the one that left says so |
| Our own backups | Kept with no end date | Deleted after 30 days (my pick 1a) |

**Not changed yet:** no real firm. Deleting one client on its own is not built.

**In one line (Claude):** the fault that mattered most was found on production with a made-up firm, not by the tests: a true deletion that showed a false message.

**In my words:** Step 30 made "we delete your data" something I can prove, store by store. (from Claude's options)

Assumed by Claude: the "Before" column is the state at the step-29 tag (`7d1f9df`).

## Step 31: Keep personal data in its place (22 December 2026)

Claude's view, from this step's files and messages. On the founder's Mac, with made-up data. Not on staging or production.

| | Before | After |
| --- | --- | --- |
| Where personal data goes | Stores listed, paths not | 19 paths, each with my choice: pass, mask or refuse |
| What Claude reads when a person types | Everything they wrote | Names stay; phones, emails, addresses, account numbers and passwords are looked for and hidden |
| If the check stops | There was no check | The words are refused and the person is told why |
| What we can say to a firm | "Personal data is filtered", which was not built | A measured layer, with its score: 15 of 19 on new texts, below my target of 90 in 100 |
| Our log | Could print an error's own words | Prints only the kind of error for a failed message or deletion |

**Not changed yet:** no real firm. It is not live, and it needs Cloudflare's paid plan first.

**In one line (Claude):** thirty new texts taught more than the first 135: the score fell, and they showed the filter hiding an account code and an amount the books need.

**In my words:** Step 31 made me question "is our data safe?", a question I can answer with a number, and helped me choose what each kind of text may carry, path by path. (partly from Claude's options; spelling fixed)

Assumed by Claude: the "Before" column is the state at `e984a15`.

## Step 32: Search by meaning (22 to 23 December 2026)

Claude's view, from this step's files and messages. On staging with made-up companies. Not on production.

| | Before | After |
| --- | --- | --- |
| A question about a client's own policy | Could not be answered from their documents | The line is quoted with its document, version and line number |
| When the documents are silent | Not decided | It says so and offers the firm's reviewer. My first pick was to show a "may not answer you" line |
| Our expert's approved rules | Not searchable | 143 approved rules, quoted with their version; drafts are never found |
| Two clients, the same question | Not tested for search | Each gets its own policy |
| The privacy filter | On the founder's Mac only | Runs beside the app on staging, about 2 seconds a message |

**Not changed yet:** no real firm. One wrong line was shown in 44 questions, there is no upload page, and the filter refuses messages for up to 45 seconds while it wakes.

**In one line (Claude):** closeness in meaning was not enough: the first real score was silent on only 3 of 7, and a second check that asks "does this line answer it?" fixed that.

**In my words:** Step 32 made "what does our policy say?" something I can answer with the line itself, or an honest "the documents don't say". (worked out together)

Assumed by Claude: the "Before" column is the state at `e4a8d51`.

## Step 33: Security and compliance as product (23 December 2026)

Claude's view, from this step's files and messages. On staging with made-up firms. Not on production.

| | Before | After |
| --- | --- | --- |
| Who did what in a firm | In separate records, no page for the owner | One page for the owner: sign-ins to the firm, role changes, approvals, documents opened, searches |
| Who can reach which client | Nobody was asked | A list each month for the owner to confirm |
| Expired codes, sessions and invitations | Kept | Deleted by a daily job. A test checks each limit |
| A buyer's security questions | No written answers | 24 answers, each with proof or marked as a gap; 10 are gaps |
| SOC 2 | Not looked at | 35 criteria mapped: 0 fully met, 27 in part, 8 gaps. My pick; Claude argued for the Safeguards Rule |

**Not changed yet:** no real firm, and no certification. A password alone still signs a person in, and there is no plan for a security incident.

**In one line (Claude):** every test passed, and the second review still found all three of the founder's fears in the code and the documents.

**In my words:** Step 33 showed me that trust comes from proof, not from a badge, and made "who touched our client's data?" a question a firm's owner can answer alone. (joined by me from Claude's options)

Assumed by Claude: the "Before" column is the state at `0e90566`.

## Step 34: Every client, every release (23 December 2026)

Claude's view, from this step's files and messages. On staging and production, with made-up firms.

| | Before | After |
| --- | --- | --- |
| Does Claude still pick our tools? | Checked by hand, now and then | 40 questions, asked as a busy person types, run by GitHub on every change |
| What stops a bad release | The tests | The tests, the rules build, the 40 questions, and the screens seen in all three apps |
| A tool broken on purpose | Nobody had tried | 33 of 40, blocked, and a production deploy refused |
| Our screens in Claude's dark mode | Titles almost white on white, and no test noticed | Readable in 16 light and dark looks |
| What production has | Step 30's version | Steps 31 to 34: hidden personal details, document search, the owner's log, readable screens |
| What ChatGPT does with the same words | Not written down | Seven lines compared with Claude's, with the differences noted |

**Not changed yet:** no real firm. GitHub's own weekly run on production is due on 28 December. The first document search after a quiet spell is refused while the filter wakes.

**In one line (Claude):** 2,519 passing tests had missed a title nobody could read, and typing seven lines into the real apps found it.

**In my words:** Step 34 showed me that passing tests aren't the same as a person looking: seven typed lines found what 2,500 tests missed. (picked by me from Claude's options)

Assumed by Claude: the "Before" column is the state at `fca9c06`.

## Step 35: Production ready (23 December 2026)

Claude's view, from this step's files and messages. On staging, with made-up firms.

| | Before | After |
| --- | --- | --- |
| Ten months started together | Never tried | All ten reached a person, the slowest in 61 seconds |
| Ten questions at the same moment | Never tried | First run 6 of 10 answered; after the fix 10 of 10 |
| A month goes wrong at night | The firm would tell us | An outside check every 15 minutes, a status page, and one query that names the month |
| Following one job | Reading logs by hand | One command shows every step of it, in order |
| Our backup | Taken, never compared table by table on Neon | Restored to a new branch: 67 tables and 2,474 rows match |
| What we promise a firm | Nothing written | Accurate, then the agreed price, then 4 hours |
| If I can't be reached | Only I know what to do | A runbook that an AI has followed; a person hasn't yet |

**Not changed yet:** no real firm, no second person with access, no practice with a real person, and production still runs step 34's version.

**In one line (Claude):** the first thing to break at ten times the load was the check that protects personal details, and it broke safely.

**In my words:** Step 35 showed me that "it works" and "it works for ten at once" are two different claims, and that a backup, a guide and a promise are only real after someone has used them. (joined by me from Claude's options)

Assumed by Claude: the "Before" column is the state at `eca96a9`.

## Step 36: Know your numbers (23 December 2026)

Claude's view, from this step's files and messages. On production's rehearsal firms and a made-up month.

| | Before | After |
| --- | --- | --- |
| What a client month costs us in AI | A guess, $4.26 | $0.033 to $0.046 on small made-up books, and production's total agrees with the bill |
| Where our AI money goes | Not looked at | $0.23 on production, almost all the rest on building and testing |
| Lowest margin I accept | Not set | 70 percent |
| Price of a client file | $25 for every file | $25 up to 200 transactions, $37 above |
| The firm's checking time | Mixed up with our costs | Its own line beside our margin, and the first cost to work on |
| A cost nobody measured | Easy to read as zero | Shown as "not measured", with no contribution |

**Not changed yet:** no real firm, so no contribution, CAC, LTV or payback. Nobody records our support time or the minutes a firm spends checking.

**In one line (Claude):** the cost we argued about most, AI, was the smallest one we could measure, and the two that may matter most are people's time, which nobody measures.

**In my words:** Step 36 showed me that the cost I feared most, AI, is cents, and the cost I ignored, people's time, is the one to measure. (picked by me from Claude's options)

## Step 37: Get paid (23 December 2026)

Claude's view, from this step's files and messages. On this branch only, with made-up firms. Billing is switched off on staging and production.

| | Before | After |
| --- | --- | --- |
| What a firm pays | A guess of $25 a file | $25 for a signed client month up to 200 transactions, $37 above, $0.25 for each above 400. The first is free |
| Who counts the work | Usage rows, never billed | One charge for each signed month, made from those rows |
| A firm that doesn't pay | Nothing happened | New months stop 14 days after the due date; it can still read, and finish what it started |
| A firm that says a month is wrong | No way to say so | It disputes on its page, I decide, and it reads my answer |
| Paperwork | None | Order form, terms, renewal and payments from abroad. No lawyer has read them |

**Not changed yet:** no real firm has paid or agreed to pay. The flow ran on Stripe's test mode with made-up firms and a test card, and Stripe doesn't list Pakistan.

**In one line (Claude):** every test passed on the first version, and an outside review still found seven ways to charge a firm wrongly or not at all.

**In my words:** Step 37 showed me that charging correctly is harder than charging, and a wrong bill costs more than a late one. (picked by me from Claude's options)

Assumed by Claude: the "Before" column is the state at `33e2a1a`.

## Step 38: Generative UI (24 December 2026)

Claude's view, from this step's files and messages; confirmed by me on 24 December 2026. On staging since 24 December, with made-up data.

| | Before | After |
| --- | --- | --- |
| "How are all my clients doing?" | One client at a time, or a list with no detail | One screen: every client's close, furthest behind first |
| Who decides what a screen shows | We do, one fixed screen each | The AI picks from six approved parts; our server fills in every figure |
| A client you aren't assigned to | Refused, one client at a time | One such client refuses the whole screen |
| A client whose books can't be read | An error | Stays on the screen with the reason, never as zero |
| Two currencies in one client's books | Could be added up under the wrong name | Refused |
| Opening a client from a list | The chat had to be asked | One press, checked again by the server |

**Not changed yet:** no real firm, nothing on production, a real model picks the right screen for 17 of the twenty dashboard questions, exactly the bar, and the board is slow with many clients.

**In one line (Claude):** the AI may choose the layout, and it never fills in a number on the screen.

**In my words:** Before this step, a bookkeeper had to write in chat. Now the AI picks from six approved parts, and our server fills in every figure.

Assumed by Claude: the "Before" column is the state at `1a876e1`.

## Step 39: Skills over MCP (24 December 2026)

Claude's view, from this step's files and messages; not confirmed by me yet. On staging since 24 December 2026, not on production.

| | Before | After |
| --- | --- | --- |
| How a firm's AI app knows our way of working | It guesses from the tools' names | It can load a one-page guide, once our expert approves it |
| A firm's own rules | Told to the AI again in every chat | Typed once on a page; the owner approves the exact words |
| One client's rules | Nowhere to keep them apart | Only staff who work on that client get them |
| Rules that turn out wrong | Nothing to take back | The owner takes them back, and no older version returns |
| Who in a firm may connect an AI app | Every member | Every member, until the owner chooses roles |

**Not changed yet:** Claude Code's normal window loads a firm's rules, but Codex and scripted Claude Code answer without them and don't say so, our expert has not approved the guide, so no firm gets it, and no real firm has typed a rule.

**In one line (Claude):** serving a skill was the small part; deciding who may approve it, get it and take it back was the work.

**In my words:** Before this step, a firm had to explain its rules to the AI in every chat. Now it types them once, and only the words its owner approves reach the AI.

*(Picked by me from two sentences worded by Claude, 24 December 2026.)*

Assumed by Claude: the "Before" column is the state at `67a2ea5`.

## Step 40: Plugins and the directories (24 December 2026)

Claude's view, from this step's files and messages; confirmed by me on 25 December 2026. On staging and production since 24 December 2026, and submitted to Claude's directory on 25 December.

| | Before | After |
| --- | --- | --- |
| How a new firm gets in | Only a firm we named, or an invitation | Anyone may open one firm and try the made-up client |
| Who may bring in real books | Any firm we let in | Only a firm we approved by its ID |
| How a person learns the product | We show them | A setup skill in Claude walks them through a made-up month |
| What an unpaid firm gets | No new month, but entries could still be drafted | Neither, once billing is on |
| Pages a stranger can read | The sign-in page | How it works, support, privacy and terms |
| How a stranger reaches us | No way | A form on the support page, with no account |

**Not changed yet:** Claude's directory hasn't approved us, ChatGPT doesn't have our submission, no real firm has tried it, and billing is off on production.

**In one line (Claude):** packaging was the small part; letting strangers in safely was the work.

**In my words:** Before this step, only firms we invited could get in. Now a stranger can try a made-up month, and real books wait for my approval.

*(Picked by me from Claude's options, 24 December 2026.)*

Assumed by Claude: the "Before" column is the state at `d9485d3`.

## Step 41: A Repeatable Channel (24 December 2026)

Claude's view, from this step's files and messages.

| | Before | After |
| --- | --- | --- |
| What cold email gave us | A sent count and "0 replies" spread over several files | One funnel: 117 owners reached, 0 replies, 0 customers |
| Whether it is a channel | Not decided | Not repeatable so far |
| What it cost | Not recorded | About $25 of the founder's time, by their estimate. No cost per customer, because there is no customer |
| Whether our emails reach an inbox | Never checked | 3 of 3 did, in a mailbox that already knew the sender |

**Not changed yet:** no reply, call or customer from cold email. Every real talk still came from people the founder knows.

**In one line (Claude):** sending can be repeated, and that is not the same as a channel that works.

**In my words:** Before this step, I thought sending a lot of emails was outreach. Now I know that 117 owners and 0 replies is not a channel, and that my real conversations came from people I know.

*(Picked by me from two options worded by Claude, 24 December 2026.)*

Assumed by Claude: the "Before" column is the state at `67a2ea5`.

## Step 42: The Founder Operating System (24 December 2026)

Claude's view, from this step's files and messages.

| | Before | After |
| --- | --- | --- |
| How the founder learns how the company is doing | By asking, or by reading files | A brief of the week's numbers, counted by code, sent to their phone |
| Who decides what | 291 decisions logged in two weeks, small and large in the same way | Small choices that can be undone in a day go to Claude, with a list every Friday |
| What happens when someone reports a wrong figure | Judged each time | Severity 1, by a written rule |
| Whether to go on to Scale | Not asked | Yes, with growth recorded as not met, and back to Launch if nothing works by 30 January 2027 |

**Not changed yet:** no customer, no reply from a stranger, no live time log, and no brief on production.

**In one line (Claude):** the rules are written down now; whether they hold without the founder is not shown yet.

**In my words:** Before this step, I measured progress by steps finished. Now I have a date when I must go back if no real firm starts a month.

*(Picked by me from three options worded by Claude, 25 December 2026.)*

Assumed by Claude: the "Before" column is the state at `6ecc486`.

## Step 43: The Worker That Learns (24 December 2026)

Claude's view, from this step's files and messages. Not closed yet.

| | Before | After |
| --- | --- | --- |
| What a reviewer's correction is worth | It fixes one line, once | It is kept, masked, and three months of the same answer can become a suggestion |
| Who writes the worker's memory | There was no memory | Only a reviewer's approval, after a gate. The dream can't |
| What may teach the worker | Not decided | Only a reviewer's own answers. A document, a supplier or a chat counts for nothing |
| Where a lesson may go | Not decided | The client it came from, and nowhere else |

**Not changed yet:** the code is on production since 25 December 2026, but no lesson is in use: there is no page to approve one, and no real client has a month to learn from. In a simulation, plain counting found the patterns as well as the lessons did.

**In one line (Claude):** the worker can now learn, and the work was in deciding what it must not learn from.

**In my words:** The worker can learn now, but I haven't proved anyone needs it. I built the safe way to learn first. Now I have to earn the reason for it. *(Picked by me from Claude's options, 25 December 2026.)*

Assumed by Claude: the "Before" column is the state at `d645ba7`.

## Step 44: Releases and Typed Tools (24 December 2026)

Claude's view, from this step's files, last changed on 26 December 2026.

| | Before | After |
| --- | --- | --- |
| How an approved lesson reaches a client's month | At once, for every month | Only inside a numbered release that can't be changed |
| How a bad lesson is noticed | A finished month shows a different answer | Also by comparing a share of jobs with the rest |
| Going back | Take lessons back one by one | One command, or by itself when a stop rule holds |
| What learning may cost | No limit of its own | A monthly budget, and nothing is spent until the founder sets it |
| Who does the counting | Only the AI | Plain code can too. It is built and switched off, by the founder's choice |
| What our tests were like | Suppliers with invented names, which one word can name, and a filter that knows only planted details | Ordinary names too, and a filter that errs as the real one does, after staging showed what the tests had hidden |

**Not changed yet:** the counting tool is not in use, no real firm has a learning budget set, no real client has a month to learn from or has seen a suggestion. The code is on production since 25 December 2026, with the repairs after Codex's last reviews since 26 December. Learning is off there. On staging the founder approved one made-up lesson with their own passkey and saw it come back.

**In one line (Claude):** the worker can now be wrong in a small place first, and most of what would prove it helps is not measured yet.

**In my words:** I learned more from the showing that failed than from all the tests that passed. *(Picked by me from Claude's options, 25 December 2026.)*

Assumed by Claude: the "Before" column is the state at `e19e6c1`, step 43's last commit.

## Step 45: Your Moat (24 to 26 December 2026)

Claude's view, from this step's files and messages; confirmed by me on 26 December 2026. Released on 26 December 2026, with QuickBooks, webhooks and corrections by chat switched off.

| | Before | After |
| --- | --- | --- |
| Where a client's QuickBooks books could be read | Only through Intuit's own tool or an export file | An adapter of our own, tested on our own fake, and by all 17 of the same checks in Intuit's sandbox, before one later change |
| Who hears that a month is ready to sign | People at the firm, in an AI app | One client's outside accountant too, by a signed message. Built and tested, and switched off |
| How we know we beat a general assistant | We believed it | Measured on AI-written cases, and we didn't win. 56 hard cases written by an AI playing a CA, checked by a separate AI, and run against plain Claude. Real cases from a working accountant: 0 of 20. |
| What our moat is | An open question since step 4 | The evidence is laid out for and against. We scored it 3 of 15 and say plainly that we have no moat today |

**Not changed yet:** 0 customers, no page to connect a QuickBooks company, and no real case.

**In one line (Claude):** what a rival can't copy is not in the code yet; it is in cases and customers we don't have.

**In my words** (chosen from options Claude offered)**:** Before this step I believed what we built was special. Now I ask what a rival couldn't copy, and today the answer is nothing yet.

Assumed by Claude: the "Before" column is the state at `d645ba7`.

## Step 46: The Company Runs on Workers (24 December 2026, still open)

Claude's view, from this step's files and messages.

| | Before | After |
| --- | --- | --- |
| What stalls if the founder is gone for a week | Known in pieces, from the audit and the runbook | One ranked map, with the cost today and with one firm |
| Who the workers work for | Customers' firms only | Two also work for our own company: one sorts support messages, one watches for late months |
| How a message on the support form is noticed | Someone runs a script to look | Once released: within half an hour, and a serious one goes to the founder's phone |
| What happens when nobody answers | Nothing | An AI reminds, and pauses a worker that went wrong. It can't approve |
| How we know that a quiet week is really quiet | We don't | One line every day, also when nothing happened |

**Not changed yet:** the workers are on in production only since 26 December 2026, and Claude, not the founder, closed the first made-up case there; every hard case still waits for one person, and the week away (11 to 15 January 2027) has not happened.

**In one line (Claude):** the company can now notice without the founder, but it can't yet decide without them.

**In my words:** My company can notice without me, but can't decide without me. *(Picked by the founder from options worded by Claude.)*

Assumed by Claude: the "Before" column is the state after step 43.

## Step 47: Enterprise ready (24 December 2026)

Claude's view, from this step's files. Built and tested on Claude's cloud machine; on staging and production since 26 December, with the sandbox switched off on production.

| | Before | After |
| --- | --- | --- |
| How a larger firm's people sign in | Our passwords and passkeys only | Also their firm's own sign-in, for people the owner invited; the owner may then switch passwords off |
| How a prospect tries it | A call, or an account of their own | Also a shared sandbox with made-up books and no account, off until I turn it on |
| What we may promise | Service levels in an internal file | A page saying what we can offer, and what we must refuse |
| What a customer's team can read | Notes written for me | Eight pages for them |
| What stops a larger sale | A list of security gaps | The same gaps by kind of buyer, in order |

**Not changed yet:** no larger firm has been talked to, no real identity provider has been tried, there is no second person for support, and no lawyer has read a contract.

**In one line (Claude):** the code was the smaller half; most of what a larger buyer asks for is a person, a lawyer or a measurement.

## Step 48: Build Go-To-Market (24 December 2026)

Claude's view, from this step's files and messages.

| | Before | After |
| --- | --- | --- |
| Who we sell to | Written in several files, with trades owners and firms mixed | Three segments compared, and an order: firms near the founder first |
| What we may claim | Decided message by message | One list: what we can say, what we can say only about made-up books, and what we can't |
| How we sound | Corrections spread over December's experiments | Eleven rules with right and wrong lines, and a skill Claude can follow |
| How a stranger would sell it | Only the founder could | A playbook with stages, questions and objections |
| Where every firm stands | A tracker that stops at the first talk | A report by segment and stage, up to the first payment |

**Not changed yet:** no message is approved or sent, the first segment hasn't been contacted, and there is still no customer.

**In one line (Claude):** the machine for selling is drafted; whether anybody wants to buy is still the open question.

**In my words:**

Assumed by Claude: the "Before" column is the state at `d645ba7`.

## Step 49: The Financial Model (24 December 2026)

Claude's view, from this step's files and messages.

| | Before | After |
| --- | --- | --- |
| How many client files pay for everyone | Not known | 103, on labelled assumptions. We have 0 |
| What a year with no customer costs | Not worked out | $280.56 beyond the Claude plan, and $2,920.56 with it |
| What is left of $37 | $25.99 | $25.84, with an invoicing fee we had missed |
| What an investor's money costs us | Not worked out | On round numbers, the founder goes from 100 to 70 percent in one round, and to 42.3 after three |
| What the worker can't do | Spread over many files | One page |

**Not changed yet:** no customer, no way yet to pay for the month a first firm starts (about $1,150) out of the $500 I can commit for the year, and both main decisions are Claude's suggestions the founder accepted, with reasons picked from options.

**In one line (Claude):** the plan rests on firms coming, bringing several files and staying, and none of the three is known.

**In my words:**

Assumed by Claude: the "Before" column is the state at `d645ba7`.

## Step 50: The Company Story (24 December 2026)

Claude's view, from this step's files and messages.

| | Before | After |
| --- | --- | --- |
| Our story | Spread over many files, written for ourselves | Two pages a partner firm can read, with a link behind each claim |
| Case study | Not mentioned | Marked "not done yet", with what one real firm would have to do |
| What a buyer or investor could ask for | Never listed | An index of what exists, who may see it, and what is missing |
| What a stranger can check about the founder | A bio written for US shops | A list of links opened that day, and the ones that need a look |
| Where to go next | No list | Programmes, partners and paths from their own pages, and the pick: Part II first |

**Not changed yet:** there is still no customer and nothing has been sent. On 26 December 2026 the founder made the step's decisions and confirmed its lines: the founder defends claims 1 and 2 and "we have 0 customers", and goes to Part II full time before finding customers.

**In one line (Claude):** the story is honest and ready to read, and its weakest page is the empty case study.

**In my words:**

Assumed by Claude: the "Before" column is the state at `d645ba7`.

## Step 51: Capstone Demo Day (24 December 2026)

Claude's view, from this step's files and messages.

| | Before | After |
| --- | --- | --- |
| The three parts of the Scale gate | Spread over ten steps | On one page, with evidence for and against each |
| How we got here | Four gates in four files | One page: believed, evidence, changed |
| Traction | Zeros in several files | One table that says zero plainly |
| The slow status board | "About 6 seconds for 3 clients", cause unknown | 43 database transactions for each client, one after another, and a month read three times. Not fixed |
| Demo Day | No plan | Ten minutes planned, with made-up firms only |
| The Scale gate | Not asked | Parked until Part II is done, chosen on 26 December after Claude argued against it |

**Not changed yet:** no customer, no revenue, no week away and no recording.

**In one line (Claude):** the page that decides is ready, and it shows a working product that no firm has used.

**In my words:**

Assumed by Claude: the "Before" column is main at `e982f06` plus the drafts in the project folder.
