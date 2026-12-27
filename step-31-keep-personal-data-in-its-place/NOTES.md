# Step 31 notes

**Production:** https://ledger-desk-prod.mr-junaid-ca.workers.dev · **Staging:** https://ledger-desk-staging.mr-junaid-ca.workers.dev

**Done when** (22 December 2026, before any score was looked at; picked by me from the opening words are mine):

> We add the privacy filter and it works: a planted made-up name or number never shows up in our logs and the gateway's log, those logs, and any test file we commit, and any message sent to an AI model where I chose to hide it. On our made-up bookkeeping texts, the filter finds at least 90 of every 100 names and numbers. When the filter is down it depends on the path, but the text never goes out unfiltered. It is shown by tests on this Mac and on GitHub.

My first draft, the same day, was the README's own description of the flows list and the filter service.

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## My guess: what Claude needs

To book "Paid Ayesha Khan 45,000 for October, her account 0123-4567-8901, call her on 555 0142", I said Claude needs the amount, the month and the account number, and we can hide the name and the phone number.

## Free plan

The filter runs on my Mac for this step's tests and measurements. Production needs Cloudflare's Workers Paid plan, because the filter runs in a Cloudflare Container. It is needed before the first real firm's text goes through a path where I chose to hide names.

*25 December 2026:* the paid plan is on, and the filter's container has been on production since 23 December 2026. See [Since this step closed](#since-this-step-closed).

## Three things that could go wrong

*(My picks A, B and D, 22 December 2026, before the build.)*

| My fear | What the review and the tests say |
| --- | --- |
| A. The filter misses a name, and we believe it was hidden | It does miss: 11 of 74 names on the first texts and 1 of 9 on new ones, where names are hidden. Typed messages keep names on purpose. No page of ours says "anonymous" or "guaranteed" |
| B. It hides a business name, such as "Garcia Plumbing", and the books get worse | It happened in the tests, in a form I had not named: an account code ("account 6100") and an amount were hidden. Both fixed. In typed messages no business name was hidden in 39 tries; in feedback and the search index about a third were |
| D. The real name is put back wrongly, so the wrong person is on an entry | Can't happen here: nothing is put back, because names stay and the rest is hidden for good |

## Where I expect the filter to fail

*(My picks, 22 December 2026, before any score was looked at. Options worded by Claude, partly from OpenAI's report on the filter.)*

1. Uncommon names, such as "Xochitl Tlapa"
2. Addresses and phone numbers with no clue beside them
3. Initials, such as "J.R."

## My first choices, before Claude argued

*(22 December 2026. These are my first picks, not the final ones.)*

| Group | My first pick |
| --- | --- |
| 1. What people type or say, and text receipts, to Claude | pass |
| 2. What Claude reads from the books | pass |
| 3. Photos, PDFs and voice recordings | pass |
| 4. Answers to the firm's own people and apps | pass |
| 5. Our logs, feedback and test files | mask |
| 6. Live customer data my coding agent sees | pass |
| 7. The search index (step 32) | mask |

## My final choices

Worked out together; the reasons are in `venture/docs/decision-log.md`. They differ from my first picks in groups 1 and 6.

| Group | Final |
| --- | --- |
| 1. What people type or say, and text receipts, to Claude | names stay; phones, emails, addresses, account numbers and passwords are hidden |
| 2 to 4. The books; photos, PDFs and voice; our people and their apps | pass |
| 5. Our logs, feedback and test files | mask |
| 6. Live customer data my coding agent sees | refuse |
| 7. The search index (step 32) | mask, names too |

If the filter is down, the text is refused and the person is told why.

## What was built and what it showed

| Question | Answer | Where |
| --- | --- | --- |
| Do planted details get through? | No, in each path marked mask: what the AI is sent, what is kept for it, feedback and our log | `venture/product/test/privacy/planted.test.ts` |
| What happens when the filter stops? | Every path refuses and says why, also with the real filter switched off | the same file; `evidence/real-filter.txt` |
| Would the tests notice a broken guard? | Yes, 22 of 22. The first run caught 15 of 16, so one test was made stricter; six more were added after the review | `evidence/guards-broken.txt` |
| Does it find 90 in 100? | **No.** On new texts 15 of 19 in typed messages and 23 of 28 with names | `venture/product/docs/privacy-filter-eval.md` |
| Does it change ordinary questions? | No, 30 of 30 of the worker's test questions came out the same | the same report |

**It is not live.** The live product has not changed. If this were deployed today without the filter's container, the product would refuse every typed message, so it goes live only with Workers Paid.

*25 December 2026:* that paragraph was true on 22 December 2026. It went live with its container on 23 December 2026. See [Since this step closed](#since-this-step-closed).

## Where this differs from the step

- **No table of real names.** The step asks for one, kept in the database, to put masked names back. I chose to keep names in typed text and hide the rest for good, so nothing is ever put back. A table of real values would be one more place to protect and delete, holding exactly what we try to hide. So the checklist's tenant-isolation item has nothing to test here, and the payee's name comes from the document and the books as before. If I later hide names from Claude, that table is needed first, with the firm on every row, a test in the cross-firm suite and its own deletion.
- **The golden set was not run again with a live AI.** The code that ran it was removed on 15 December 2026, and its questions come out of the filter unchanged, so the AI would get the same input. What a masked message does to an answer is not measured. *(27 December 2026: measured now, see [the masking test](#the-masking-test-27-december-2026).)*

## Second review (Codex)

13 findings: nine fixed in code, one in the report, one written down as a rule and not a lock, two left with a reason (`evidence/codex-review/what-we-did.md`). It found a hole both of us had missed: a question the worker keeps could quote a phone number from a photo.

## What the check before the commit found

`venture/toolkit/privacy-check` looked at this step's staged files and listed about 260 places in 14 files. Claude went through them: every one is a made-up number in a test text, a test, a score file, or my own example in these notes. Nothing had to be removed. It does not look for names, so the names in the test texts were not checked by it; they were invented for this step.

## Talked through: the privacy reviewer

My own first answer to "is our data anonymized?" was "yes the identifiable info and we present them with facts". Claude disagreed, because we keep names, don't change photos or the books, and miss some details. The answers after that:

1. **Why send names?** The books need to know who was paid. We hide the phone, address and account number beside the name. Claude does read the name, so we tell the firm that and get its permission first.
2. **Why hide names in search?** The index is one more lasting copy, so it should hold less. It costs us something: a search by a person's name finds nothing, and 11 of 35 business names were hidden in our test.
3. **Is it anonymized?** No. We hide phones, emails, addresses, account numbers and passwords in typed messages. We don't hide names, and we don't change photos or the books. On 30 new made-up texts it found 15 of 19 details.

## Close interview

1. **The problem:** clients send private details the bookkeeping doesn't need, and they spread into AI requests, logs and search.
2. **Who has it:** accounting firms that must answer for their clients' data. No real firm has told us this yet.
3. **Why me:** I can show a measured score and a test for each path, including the misses.
4. **What I don't know:** how it does on real messages, how fast it runs on Cloudflare, and whether a firm accepts names going to Claude.
5. **What scares me:** a home address slips through while a firm believes it was hidden.

**What we agree on** (from the answers):

- We say what is hidden, what is not, and how often it misses; never "anonymized".
- Names stay in typed messages because the books need them; the firm gives permission first.
- When the check can't run, the words are refused.
- The filter goes live only with its container on the paid plan.
- Nobody outside has asked for this yet.

**The three biggest unknowns:** the score on real messages; its speed on Cloudflare; whether a firm accepts names going to Claude.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| Everything, at the close | Nothing deployed and nothing spent | this step's `NOTES.md`, grade table |
| Added 27 December 2026: the masking test, 80 conversations, with my yes and a cap of $5 | $1.61 | [report](evidence/masking/run-1.md) |
| Other calls to AI models and paid services | Not recorded | Nothing in this step's files gives a figure |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Gilsdorf grades (self-grade by Claude against the rubric, 22 December 2026, at the close)

| Rubric line | Points | Evidence, and what is missing |
| --- | --- | --- |
| Real evidence, 2 | 1.5 | Every score comes from a file a script wrote; the filter ran for real. All of it is made-up data |
| Builds what the step asks, 2 | 1.5 | Service, module, tests, pre-commit check. The Container is written, not built (free plan), and there is no mapping table, by choice |
| Tested and measured, 2 | 1.5 | 1,673 tests and 22 broken guards noticed. A masked message's effect on an answer is not measured *(27 December 2026: it is now; the points are unchanged)* |
| Honest reasoning, 1 | 1 | The missed target is reported, with the lower scores first |
| Safety, isolation, privacy, spend, 2 | 2 | Nothing deployed, nothing spent, no real person's details |
| NOTES in my own words, 1 | 0.5 | The reflection was picked by me from options worded by Claude; the reviewer and interview answers are drafts I confirmed |
| **Total** | **8** | 8/10, a pass |

## Practice questions

Answered by me on 22 December 2026; marked by Claude from the step's key.

Practice: 8 of 10
Missed: Domain 5 (5.3, question 2), Domain 4 (4.14, question 8)

- 2: I chose A and B; the answer is A and D (say what we detect and what we measured; "removed" promises more than a filter can do).
- 8: I chose B; the answer is D (a canary is a made-up personal value planted in the input, then searched for in logs and outputs).

## Since this step closed

*(25 December 2026 from files in this repository. Nothing above was changed except two dated pointers, the grade heading and "8/10, a pass" in its total row.)*

| What the notes said on 22 December 2026 | What is true now | Shown by |
| --- | --- | --- |
| "It is not live", and the Container is "written, not built" | The filter's container was built and has run on staging since 22 December 2026 and on production since 23 December 2026 at 14:54 UTC, as version 93d8249d. The production Worker lists `PRIVACY_FILTER_CONTAINER` and the container `PrivacyFilter` | [production deploy output](../step-34-every-client-every-release/evidence/production/deploy-2026-12-23.txt) |
| Production needs the Workers Paid plan | It is on: a container can't be deployed without it, and this one was | the same file |
| Does the filter answer on production? | Yes. On 23 December 2026 it was asleep on the first try (refused, as designed), awake on the second, and four made-up documents then went through it into search | [production document run](../step-34-every-client-every-release/evidence/production/documents-2026-12-23.txt) |
| Is it still there after later releases? | Yes, in the release of 25 December 2026, 02:21 UTC, version a7ba3d74 | [second production deploy](../step-40-plugins-and-the-directories/evidence/production-deploy-2026-12-25.txt) |
| "What I will learn next": 20 timed messages by 30 December 2026 | Measured on staging on 22 December 2026: middle 2.1 seconds, slowest 3.1, the planted detail caught 20 of 20. The cost is worked out from Cloudflare's price page, not from a bill | [raw times](../step-32-search-by-meaning/evidence/staging/filter-times-2026-12-22.txt), `venture/product/docs/privacy-filter-eval.md` |
| Many messages at once | Nine at once was too many on 23 December 2026 (four refused). Since step 35's longer wait, ten at once all answered | `venture/product/docs/load-report.md` |

**Still not done:**

- The 90 in 100 target is still missed on the live version: 15 of 19 and 23 of 28 on new texts.
- 25 December 2026: with the stronger rules, typed text scores 103 of 109 on 295 new made-up texts, and with names 220 of 229 ([report](../venture/product/docs/privacy-filter-eval.md)). Claude wrote those texts, so a stranger's would score lower. On staging and production since 26 December 2026 ([record](../step-46-the-company-runs-on-workers/evidence/release/README.md)).
- The score and the speed were not measured on production, only on this Mac and on staging.
- The filter has only seen made-up texts. No real firm's message has gone through it.
- 27 December 2026: a gate code (4471) and a lockbox code (8820) in typed messages were **not** hidden. Not repaired.

## The masking test, 27 December 2026

**Hiding a detail did no harm when the answer didn't need it. When the question was about the detail, the worker mostly couldn't answer, and it said so.** The marks were set before the run ([plan](evidence/masking/PLAN.md), [report](evidence/masking/run-1.md)).

The older test questions can't show this: all 90 from steps 16, 21, 34 and 38 come out of the filter unchanged. So 20 made-up messages with such details went to the real chat worker, as typed and as the real filter leaves them, twice each.

| The detail | Right as typed | Right with it hidden | Mark |
| --- | --- | --- | --- |
| stands beside the question (13 messages) | 26 of 26 | 26 of 26 | at most 2 fewer: met |
| is what the question is about (5 messages) | 10 of 10 | **2 of 10**; in the other 8 the worker said it was hidden | no wrong answer given as fact: met |

- **What it means for a customer:** "what did we spend on the job at 118 Cedar Lane?" is answered when the address gets through. In our own chat the address is hidden, so the worker can't tell which job is meant. Three times it listed the figures of every job instead. The safe choice has this price, and contractors name jobs by address.
- **One thing it said is misleading:** in three of the eight (m16 once, m17 twice) it also said it can't total the costs of one job. With the address as typed, it did.
- The other two messages held the gate code and the lockbox code. Nothing in them was hidden, so they don't count in the marks.
- Claude, an AI, made up the messages, the books and the right answers. No accountant checked them, and a small effect could be missed.
- Breaking the test on purpose was noticed 5 of 5 times ([list](evidence/masking/guards-broken.txt)).

## Assumed by Claude

- The line "1c 2a b 3b 4d 5a 6 c 7 b 8b 9a d 10b" was read as answers to this step's ten practice questions: it has ten numbers, with two letters at 2 and 9, the two "choose two" questions.
- "All excluding phone number and name" was read as: Claude needs the amount, the month and the account number.
- "a and b" and "b" in my last message were read as answers to "What I learned" and "What was hard".
- The date "30 Dec" is 30 December 2026.
- The grade table is this step's Gilsdorf round: step 32's notes use that heading for the same table, and no other round is recorded for this step.
- The Workers Paid plan is taken as on because the container deployed; no billing page was opened.
- The staging timing of 22 December 2026 is taken as the measurement the third reflection line planned; whether it counts is the founder's call.
- 27 December 2026: the masking test's marks were Claude's pick, fixed before the run. Two runs of each message are taken as enough to see a large effect.

## What we would do differently

*Drafted by Claude, confirmed by Muhammad on 27 December 2026.*

We would write the test texts before the filter, in wording it had never seen. It found 40 of 43 details in the first texts but only 15 of 19 in new ones. We would also check from the start that it leaves amounts and account codes alone.

## Reflection

*(22 December 2026. Lines 1 and 2 picked by me. The number and date in line 3 are mine.)*

1. **What I learned:** Test on new examples: my score fell from 40 of 43 to 15 of 19 on texts it had never seen. Hiding too much is also a fault: it hid an account code and an amount the books need.
2. **What was hard and how I got past it:** Accepting that the 90 in 100 target was missed. I kept the target and reported the miss.
3. **What I will learn next:** How fast and costly the filter is on Cloudflare: 20 timed messages by 30 December 2026.
