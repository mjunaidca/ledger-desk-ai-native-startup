# Target profiles for customer discovery

Drafted by Claude on 6 December 2026 (02:28 UTC) from `venture/docs/vertical-decision.md`, `problem.md` and `market.md`, and from my decisions in `decision-log.md` (step 11); reviewed and tightened by Claude at 13:05 UTC (what changed is listed at the end). I read it at 12:24 UTC and said "all look ok except for outreach"; this later version is confirmed by me on a card on 7 December 2026 at 05:54 UTC. No real person or company is named here; the outreach list with names and contact details stays outside the repo (see "Where the list lives").

**Who first (my decision, 5 December 2026, 23:59 UTC):** all four profiles start in parallel. The step 7 kill rule is judged on profile 1 only (Florida and Arizona HVAC owners): fewer than 5 counted responses (a **booked** call, or a written reply answering all 3 outreach questions with a real past event; decision log, 6 December 2026) from 200 personalised messages, with follow-ups, by 19 December 2026 means switch. Profiles 2 to 4 are reported beside it, never added to it.

**Channels are guesses until the tracker measures them.** The ranking below is Claude's reasoning, not evidence. For the HVAC group, each of the 4 channels gets about 50 of the 200 first messages, so its rates can be compared in step 12. **Changed on 7 December 2026 (my card, 04:37 UTC):** the first messages all go through contact forms, because email needs a postal address and calls a US number and I have chosen neither; so the even split across 4 channels does not hold for the first days, and a form's reply rate is read apart from the others.

## How many, and by when (Claude's arithmetic from my own rules; the volumes for profiles 2 to 4 are not decided yet)

| Profile | First messages | Where the number comes from |
| --- | --- | --- |
| 1. HVAC owners, Florida and Arizona | 200 | Step 7's kill rule |
| 2. Plumbing owners | Not decided | Mine to set |
| 3. Electrical owners | Not decided | Mine to set |
| 4. Practices | Not decided; the aim is about 10 conversations, about 5 that outsource offshore and 5 that don't | Step 9's sample |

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

Same shape, for firms whose own website lists electrical work. Note: electricians are in a different Census code (238210), so `market.md`'s counts don't include them; any result here is outside the sized market. Same tests and channels. Reported beside the kill rule.

## Profile 4: small US accounting practices

| | |
| --- | --- |
| Who | The owner or managing partner of a practice that does clients' monthly books and closes |
| Company | US practice of 1 to 10 staff (CPA firm or bookkeeping firm). Sample: about 5 that send any work offshore and about 5 that don't (step 9's split), learned from a screening question, because it can't be seen from outside |
| Seniority | Decides how work gets done and who does it |
| Tests | P3 (offshore work causes rework), P4 (AI tools haven't solved capacity), P5 (reasons for not outsourcing are fixable), plus P9 (accept AI-prepared work) and B4 (how many trades clients they have) |
| Screening | Lists bookkeeping or monthly accounting as a service; ideally mentions contractors or construction clients. Two questions in the first minute: "About how many of your clients are contractors, such as HVAC, plumbing or electrical?" (B4, recorded as a band) and "In the last 12 months, did anyone outside your firm work on a client's books for you?" and, if yes, "Where were they based?" (the offshore split) |

**Where to reach them, ranked (Claude's guess, to be measured):**

1. **LinkedIn**, by hand: practice owners are active there and expect messages from people in accounting. My accounting training is relevant and true to mention.
2. **Firm website email or contact form.** The first batch was found by searching Google Maps for bookkeeping services for contractors in one Florida city; public directories of QuickBooks-certified advisers and state CPA societies are a second source, not yet opened.
3. **Online communities for accountants and bookkeepers** (forums and groups), asking for advice, following each group's rules.
4. **Phone**, last: practices are busier than owners from January to mid-April, so phone time is used before January.

**Sample gaps from the first batch:** all 5 practices are in Florida, though profile 4 is US-wide, and all 5 advertise contractor clients, so they can't show how common trades clients are among practices in general (assumption B4). The next practices come from at least 3 other states, and half are found by a search that doesn't mention contractors.

**Timing:** practices first hear from me before Christmas; from January to mid-April they are in tax season and slower to reply (Claude's knowledge, unverified).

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

Could not be opened by Claude (the sites refuse automated readers): LinkedIn's help pages on prohibited software and automated activity, and Intuit's ProAdvisor directory.

## Unverified, and what checks each

- The channel ranking, for owners and for practices: the tracker's rates per channel in step 12.
- That practices are slower to reply from January to mid-April: Claude's knowledge; the practice rows' dates in step 12.
- That LinkedIn restricts accounts that use automation tools: Claude's knowledge; the page couldn't be opened. It doesn't change the plan, because I send by hand anyway.
- 4 minutes per personalised message: my first day of sending.
- Which rules on unsolicited messages and on storing personal data apply to me in Pakistan and to the people I write to in Florida, Arizona and other states: not checked beyond the FTC guide above. `docs/privacy-and-evidence.md` says to follow the law where I live and where they live; an official source or a local adviser checks it before the volume goes past the first 200.
- Which owner communities allow a research post: read each group's rules before posting.

## What Claude changed in the 13:05 UTC review

1. Screening now says what was actually done (Google Maps and the firm's own site), not licence lookups that weren't used; Arizona's licence classes are sourced.
2. A drop rule for firms with 4 or more offices, from the first batch's two misses.
3. A calendar and capacity check for the 200 HVAC messages, and the cost of running four profiles at once.
4. The practice sample's two gaps (all Florida, all contractor specialists) and how the next batch avoids them.
5. The phone channel's missing piece (a US number) is named as an open decision.
6. Step 10's Census "no data" is resolved with a working link.
