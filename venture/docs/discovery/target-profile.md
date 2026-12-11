# Target profiles for customer discovery

Drafted by Claude on 6 December 2026 (02:28 UTC) from `venture/docs/vertical-decision.md`, `problem.md` and `market.md`, and from my decisions in `decision-log.md` (step 11); reviewed and tightened by Claude at 13:05 UTC (what changed is listed at the end). I read it at 12:24 UTC and said "all look ok except for outreach"; this later version is confirmed by me on a card on 7 December 2026 at 05:54 UTC. No real person or company is named here; the outreach list with names and contact details stays outside the repo (see "Where the list lives").

**Who first (my decision, 5 December 2026, 23:59 UTC):** all four profiles start in parallel. The step 7 kill rule is judged on profile 1 only (Florida and Arizona HVAC owners): fewer than 5 counted responses (a **booked** call, or a written reply that counts under "The rule in force for a written reply" just below; decision log, 6 December 2026) from 200 personalised messages, with follow-ups, by 19 December 2026 means switch. Profiles 2 to 4 are reported beside it, never added to it.

**The rule in force for a written reply (10 December 2026, 10:33 UTC; the same words are in `outreach.md`, under "When a reply arrives"):**

- *A reply to a message that asks three questions* (the version 3 drafts in `outreach.md`, and form B of the current test) counts when all three questions are answered and, for each one, the thread holds a real past event (a date, an amount or a job) or a plain statement that it hasn't happened. The thread is their first reply plus their answers to my follow-ups.
- *A reply to a message that asks one question* (version 4 onward) counts when it either (a) names a real late-payment event (a date, an amount or a job) and the thread also answers my payroll follow-up, or (b) says plainly that it hasn't happened in the last 12 months. The payroll follow-up is sent only in case (a): in case (b) there is no such week to ask about.
- *A booked call counts,* whichever message it answers.
- *A reply that counts* is `answered_full` in the tracker. Anything less is `answered_partial` or `replied_yes`: kept for step 12, not counted.
- *A plain "it hasn't happened"* counts toward reach and is evidence against the problem, never for it. That is my decision of 7 December 2026 for the one-question message; reading a three-question reply the same way is Claude's pick as my developer, which I went through in chat on 10 December 2026, and mine to change.

*What changed (Claude, as my developer; mine to change):* until 10:33 UTC on 10 December 2026 the paragraph above gave the rule in its own brackets, and for a three-question reply it said "one answering all 3 questions with a real past event", the decision log's words of 6 December 2026. `outreach.md` had also accepted a plain "that hasn't happened" since 7 December. Both files now say the second, in the same words; why, and the option not taken, are in `outreach.md`.

**Channels are guesses until the tracker measures them.** The ranking below is Claude's reasoning, not evidence. For the HVAC group, each of the 4 channels gets about 50 of the 200 first messages, so its rates can be compared in step 12. **Changed on 7 December 2026 (my card, 04:37 UTC):** the first messages all go through contact forms, because email needs a postal address and calls a US number and I have chosen neither; so the even split across 4 channels does not hold for the first days, and a form's reply rate is read apart from the others.

## How many, and by when (Claude's arithmetic from my own rules; the volumes for profiles 2 to 4 were not decided when this was written, and the rows below now point to step 12's decisions)

| Profile | First messages | Where the number comes from |
| --- | --- | --- |
| 1. HVAC owners, Florida and Arizona | 200 | Step 7's kill rule |
| 2. Plumbing owners | Not decided as a total. See step 12: outreach started on 7 December 2026, inside "at least 50 first messages a day" across all profiles (decision log, 7 December 2026) | Mine to set |
| 3. Electrical owners | Not decided as a total. See step 12, as for plumbing owners | Mine to set |
| 4. Practices | Not decided; the aim is about 10 conversations, about 5 that outsource offshore and 5 that don't. See step 12: the 24 bookkeeping practices in my sheet became a second route on 8 December 2026 (decision log) | Step 9's sample |

The calendar for the HVAC group, if the 19 December date holds (19 December 2026 is a Saturday):

- **First messages, Monday 7 to Friday 11 December:** 200 in 5 working days is 40 a day. At about 4 minutes each to check the firm's page, fill in the real detail and send, that is about 2 hours 40 minutes a day (the 4 minutes is Claude's guess; my first day of sending measures it).
- **Follow-ups** have to be closer together than a usual cadence to finish in time; `outreach.md` has the dates.
- **The list:** 200 HVAC firms have passed the screen (4 from the first batch, 196 added by Claude on 6 December; numbers under "Where the list lives"). I send in ID order, 40 rows a day; the IDs were dealt across 8 cities in turn, so each day mixes cities.
- **If fewer than 200 HVAC first messages are out by 12 December,** the test can't finish by 19 December, and the honest result is "not finished", not pass or fail (decision log, step 11, row 1: what would change it).

Every hour on profiles 2 to 4 before 12 December comes out of the same days. That is the cost of my choice to run them in parallel; I chose it knowing the HVAC rule has the only deadline.

## Profile 1: HVAC owners, Florida and Arizona (the kill-rule group)

| | |
| --- | --- |
| Who | The owner or co-owner who decides how the books are done (titles: owner, president, general manager who owns the business). Not office managers, unless the owner sends us to them |
| Company | Residential and light commercial heating and air-conditioning contractor, 5 to 20 staff, one site preferred (record multi-site), Florida or Arizona |
| Seniority | Final say on who does the books and what it costs |
| Tests | O1 (cash gap covered with credit), O2 (found out late although the records showed it), O5 (paid someone for books in the last 12 months) |
| Screening, from public sources before any message | (1) The firm's own website lists heating and air conditioning as a main service; a firm that does both HVAC and plumbing is recorded as HVAC (`hvac_and_plumbing`). (2) Number of sites from its own website: 1 is preferred, 2 or 3 is kept and recorded as multi-site, **4 or more is dropped** as probably over 20 staff (rule added after the first batch, where firms with 4 and 8 offices slipped in). (3) Staff size was visible for only 2 of the first 20 firms, so it is the first question on a call or in a reply, and every firm is kept in the tracker with its real size band. **Decided (card, 6 December 2026, 15:03 UTC, my pick against Claude's recommended option): a counted response from any Florida or Arizona HVAC owner counts toward the 5, whatever the firm's size.** Claude's draft had said firms outside 5 to 20 are reported beside the rule, not in it. The result is reported both ways: the count for all HVAC owners (the rule), and beside it how many of those have 5 to 20 staff (the group step 7 named). |
| Not yet used: the state licence | The first batch was screened from Google Maps and each firm's own website, not from the licence lookups. Arizona's classes do separate the trades (R-39, C-39 and CR-39 are air conditioning and refrigeration; R-37, C-37 and CR-37 plumbing; R-11, C-11 and CR-11 electrical: [Arizona Registrar of Contractors, licence classifications](https://azroc.gov/license-classifications), opened 6 December 2026). Florida's licence search exists, but its licence types were not checked. A licence check is worth doing only for a firm whose trade is unclear from its site. |

**Where to reach them, ranked (Claude's guess, to be measured):**

1. **Phone call to the business line.** Small trade firms answer the phone because the phone is how jobs come in. My call windows fit: 2 to 4 am in Pakistan is 4 to 6 pm in Florida and 2 to 4 pm in Arizona. Risk: the person who answers is a dispatcher; ask when the owner is free. Calling the US from Pakistan needs a calling app with a US number, which costs money each month; whether to pay for one is my decision and is still open. Until then this channel can't be used, and its 50 messages move to the other three.
2. **Website contact form or the business email on their site.** Low cost, easy to personalise from their own site. Risk: forms go to a shared inbox and are read as sales.
3. **LinkedIn**, only for firms whose owner has a visible profile (likelier at 10 to 20 staff). Messages are sent by hand, one at a time; no automation tools.
4. **Trade owner communities online** (Facebook groups and forums for HVAC business owners). A post asking for advice, never a pitch, following each group's rules. Which groups is not yet checked.

## Profile 2: plumbing owners, Florida and Arizona

Same as profile 1 (the Census code 238220 already counts them together), except the firm's own website lists plumbing and no heating or air conditioning. Firms that do both are recorded as HVAC. Same tests (O1, O2, O5) and the same channels in the same order. Reported beside the kill rule, not in it.

## Profile 3: electrical owners, Florida and Arizona

Same shape, for firms whose own website lists electrical work. Note: electricians are in a different Census code (238210). *Updated on 10 December 2026 (Claude, as my developer):* `market.md` used to leave them out. Its section 6 now sizes US electrical contractors with 5 to 19 staff as the second market on its expansion path (24,606 sites, an upper bound on paper), so a result here bears on that path. It is still outside the Florida and Arizona count the kill rule is judged on, and the Florida and Arizona share of the 24,606 was not looked up. Same tests and channels. Reported beside the kill rule.

## Profile 5: roofing owners, Florida and Arizona

*Added 9 December 2026 in step 12 (decision log, 2026-12-09).* Same shape as profiles 2 and 3, for firms whose own website or Facebook page lists roofing. Same tests (O1, O2, O5), asked with the owners' guide. Reported beside the kill rule, never in it. First reached through Facebook messages (the "Facebook list" tab of my private sheet); the number of first messages is not decided.

**Unverified, Claude's understanding with no source opened:** roofers may differ from heating and air in ways that touch O1 and O2: many jobs are paid through homeowners' insurance claims, work comes in storm-driven waves, and crews are often subcontracted. Checked by the first roofer conversations; if their cash problem is a different one, their answers are reported apart.

**Before the first roofer row enters the tracker:** the tracker check accepts only H, P, E and A rows and has no Facebook channel, so it needs a roofing profile and a channel added, with a test that fails first.

## Profile 4: small US accounting practices

| | |
| --- | --- |
| Who | The owner or managing partner of a practice that does clients' monthly books and closes |
| Company | US practice of 1 to 10 staff (CPA firm or bookkeeping firm). Sample: about 5 that send any work offshore and about 5 that don't (step 9's split), learned from a screening question, because it can't be seen from outside. *10 December 2026 (Claude, as my developer):* a practice whose outside help is all inside the US is on the "don't" side. `problem.md`, section 3, "Who is in the group", puts it in the group that P1, P4 and P5 are read on, and its help is written down |
| Seniority | Decides how work gets done and who does it |
| Tests | Since 10 December 2026: P1 (late closes and clients turned away, the statement itself), P4 (AI tools haven't solved capacity), P5 (reasons for not outsourcing are fixable), with P3 (offshore work causes rework) as a side question; plus P9 (accept AI-prepared work) and B4 (how many trades clients they have) |
| Screening | Lists bookkeeping or monthly accounting as a service; ideally mentions contractors or construction clients. Questions in the first minute: "How many people work at your firm?" (the 1 to 10 staff screen) and "What's your role there?" (who decides), then "About how many of your clients are contractors, such as HVAC, plumbing or electrical?" (B4, recorded as a band) and "In the last 12 months, did anyone outside your firm work on a client's books for you?" and, if yes, "Where were they based?" (the offshore split) |

**Where to reach them, ranked (Claude's guess, to be measured):**

1. **LinkedIn**, by hand: practice owners are active there and expect messages from people in accounting. My accounting training is relevant and true to mention.
2. **Firm website email or contact form.** The first batch was found by searching Google Maps for bookkeeping services for contractors in one Florida city; public directories of QuickBooks-certified advisers and state CPA societies are a second source, not yet opened.
3. **Online communities for accountants and bookkeepers** (forums and groups), asking for advice, following each group's rules.
4. **Phone**, last: practices are busier than owners from January to mid-April, so phone time is used before January.

**Sample gaps from the first batch:** all 5 practices are in Florida, though profile 4 is US-wide, and all 5 advertise contractor clients, so they can't show how common trades clients are among practices in general (assumption B4). The next practices come from at least 3 other states, and half are found by a search that doesn't mention contractors.

**Timing:** practices first hear from me before Christmas; from January to mid-April they are in tax season and slower to reply (Claude's knowledge, unverified).

## Local accounting firms (talks held beside the profiles above, from 9 December 2026)

| | |
| --- | --- |
| Who | Someone at an accounting firm near me who did or reviewed a client's month-end or period-end close in the last 3 months. Their role is written down, because a partner can say yes to buying and a junior can't |
| Why | To learn what a firm's last close really took, after QuickBooks arrived inside Claude on 8 December 2026 (`interview-guide.md`, section 5) |
| Questions | `interview-guide.md`, section 5 |
| Tests | P4 and P9 only. P3 and P5 are about US practices sending work abroad, so they are marked "does not apply" |
| How they are counted | Reported beside profile 4, never added to it, and never toward the step 7 kill rule, which is judged on profile 1. They are counted toward the interviews step 12 asks for (my pick on 10 December 2026, at about 14:05 UTC, typed in chat when I went through Claude's picks: "local firms count", spelling fixed). They still fill no place in the six tests of `problem.md`, which are written for US owners and US practices, so each talk is written up and reported beside profile 4. (Until 10 December 2026 this said "not decided". From 09:31 UTC that day it said they were not counted: that was Claude's pick as my developer, which I went through in chat on 10 December 2026 of steps 9, 10, 11 and 13, as the cautious option, and it stood until I changed it.) |
| Known bias | Some are my students or people I know. Each interview file says which, and at least some should be people who owe me nothing |
| Personal details | The same rule as every profile: no name, firm name or contact in the repo |
| A target profile from 11 December 2026 | From 11 December 2026 local accounting firms (CAs, including CA interns) are one of my target profiles for the prototype sessions of step 14 and the steps after it ("our target profile CA, do this expansion", my words, 11 December 2026). This does not change how step 12 counted them, and it does not count them toward the step 7 kill rule, which stays on profile 1. Which buyer comes first is decided at the Idea gate, step 15 |

## What practices are told about who is asking

**Decided (card, 6 December 2026, 03:03 UTC, Claude's recommended option):** every message to a practice says it upfront: a founder in Pakistan with accounting training, researching how small practices run monthly closes. Reason: P5 asks whether practices accept work checked from Pakistan, so they must know who is asking from the first line, or their answers are about someone else. Discovery still never pitches. Owners (profiles 1 to 3) are not covered by this decision; their messages say who I am truthfully, and where I am is said whenever asked.

## Where the list lives

The list of firms with names, phone numbers, emails and links is a private Google Sheet in my own Drive, not shared with anyone, never inside the `learn-ai-native-startup` folder. Claude built its first 20 rows on 6 December 2026 from Google Maps results and each firm's own website (card, 03:14 UTC), and added each firm's published business phone and email at my request (03:26 UTC); nothing came from people-search sites, and no personal numbers were added. Each firm gets an ID there (H-001, P-001, E-001, A-001), and only the ID goes in `venture/evidence/discovery-tracker.csv`. Replies to my emails, recordings and raw notes also stay outside the repo.

**First batch, in numbers only:** 20 firms, 5 per profile; 18 passed the screen and 2 were dropped (4 and 8 offices); 18 of 18 publish a business phone, 13 a business email, and 5 offer only a contact form; staff size was visible for 2.

**HVAC list built to 200, in numbers only (Claude, 6 December 2026, 14:25 to 14:47 UTC, after my card at 14:20 UTC; not yet checked by me):**

| Step | Count |
| --- | --- |
| Candidates from Google Maps searches for "air conditioning contractor" in 8 cities (Sarasota, Fort Myers, Jacksonville, Pensacola, Orlando and Port St Lucie in Florida; Tucson and Mesa in Arizona), keeping only firms with a website and 15 to 700 reviews | 253 (183 Florida, 70 Arizona) |
| Skipped without reading (two franchises, a social media page, a roofing firm, a water-treatment firm, a lead-selling page, one firm already known to be large) | 7 |
| Sites Claude tried to read | 246 |
| Passed the screen | 196 |
| Dropped: 4 or more offices, part of a larger group, a page that sells leads, a one-person firm, a web address taken over by something else, or HVAC not a main service | 34 |
| Could not be read (site down or refused the reader) | 16 |
| **HVAC firms passing, with the 4 from the first batch** | **200: 141 Florida, 59 Arizona** |

Of the 196 new rows: 190 have a business phone, 80 a business email, 20 a name the firm itself publishes (each marked "verify" in the sheet), 15 have 2 or 3 sites and 38 don't say how many. **Staff size is not shown for any of them**, so "5 to 20 staff" is still a question to ask, not a fact about the list.

**What is weak about this list (Claude's own check):**

- Each site was read once by a page reader that summarises the page, some from a stored copy up to a day old. A detail, a phone number or a name can be wrong. The check before each send in `outreach.md` (open the firm's page, confirm the detail) is what catches it.
- Firms with no website, or with fewer than 15 or more than 700 Maps reviews, were never candidates. That tilts the list towards firms that market themselves online, who may also be the ones with their books in better order.
- 8 cities are not two states: Miami, Tampa and Phoenix itself are not in it. Arizona is 30% of the list against 23% of the Census sites.
- IDs run from H-006 to H-237 with gaps, because they were dealt across the 8 cities in turn (H-006 Sarasota, H-007 Fort Myers, H-008 Jacksonville, and so on). That keeps each day's 40 and each outreach group from being one city.

## Sources

Opened by Claude on 6 December 2026; `step-11-plan-customer-discovery/link-check.md` lists each with what it must show, for my own Chrome check.

- [Florida DBPR licensee search](https://www.myfloridalicense.com/wl11.asp): search by licence type and by city or county.
- [Arizona Registrar of Contractors, licence classifications](https://azroc.gov/license-classifications): the class codes quoted above.
- [FTC, CAN-SPAM compliance guide](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business): "The law makes no exception for business-to-business email".
- [US Census, County Business Patterns 2023, NAICS 238220, United States](https://data.census.gov/table/CBP2023.CB2300CBP?q=238220&g=010XX00US): 20,587 sites with 5 to 9 employees and 13,148 with 10 to 19, so 33,735; read in my Chrome at 12:57 UTC. This settles step 10's "no data" (the old link used `?n=`; `market.md` is corrected).

Could not be opened by Claude (the sites refuse automated readers): LinkedIn's help pages on prohibited software and automated activity, and Intuit's ProAdvisor directory. *10 December 2026:* LinkedIn's page on prohibited software opened in my Chrome (`step-11-plan-customer-discovery/link-check.md`, row 6), and so did the first page of Intuit's directory (row 10; no search was run).

## Unverified, and what checks each

- The channel ranking, for owners and for practices: the tracker's rates per channel in step 12.
- That practices are slower to reply from January to mid-April: Claude's knowledge; the practice rows' dates in step 12.
- That LinkedIn restricts accounts that use automation tools: Claude's knowledge; the page couldn't be opened. It doesn't change the plan, because I send by hand anyway. *10 December 2026:* the page opened in my Chrome. It says LinkedIn doesn't permit unauthorized third-party software, and names bots, browser extensions and AI agents that automate activity on its site. What happens to an account that uses them was not read, so "restricts accounts" is still Claude's knowledge. This fits my rule above (messages by hand, no automation tools), and it covers AI browser tools as well.
- 4 minutes per personalised message: my first day of sending.
- Which rules on unsolicited messages and on storing personal data apply to me in Pakistan and to the people I write to in Florida, Arizona and other states: not checked beyond the FTC guide above. `docs/privacy-and-evidence.md` says to follow the law where I live and where they live. *Corrected on 10 December 2026 at 09:31 UTC (Claude, as my developer):* this line used to say an official source or a local adviser checks it "before the volume goes past the first 200". No page I have read says a first 200 messages, or any other number, may go out without that check, so the allowance was my own and it is withdrawn. *Kept withdrawn by me on 10 December 2026 at about 14:15 UTC, as option A of two that Claude set out in chat (decision log, step 11).* The question is open on every message already sent and on every one still to go. *10 December 2026 (three official pages opened in my Chrome by Claude; `step-11-plan-customer-discovery/link-check.md`, rows 7 to 9; Claude's reading, not legal advice):* for calls, the FTC says a call "for the sole purpose of conducting a survey" is exempt from the do-not-call rules, but not if it is "part of a plan, program or campaign to induce purchases". Florida's telemarketing law covers calls and texts "to a consumer" about "consumer goods or services", which it defines as things "normally used for personal, family, or household purposes". Neither page says whether my own calls would be covered. The FTC line is about a call made only for a survey; I plan to sell a service later, so whether a research call made now is "part of a plan, program or campaign to induce purchases" is a question for an adviser. The Florida line is a shorthand: the definition also covers voicemail and turns on what the call is for, including "obtaining information that will or may be used for the direct solicitation of a sale" (link-check, row 9), so "I'm writing to a business" doesn't settle it. No cold call or text has been sent. Still not checked: Pakistan's rules and states other than Florida and Arizona. 118 first emails had gone out by 9 December 2026 (`interview-guide.md`, section 5) with this unchecked. The question for a local adviser, or the official pages for Pakistan and for each state I write to, is due now. Whether sending pauses until it is answered is a step 12 decision, and mine.
- Which owner communities allow a research post: read each group's rules before posting.

## What Claude changed in the 13:05 UTC review

1. Screening now says what was actually done (Google Maps and the firm's own site), not licence lookups that weren't used; Arizona's licence classes are sourced.
2. A drop rule for firms with 4 or more offices, from the first batch's two misses.
3. A calendar and capacity check for the 200 HVAC messages, and the cost of running four profiles at once.
4. The practice sample's two gaps (all Florida, all contractor specialists) and how the next batch avoids them.
5. The phone channel's missing piece (a US number) is named as an open decision.
6. Step 10's Census "no data" is resolved with a working link.
