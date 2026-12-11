# Lead finder: plan and first hand test

Drafted by Claude on 7 December 2026 (18:10 UTC), updated at 18:50, 19:05, 19:20 and 22:40 UTC. This file records the plan, one hand test of 5 candidates, what the test changed, the task as it was created, the task's first test run and its first scheduled run.

## The task as created (7 December 2026, 18:49 UTC)

The founder asked in the step 12 thread at 18:45 UTC why no task was finding more heating and air firms and enriching the leads in the sheet. Claude read that as his word to create it, for heating and air in Florida and Arizona only, and created the scheduled task "Lead finder". Its full prompt is in `tasks/lead-finder.prompt.md`.

- **When:** every day at 3:17 pm Karachi time, until 19 December 2026. The older plan below said twice a week; daily is Claude's choice, because the list cannot reach 200 first messages by 19 December without about 120 more firms that publish an email.
- **Part A, find:** three new towns a day, up to 20 candidates that publish an email (at most 70 site reads), added as `C-` rows with status `candidate`.
- **Part B, enrich:** up to 12 listed heating and air rows with a website and no email are re-read, one page each; column AI records what was found and when, with the address if there is one. Column O is not changed by the task (changed at 19:05 UTC, see the test run below).
- **Never:** sends, drafts, fills a form, spends credits, writes the tracker or the repo, or writes a person's name.
- **Screening:** a candidate is not contacted until the founder approves a drafted message for that row, so his screen and his approval are one step.
- **Log:** the sheet tab "Lead finder log" has one row per town searched.
- **Claude's choices he can change:** daily instead of twice a week, the caps, the town lists, and re-checking existing rows for an email.

## The task since 19:12 UTC on 7 December 2026

The founder wrote "move to 8 towns a day" (19:08 UTC) and "you can send to hvacs plumbers, electricians" (19:07 UTC). Claude changed the task at 19:12 UTC:

- **When:** twice a day, 3:17 am and 3:17 pm Karachi time, four towns a run. Two runs of four instead of one run of eight is Claude's choice, to keep one run small enough to finish.
- **Trades:** each town is searched three times, once for heating and air, once for plumbing, once for electrical. Column B of a candidate row says which.
- **Caps for one run:** 40 candidates, 190 page reads, 12 re-checks of old rows.
- **When the 42 towns left on the lists are used up** (about 13 December at this pace), it goes back over the towns that were searched for heating and air only, for the other two trades.
- **Not tested:** the plumbing and electrical search phrases. The 3:17 am run on 8 December 2026 is their first use.
- **How the trades are counted:** `venture/docs/discovery/target-profile.md` already says plumbing and electrical owners are reported beside the kill rule, not inside it. The 200 in the kill rule stays heating and air only. Electrical firms are outside the market counted in `venture/docs/market.md`.

## First test run of the task (7 December 2026, 18:52 to 19:05 UTC)

Claude fired the task once by hand after creating it. Counts and IDs only; the firms are in the private sheet.

| Part | What happened |
| --- | --- |
| Towns | Lakeland and Fort Myers in Florida, Chandler in Arizona; 1 search each, directory sites blocked |
| Already listed | 4 results were firms already in the sheet and were skipped |
| Firm sites read | 23 firms, 39 page reads |
| Publish an email | **7 of 23**, added as `C-006` to `C-012` (3 from the Lakeland search, 2 from Fort Myers, 2 from Chandler) |
| No readable email | 13 of 23; 2 of those hide the address from automated readers, so a person opening the page may see one |
| Skipped as too large | 3 (one states over sixty employees, one works in about ten states, one shows three offices and calls itself one of the state's largest) |
| Odd things noted in the rows | 2 emails are on a different domain from the firm's website; 1 email looks like one person's mailbox; 2 offices are in a neighbouring town to the one searched; 1 firm lists 23 cities and may be over 20 staff |
| Part B as first written | Matched **0 rows**: it looked for an empty email cell, and the sheet writes "not shown" there |
| Part B with the fixed rule | 12 rows read, one page each (`H-005`, `H-007`, `H-009`, `H-013`, `H-014`, `H-017`, `H-019`, `H-021`, `H-022`, `H-024`, `H-025`, `H-027`): 1 shows an email (`H-009`), 1 hides one from automated readers (`H-014`), 10 show none. Results are in column AI; column O was not changed |
| Sent, drafted, tracker, credits | Nothing |

What it shows (Claude's view):

1. **About 3 in 10 again.** 7 of 23 here, 5 of 17 in the hand test. One search per town gives 2 or 3 candidates, so the 42 towns left on the lists give roughly 100 firms, not several hundred.
2. **Re-checking old rows is thin.** 1 readable email in 12. Those sites were already read by hand when the list was built. It is kept because it costs 12 page reads a day.
3. **Hidden addresses need a browser.** 3 of the 24 firms without a readable email hide it from automated readers. Opening those pages in Chrome in the live chat would show them; the scheduled run cannot.
4. **A long run can lose what it read.** In this test the firm names from the first reads had to be read again before the rows were written. The task now writes each town's rows before it starts the next town.
5. **The search town is not the office town.** Two candidates have their office in the next town over. Column D holds the office town; column M holds the search town.

The task's prompt was changed at 19:05 UTC for points 2 and 4 and for the Part B rule; the change is described at the top of `tasks/lead-finder.prompt.md`.

## First scheduled run (7 December 2026, 22:17 to 22:37 UTC)

The first run on the twice-a-day schedule, with four towns and three trades. Written by Claude at 22:40 UTC, after the run's report was posted. Counts and IDs only; the firms are in the private sheet, and each town has a row in the sheet's "Lead finder log" tab.

| Part | What happened |
| --- | --- |
| Towns | Cape Coral and Port St. Lucie in Florida, Glendale and Peoria in Arizona; 3 searches each, one per trade, directory sites blocked |
| Firm sites read | About 85 firms, 126 page reads (one town's count may leave out 2 sites that did not load) |
| Publish an email | **38**, added as `C-013` to `C-050`: 8 heating and air, 11 plumbing, 19 electrical. By town: 13, 7, 9, 9 |
| No readable email | 41; 6 of those hide the address from automated readers; 1 page looked like a lead-collection page under another name |
| Did not load | 5 sites. They were counted, not worked around |
| Skipped | 1 already listed; 2 a franchise or too large; 3 search results were directories the block list missed; 3 results in the fourth town were firms already read under the third |
| Odd things noted in the rows | At least 19 firms have their office in another town than the one searched. 13 of the 25 candidates from the last three towns use a free mailbox, not an address on the firm's own domain. At least 5 addresses look like one person's own mailbox. 1 phone number came back garbled from the reader |
| Part B | 12 rows, 13 page reads (`H-028`, `H-029`, `H-030`, `H-032`, `H-034`, `H-036`, `H-040`, `H-041`, `H-043`, `H-044`, `H-046`, `H-048`): 2 show an email (`H-041`, `H-046`), 10 show none; 3 pages came from the reader's stored copies. Results are in column AI; column O was not changed |
| Caps | 38 of 40 candidates, 139 of 190 page reads |
| Sent, drafted, tracker, credits | Nothing |

What it shows (Claude's view):

1. **More firms publish an email than the test said, and it differs by trade.** 38 of about 85 here against 3 in 10 before. Electrical firms gave half the candidates (19). Heating and air gave 8, and in Peoria none of the 7 heating and air firms read shows an email. Plumbing and electrical search phrases had not been tried before this run.
2. **Four towns is the right size.** The run stopped 2 candidates short of its cap of 40. A fifth town would not have fitted. The candidate cap is the limit, not the page reads.
3. **Writing each town before the next one held.** The run's working memory was cut down once, with the fourth town read and not yet written. Its rows survived because they had been carried over in full; the three towns before it were already in the sheet.
4. **The reader leaves out some addresses.** Twice it dropped an address that contains what looks like a first name, until the question asked for "the business contact email address, written out exactly in full". The run's questions now use that wording. The task's prompt has not been changed (changing it needs the founder's yes).
5. **The list is turning into plumbers and electricians.** 30 of the 38 are not heating and air. The kill rule counts heating and air only, templates A and B carry a guide page made for heating and air, and the tracker has held only heating and air rows so far. Before the first plumbing or electrical send: the founder's numbers for those trades, a guide page for each or template C, and a check that the tracker accepts the profile.
6. **None of these addresses was read in a browser.** Every row's note says to read the detail again before use. 5 of the 83 addresses used on 7 December bounced, all read the same way.

## Second scheduled run (8 December 2026, 10:17 to 10:30 UTC)

The 3:17 pm run, Karachi time, on 8 December. Written by Claude at 10:31 UTC, after the run's report was posted. Counts and IDs only; the firms are in the private sheet, and the run's rows in the "Lead finder log" tab are rows 14 to 18.

| Part | What happened |
| --- | --- |
| Towns | Pensacola and Tallahassee in Florida, Surprise and Yuma in Arizona; 3 searches each, one per trade, directory sites blocked |
| Firm sites read | 78 firms, 114 page reads (by town 29, 28, 30, 27) |
| Publish an email | **32**, added as `C-051` to `C-082`: 12 heating and air, 6 plumbing, 14 electrical. By town: 6, 9, 9, 8 |
| No readable email | 45; 8 of those hide the address from automated readers; 1 page looked like a lead-collection page under another name |
| Did not load | 3 sites. They were counted, not worked around |
| Skipped | 6 already listed (4 of them are candidates the 3:17 am run added from the two towns next to Surprise); 2 a franchise or too large; 7 search results were directories the block list missed; 1 result was a firm already skipped in the first town |
| Odd things noted in the rows | 9 of the 32 addresses are not on the firm's own domain (7 free mailboxes, 2 at an internet provider). 3 more are on a different domain from the website. 6 look like one person's own mailbox. 6 candidates have their office in another town than the one searched, and 2 do not name their office town. 4 may be too large (`C-053`, `C-059`, `C-066`, `C-070`). 1 has a name that reads like a web address, not a company (`C-076`). 1 says it has traded only since 2025 (`C-062`). 3 have a thin detail (`C-065`, `C-077`, `C-078`) |
| Stored copies | 22 of the 126 pages came from the reader's stored copy, up to a day old (19 in Part A, 3 in Part B). The row's note says so where it matters |
| Part B | 12 rows, 12 page reads (`H-049`, `H-051`, `H-053`, `H-057`, `H-060`, `H-061`, `H-062`, `H-064`, `H-065`, `H-066`, `H-067`, `H-068`, sheet rows 65 to 84): 0 show an email, 1 hides one from automated readers (`H-061`), 11 show none. Results are in column AI; column O was not changed. The next run starts after row 84 |
| Caps | 32 of 40 candidates, 126 of 190 page reads |
| Sent, drafted, tracker, credits | Nothing |
| Next free | Sheet row 319, ID `C-083` |

What it shows (Claude's view):

1. **The yield held.** 32 of 78 sites publish an email, about 4 in 10, as in the first scheduled run (38 of about 85).
2. **Electrical gives the most again, plumbing the least.** 14 electrical, 12 heating and air, 6 plumbing. In Pensacola none of the 6 plumbing firms read shows an email.
3. **Heating and air did better than before:** 12 against 8, with 4 each in Tallahassee and Surprise. The kill rule counts only these. After the 7 pm send of 8 December the count of heating and air firms reached is 90 of 200 at most, and these 12 would bring it to about 100 if all pass. The other 100 need about ten more runs at this yield, which is past 13 December, with 19 December as the end date. The founder has not been asked what to do about that yet.
4. **About one page in six was a stored copy.** An address or a detail can have changed since the copy was made. It is one more reason to open every candidate's page in a browser before a first line is written (lesson 44).
5. **Neighbouring towns overlap.** The Surprise searches returned 4 firms the earlier run had already added from Glendale and Peoria. The Arizona towns left on the list around Phoenix will overlap more, so their yield of new firms will fall.
6. **Part B found nothing.** 0 of 12 this time, 2 of 12 in the run before, 1 of 12 in the test. Most listed firms without an email are form-only firms, as the sheet says.
7. **None of the 32 is covered by a send approval.** The founder's tap of 04:15 UTC on 8 December covers 39 named rows. These need the browser check, a first line, a guide page where the letter is A or B, and a new approval.

## Third scheduled run (8 December 2026, 22:17 to 22:31 UTC)

The 3:17 am run, Karachi time, on 9 December. Written by Claude on 9 December 2026 at 06:07 UTC from the run's report, the sheet rows it wrote and its rows 19 to 23 in the "Lead finder log" tab. Counts and IDs only; the firms are in the private sheet. Every send was on hold during this run (the founder's message of 16:29 UTC on 8 December).

| Part | What happened |
| --- | --- |
| Towns | Gainesville and Daytona Beach in Florida, Flagstaff and Prescott in Arizona; 3 searches each, one per trade, directory sites blocked |
| Firm sites read | 71 firms, 102 page reads (by town 20, 28, 22, 32) |
| Publish an email | **27**, added as `C-083` to `C-109` (sheet rows 368 to 394): 3 heating and air, 9 plumbing, 15 electrical. By town: 6, 7, 6, 8 |
| No readable email | 38; 4 of those hide the address from automated readers |
| Did not load | 6 sites. They were counted, not worked around |
| Skipped | 4 already listed; 4 a franchise or too large; 8 search results were directories the block list missed; 2 lead-collection pages (one showed made-up contact details from a website template, one called itself a lead service in its footer); 3 firms of another trade |
| Odd things noted in the rows | 13 of the 27 addresses are not on the firm's own domain. 3 look like one person's own mailbox (`C-091`, `C-092`, `C-101`). 1 shows only a mailbox for job applicants (`C-096`). 3 may be lead pages (`C-085`, `C-095`, `C-108`). 4 may be too large or part of a group (`C-089`, `C-090`, `C-091`, `C-094`). 3 have their office far from the town searched (`C-086`, `C-089`, `C-090`) |
| Stored copies | 12 pages came from the reader's stored copy, up to a day old |
| Part B | 12 rows, 12 page reads (`H-069`, `H-070`, `H-071`, `H-072`, `H-075`, `H-076`, `H-077`, `H-078`, `H-081`, `H-082`, `H-083`, `H-084`, sheet rows 85 to 100): 1 shows an email (`H-083`, written in column AI only), 11 show none. Column O was not changed. The next run starts after row 100 |
| Caps | 27 of 40 candidates, 114 of 190 page reads |
| Sent, drafted, tracker, credits | Nothing |
| Next free | Sheet row 395, ID `C-110`. Next towns: Melbourne and Naples in Florida, Lake Havasu City and Casa Grande in Arizona |

What it shows (Claude's view):

1. **Heating and air is drying up on this route.** 8, 12, then 3 candidates a run. The Gainesville search returned 1 heating and air firm, and in Prescott none of the 7 read shows an email. The kill rule counts only these firms: 90 of 200 are reached, 19 December is the end date, and at 3 to 12 a run this route will not find the other 110 in time. The founder was told in the run's report in one clause; he has not been asked what to do about it.
2. **Electrical is now more than half:** 15 of 27. The route finds what the kill rule does not count.
3. **The yield per site fell a little:** 27 of 71 sites, under 4 in 10, against 32 of 78 and 38 of about 85.
4. **Smaller towns have more lead pages and more addresses on free mailboxes.** 13 of 27 addresses are off the firm's own domain, against 9 of 32 in the run before. Each needs the browser check more, not less.
5. **None of the 27 is covered by a send approval**, and nothing is being sent to anyone until the founder likes the words.

## Fourth scheduled run (9 December 2026, 10:17 to 10:33 UTC)

The 3:17 pm run, Karachi time, on 9 December. Written by Claude on 10 December 2026 at about 15:37 UTC from the run's report in the outreach thread (10:33 UTC), the sheet rows it wrote and rows 25 to 29 of the "Lead finder log" tab. Counts and IDs only; the firms are in the private sheet. Every send was on hold during this run. The founder chose one more push on owners at 11:59 UTC, after the run.

| Part | What happened |
| --- | --- |
| Towns | Melbourne and Naples in Florida, Lake Havasu City and Casa Grande in Arizona; 3 searches each, one per trade, directory sites blocked |
| Firm sites read | 78 firms, 114 page reads (by town 25, 21, 15, 17 firms; 37, 30, 23, 24 page reads) |
| Publish an email | **34**, added as `C-110` to `C-143` (sheet rows 395 to 428): 12 heating and air, 10 plumbing, 12 electrical. By town: 9, 11, 6, 8 |
| No readable email | 35 (by town 15, 8, 6, 6); 11 of those hide the address from automated readers |
| Did not load | 4 sites, plus 1 firm whose contact page did not load. They were counted, not worked around |
| Skipped | 4 already listed; 6 a franchise or too large; 5 lead pages (3 read, 2 not read); 4 directory results not read |
| Odd things noted in the rows | 15 of the 34 addresses are flagged in the log: off the firm's own domain (`C-120`, `C-122`, `C-123`, `C-127`, `C-128`), on a free mail service (`C-133`, `C-140`, `C-142`), one person's own mailbox (`C-119`, `C-132`, `C-138`, `C-139`, `C-141`, `C-143`) or spelled one letter differently from the site's domain (`C-136`). `C-130`'s page shows two addresses. 3 have their office in another town (`C-129`, `C-137`, `C-143`) |
| Stored copies | At least 13 pages came from the reader's stored copy, up to a day old |
| Part B | 12 rows, 12 page reads (`H-085`, `H-086`, `H-088`, `H-090`, `H-093`, `H-102`, `H-105`, `H-106`, `H-108`, `H-109`, `H-110`, `H-111`, sheet rows 101 to 127): 1 shows an email (`H-088`, on a free mail service without the firm's name, written in column AI only, to be confirmed in a browser), 11 show none. Column O was not changed |
| Caps | 34 of 40 candidates, 126 of 190 page reads (90 firm sites) |
| Sent, drafted, tracker, credits | Nothing |
| Next free | Sheet row 429, ID `C-144` |

What it shows (Claude's view):

1. **Heating and air came back in bigger towns:** 12 this run against 3 the run before (8, 12, 3, then 12 over four runs). Melbourne and Naples gave 7 of the 12.
2. **The browser check still matters.** On 10 December Claude opened each of the 12 heating and air candidates in the founder's Chrome: 10 got a first email drafted in the private sheet (`C-110`, `C-111`, `C-112`, `C-113`, `C-119`, `C-120`, `C-130`, `C-131`, `C-132`, `C-137`), and 2 wait for the founder (`C-121`, three trades and maybe more than 20 staff; `C-136`, the address may be misspelled on the firm's own page).
3. **Two runs were missed after this one** (9 December 22:17 UTC and 10 December 10:17 UTC), because the founder paused the scheduled tasks at 12:16 UTC on 9 December. They were switched back on at 15:12 UTC on 10 December.
4. **None of the 34 is covered by a send approval.** The 10 drafts above, with the other 10 checked firms, wait for the founder's send.

## Why it is needed (numbers read from the sheet's Pipeline tab, 7 December 2026, 18:00 UTC)

- 201 heating and air firms are in the list; 39 have had a first message.
- 44 more publish an email and have no draft, and some of those are in the video groups that wait.
- Contact forms do not work as a route: 22 of 23 need a phone number or a robot check.
- The kill rule counts 200 first messages to Florida and Arizona heating and air owners by 19 December 2026. This list alone cannot reach 200.

`venture/docs/market.md` counts about 3,278 Florida and Arizona sites in the trade group (plumbers included), so the two states are far from used up: the first 201 came from 8 cities.

## The plan (from `venture/docs/discovery/scheduled-tasks.md`, section 3)

Twice a week, find heating and air firms in Florida and Arizona that fit `target-profile.md`; open each firm's own site; skip a firm whose website is already in the sheet, a franchise or national brand, and a firm with no public business email and no form; add up to 40 rows at the end of the sheet marked `candidate`, with the town, website, contact page, trades, one real detail, and the business phone and email the site publishes. Never a person's name. Never a tracker row. No paid lookups. The founder screens candidates; only then do they get an `H-` ID and a tracker row.

## Hand test, 7 December 2026 (about 18:01 to 18:05 UTC, in the live chat)

Three places the first list did not cover: Tampa and Ocala in Florida, Gilbert in Arizona. Plus one search in Sarasota, which the list does cover, to see a listed firm come back.

| Step | What happened |
| --- | --- |
| 4 plain web searches ("family owned air conditioning contractor" and the town) | Almost every result was a directory page (review sites, map sites, a manufacturer's dealer pages), not a firm's own site |
| 8 searches by firm name | The firm's own site still did not come up; directories again |
| 8 directory pages read | None showed the firm's website to the reader; 1 did not load |
| 3 searches with about 30 directory sites blocked | 27 different firm websites in 30 results |
| Already-listed check | 1 of the 27 was already in the sheet's Website column and was skipped. In the Sarasota search two listed firms came back under directory pages and were skipped by name |
| Franchises | Two franchise brands appeared and were skipped by name |
| 18 firm sites opened | 17 read, 1 did not load |
| Of the 17 | **5 publish an email that can be read**; 11 show a form and no readable email (one hides its address from readers); 1 showed neither on the page read |
| Staff size | Shown by 0 of 17 |
| How the firm gets paid | Most mention financing; 1 lists the cards and cash it takes; 0 say when payment is due |

The 5 with an email are in the sheet as `C-001` to `C-005`, status `candidate`, screen "candidate: not screened by Muhammad". Nothing was written to the tracker. No message was drafted or sent.

## What the test changes in the plan (Claude's view; the founder decides)

1. **Search must block the directory sites**, or a run finds almost nothing. The block list used is at the end of this file.
2. **Keep only firms that publish an email.** A form-only firm cannot be reached today, so adding it as a candidate is noise. Count form-only firms in the run's report instead.
3. **Expect about 3 in 10.** 5 of 17 sites published an email. 40 email candidates is about 140 site reads a run.
4. **These candidates are not the same kind as the first 201.** Those came from Google Maps with 15 to 700 reviews. A web search favors firms that pay for search marketing, and gives no review count. Column G says how each row was found so the two groups can be compared later.
5. **Size is still unknown** for every firm, as before. It stays the first thing learned from a reply.
6. **Each site was read once by a page reader, not seen in a browser.** A detail is re-read before it goes into a message.

## What is still the founder's to decide

- Whether to create the task: done on 7 December 2026 (see the top of this file).
- Its scope: heating and air in Florida and Arizona only (the group the kill rule names), or also plumbing and electrical firms (profiles 2 and 3, whose volumes are not set), or more states (which changes the group the kill rule was written for).
- Whether a candidate found by web search counts toward the 200 the same as a Maps firm: **yes**, the founder's answer in the thread on 7 December 2026 (18:56 UTC), "yes they count".
- How many first messages go out a day, and how many towns the task searches a day: he first wrote "maybe 100+ emails daily" (18:56 UTC); Claude argued that firms, not Gmail, are the limit; his answer at 19:08 UTC was at least 50 a day and 8 towns a day.
- The numbers for plumbing and electrical owners (`target-profile.md` still says "not decided").

## Judging it later

Of the candidates it adds, the share that pass the founder's screen; later, counted replies per 100 first messages for firms it found, beside firms found by hand. Stop or change it when fewer than half of a run's candidates pass the screen, twice.

## Block list used in the test

```text
homeguide.com, angi.com, match.angi.com, thumbtack.com, mapquest.com, yelp.com, homeadvisor.com, carrier.com, bbb.org, houzz.com, yellowpages.com, facebook.com, craigslist.org, thebluebook.com, patch.com, buildzoom.com, experience.com, trustpilot.com, birdeye.com, superpages.com, nextdoor.com, linkedin.com, consumeraffairs.com, onehourheatandair.com, trane.com, lennox.com, rheem.com, expertise.com, homeyou.com, porch.com, manta.com, chamberofcommerce.com
```

The search phrase that worked: `family owned air conditioning company <town> <state> "contact us" AC repair installation`.

## Assumed by Claude

- 10 December 2026, about 15:37 UTC, the fourth run section: "Did not load" counts the 4 sites the run's report named, and the firm whose contact page did not load is counted beside them; "lead pages" adds the read and the unread ones from the log rows; the stored-copy count is a floor, because the Naples row says "at least 8".
