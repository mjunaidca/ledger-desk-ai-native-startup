# Step 9 desk research: what outside sources say about the two problems

10 December 2026. Research and a proposed rework of `venture/docs/problem.md`, written by Claude in a separate session and pasted into chat by me the same day.

**Status: not adopted.** I read it on 10 December 2026 and chose to keep my own statements and tests in `venture/docs/problem.md`, and to add four of its questions to every interview so that customers' answers, not a second guess, decide whether a statement changes (decision log, 10 December 2026). Its decisions table (A1) was never filled in and stays empty.

**How to read it.**

- It is desk research, not evidence. Every source describes other people's customers, and most were paid for by a company that sells something.
- Nobody has opened the sources a second time to check them. The text itself says two figures from an earlier answer could not be found again.
- It was written against `problem.md` as it stood on the morning of 10 December. "Part B", "version 4" and the test tables it mentions are that older copy. It doesn't know about that day's later changes: O1 made stricter, P1 in place of P3, the too-few-to-judge rule and the narrower fail lines.
- "I" and "my" in it mean me; Claude is named.

Everything below the line is the pasted text, unchanged.

---

# Part A. The rework (Claude's proposal, 10 December 2026)

## A1. Decisions waiting for me

| # | Decision | Options | My decision and date |
| --- | --- | --- | --- |
| 1 | Owner statement | Adopt proposed version 4 (section A4); keep version 3; or take the runner-up in A4 | |
| 2 | Practice statement | Adopt proposed version 5 (section A5); keep version 4; or take only the new fee figure | |
| 3 | My three for practices | Keep P3, P4, P5; or switch to P4, P5, P9 (section A6) | |
| 4 | Step 12 tests | Use the tests in A6; or keep "Revised tests after Codex's review" in Part B | |

Rule 2 asks for my reason with each new version. Those lines are left empty in A4 and A5.

## A2. Summary

| | HVAC owners: adopted (version 3) | HVAC owners: proposed (version 4) | Practices: adopted (version 4) | Practices: proposed (version 5) |
| --- | --- | --- | --- | --- |
| Who | Florida and Arizona, 5 to 20 staff | Same | US, 1 to 10 staff, 5 or more trades clients, not outsourcing offshore | Same, without the offshore condition (recorded in each interview) |
| What happens | A cash gap of about $10,000 covered by a card or credit line, because finished jobs are unpaid | No closed profit and loss for last month by the 20th | Books closed late for at least half of trades clients | Same, and at least half of the late closes were waiting on the client or on fixing job-software data |
| How often | About 2 times a year, in about 3 of 10 | At least 2 of the last 3 months, in about 5 of 10 | At least 2 of the last 3 months, in about 5 of 10 | At least 2 of the last 3 months, in about 3 of 10 |
| How badly | About $1,000 to $1,400 a year | About 8 hours a month or $250 to $750 a month, and one surprise of $1,000 or more in 12 months | About 3 clients turned away a year, $12,000 to $18,000 in fees | About 3 clients turned away a year, $18,000 to $27,000 in fees |
| What they do now | A card or credit line | Owner, family member or office manager keeps the books, or a general bookkeeper does; an accountant once a year | Turn the work away | Chase clients by email, phone and reminders; work longer; then turn work away |

Claude's short reading: the owner problem as written fits a minority of an HVAC company's sales, and the practice problem looks real but smaller, and differently caused, than the adopted statement says.

## A3. What the desk research found

About 60 searches and page reads on 10 December 2026 (some pages came from stored copies, most a day or two old and a few some weeks old). Sources are numbered in A10. Each entry there says who paid for the source and who answered it.

Grades used below. **Strong:** a named survey of the right kind of business with over 500 answers, or two independent sources that agree. **Medium:** one survey of a near group, or several sellers and trade writers saying the same thing. **Weak:** sellers' claims, or a mechanism with no count behind it.

### My adopted statements against the evidence

- **Owner version 3.** Its cause is the weak part. Businesses on net-30 terms carry overdue invoices about twice as often as those paid on the spot: 55% against 26% [S4]. Residential HVAC is paid when the technician finishes; commercial customers take 30 days or more [S5]. The average contractor's sales are 69% residential and 31% commercial [S2]. So "finished jobs haven't been paid yet" fits about a third of a typical company's sales. A shop can be short of cash and still fail O1 as worded.
- **Practice version 4.** Capacity pain exists, but for practices this small it is not the top worry, and late closes are reported to be work that is waiting, not work that is undone (D1 and D2 below).

### HVAC owners: seven candidate problems

| # | Candidate problem | What outside sources say | Grade | Can finished books touch it? |
| --- | --- | --- | --- | --- |
| C1 | The owner or a spouse carries the office work | Companies with 1 to 10 staff report 15.4 hours of admin a week. At about 6 to 10 staff, 79% still have the owner or spouse do all of it. The biggest time sinks named were quotes, dispatch, invoices and collections, and ordering; bookkeeping was not ranked [S3] | Strong that it exists; unknown how much of it is books | Partly |
| C2 | Thin margins the owner can't see in time | Average net profit is 7%; 18% of contractors make no profit; 56% are under 10% [S1]. Trade columnists say many owners don't know their numbers, with no count [S5]. US owners in general report 22 hours a month on financial management [S12] | Strong on margins; weak on "can't see" | Yes, if the owner acts on them |
| C3 | Job software and the books disagree | Better accounting integration is contractors' top wish for job software [S2]. ServiceTitan documents its own QuickBooks export errors [S8]. Sellers of trades bookkeeping build their pitch on this and charge from about $995 a month [S9]. But only 31% of shops with under 5 service vehicles use job software at all, and 45% of companies with under 10 staff [S2][S3] | Medium, and only where job software is used | Yes |
| C4 | Cash runs short in the slow season | In southern markets summer is the money season; Florida's winter is the off-season [S7]. Of small firms that applied for financing, 56% did so to meet operating expenses [S6]. No count for HVAC | Medium | Shows it coming; does not fill it |
| C5 | Finished jobs paid late (version 3's cause) | See the paragraph above [S2][S4][S5]. Across all small businesses, 17% of owners say they missed or nearly missed payroll because customers paid late [S13] | Medium for commercial work; weak for residential | No. It is a collections matter |
| C6 | Financing fees eat margin | Lenders charge the contractor a fee on financed jobs, about 2% to 6% in these sources' examples [S14]. One seller says the payouts can be coded wrongly in the books for months [S9] | Weak | Shows it |
| C7 | Tax and audit surprises | Florida taxes a real-property contractor on materials bought, not on the customer's bill; Arizona treats replacement work differently from new work [S15]. Tax lawyers who sell audit defence say mistakes are common. No count | Weak | Yes |

What this points to: the best outside evidence about small HVAC companies is about who carries the office work (C1), how thin the margin is (C2) and software that doesn't tie to the books (C3). None of it is about card interest.

### Accounting practices: six candidate problems

| # | Candidate problem | What outside sources say | Grade |
| --- | --- | --- | --- |
| D1 | Chasing clients for documents and answers | It was the top workflow problem for 816 firm owners [S21]. Half of one vendor's respondents say it takes the most staff time [S22]. One vendor puts close chores at about 2 hours per client per month [S21]. A practitioner writes that most late closes are waiting on a statement or a client's answer [S23] | Strong in direction; every source sells a fix |
| D2 | No room for new clients | For: 73% turning clients away, in an outsourcer's survey of firms with up to 30 partners [S19]; micro firms rank capacity second [S20]. Against: firms with 2 to 10 professionals rank workload and capacity 10th and finding staff 8th [S17]; only 26% of firms with 1 to 3 professionals say talent limits them, and their average margin is 41% [S18] | Mixed for 1 to 10 staff |
| D3 | Trades clients' job software doesn't tie to QuickBooks | Sellers say general bookkeepers can't reconcile it and that it costs days a month [S9]. ServiceTitan's help pages list the errors [S8]. No independent count | Weak to medium |
| D4 | The close is still manual despite AI | Core client-accounting work is highly manual at about 4 in 10 California firms [S26]. Staff lose about 5 hours a week re-entering data [S24]. Yet 88% used AI for at least one client service [S24] | Medium |
| D5 | Client data and AI | Of firms using AI, 40% are comfortable entering client information and 63% have no AI policy [S25]. 60% say clients asked for proof of AI data protection [S24]. Data security is the top AI concern [S26] | Strong. It is a gate, not a problem we solve |
| D6 | Tax law, the IRS, keeping up with technology | All three are in the top four issues for sole practitioners and for firms with 2 to 10 professionals [S17] | Strong. Not ours |

What this points to: D1 is the best-evidenced pain. D2 holds for some practices, fewer than I guessed. D5 is the best-evidenced reason a practice would say no.

### Corrections to Claude's earlier answers

Claude's reply of 9 December used two figures it could not find again today: that about 30% of the smallest firms outsource against 95% of top firms, and that about 2% of small firms name talent as their main worry. Neither is used here. In their place: 15% of firms planned to outsource outside the US in 2026 [S27], and 26% of firms with 1 to 3 professionals say talent limits what they can do [S18].

## A4. HVAC owners: proposed version 4

> About 5 of 10 HVAC companies in Florida and Arizona with 5 to 20 staff had no closed profit and loss for the previous month by the 20th, in at least 2 of the last 3 months. Keeping the books takes about 8 hours a month of the owner's or a family member's time, or about $250 to $750 a month paid to a bookkeeper. At least once in the last 12 months the owner learned of a cash shortfall, a tax bill or a job that lost money too late to act, and it cost $1,000 or more.

"Closed" means the bank and card accounts are reconciled for that month and there is a profit and loss the owner could read.

| Part | Proposed version 4 | Where the number comes from |
| --- | --- | --- |
| Who | HVAC companies in Florida and Arizona with 5 to 20 staff. Whoever keeps the books answers the books questions | Unchanged from version 3. The owner-or-spouse point is from [S3] |
| How often | No closed profit and loss by the 20th, in at least 2 of the last 3 months, in about 5 of 10 companies | Claude's guess. Anchors: 79% owner-or-spouse admin at 6 to 10 staff [S3]; the 20th is a choice, and the 15th or month-end would also work |
| How badly | About 8 hours a month, or about $250 to $750 a month; and one surprise costing $1,000 or more in 12 months | Hours: Claude's guess, between this step's own example (6 to 10 hours) and [S12]. Fee: the two most common price bands for monthly bookkeeping, 56% of firms [S11]. Surprise: Claude's guess |
| What they do now | The owner, a family member or an office manager keeps the books in QuickBooks, or a general bookkeeper does; an accountant sees them once a year; job-software reports stand in for the books | [S3]; trade sources [S5][S9] |

**What changed from version 3.** The event changed from a card-funded cash gap caused by unpaid jobs to late monthly numbers. How often went from about 2 times a year in 3 of 10 owners to at least 2 of the last 3 months in 5 of 10. How badly went from $1,000 to $1,400 a year to hours or fees every month plus one named surprise. What they do now went from a card or credit line to who keeps the books today. Who did not change, so the 200-firm list still fits.

**Why (Claude's argument).** Version 3's cause fits about a third of a typical contractor's sales (A3). Its own cost, $1,000 to $1,400 a year, pays for about four months of a bookkeeper at $300 a month, which my case against already said. And the outside evidence about small HVAC companies is about office work, thin margins and software that doesn't tie out.

**Why (my words):** not written yet.

**What is still loose (Claude).** "Closed" rests on what the owner tells me unless they open their software during the call. The surprise clause leans on memory, and "too late to act" needs the follow-up question in A6. The 8 hours covers books only, not quotes or dispatch.

**Runner-up, if I want to keep the cash problem.** Version 3 with the cause removed: about 3 of 10 such companies covered a cash shortfall of about $10,000 with a card or credit line at least once in the last 12 months, whatever caused it, at about $500 to $700 each time. It is easier to test than version 3 and just as small.

## A5. Accounting practices: proposed version 5

> About 3 of 10 US accounting practices with 1 to 10 staff that do monthly bookkeeping for at least 5 trades contractors closed the books late for at least half of those clients in at least 2 of the last 3 months, and at least half of those late closes were waiting on the client's answers or documents, or on fixing what the job software sent to QuickBooks. They turned away about 3 new monthly bookkeeping clients in the last 12 months, each worth about $6,000 to $9,000 a year in fees, about $18,000 to $27,000 in all.

"Late" keeps my three picks from version 4: after the promised date, else the date the client expects, each answer marked "promised" or "expected".

| Part | Proposed version 5 | Where the number comes from |
| --- | --- | --- |
| Who | US practices, 1 to 10 staff, monthly bookkeeping for at least 5 trades contractors. Whether anyone outside the US works on client books is recorded, not used to screen | 15% of firms planned to outsource outside the US in 2026 [S27], so "doesn't outsource offshore" probably describes most practices |
| How often | Late for at least half of trades clients, in at least 2 of the last 3 months, in about 3 of 10 practices | Down from my 5 of 10. Anchors: capacity ranks 10th for firms with 2 to 10 professionals [S17]; 26% of firms with 1 to 3 professionals say talent limits them [S18] |
| Cause | At least half of the late closes were waiting on the client or on job-software fixes | New. [S21][S22][S23]; sellers' claims in [S9] |
| How badly | About 3 clients turned away in 12 months at $6,000 to $9,000 each | The count is my guess, unchanged. The fee is the median price band, $500 to $749 a month [S11]. Revenue, not profit |
| What they do now | Chase by email, phone and portal reminders; the owner works longer; then turn work away. A minority send preparation offshore or use AI to categorize transactions | [S21][S24][S27] |

**What changed from version 4.** Who lost the offshore condition. How many fell from about 5 of 10 to about 3 of 10. A cause was added to the late close. The fee per client was $4,000 to $6,000 and is now $6,000 to $9,000; the yearly total was $12,000 to $18,000 and is now $18,000 to $27,000. What they do now gained the chasing that comes before turning work away.

**Why (Claude's argument).** If closes are late because clients don't answer, more preparers, human or AI, do not make them answer sooner. The statement has to say which it is, so the interviews can find out. The lower count and the higher fee both follow the sources in the table.

**Why (my words):** not written yet.

**What is still loose (Claude).** "Waiting on the client" is the practice's own account of the cause, and people blame clients easily. The follow-up in A6 asks for the last late file by name of the thing it waited on.

## A6. Riskiest assumptions and step 12 tests (proposed)

### What the research does to the assumption list in Part B

| # | Change |
| --- | --- |
| O1 | Becomes O1′: proposed version 4 itself |
| O2 | Becomes O2′: late numbers cost the owner something they noticed. It is still my own uncomfortable one, reworded |
| O4 | Gets harder. Bookkeeper and accountant use is about the same in small and large HVAC companies [S3], and Housecall Pro sells done-for-you bookkeeping inside its own app [S10] |
| O11 | Has a source for Florida: winter is the off-season [S7]. Arizona is not checked |
| O12 | New. The company runs job software that feeds QuickBooks. Between 31% and 45% of small shops do [S2][S3] |
| P1 | Becomes P1′: proposed version 5 itself, with its cause |
| P2 | Matters less if most practices don't outsource offshore, which [S27] suggests |
| P8 | Has evidence both ways (D2) |
| P10 | New. A turned-away trades client is worth $6,000 to $9,000 a year |

**Claude's proposed three.** Owners: O1′, O2′, O5, the same three slots I picked. Practices: P4, P5, P9, with P3's question still asked of any practice that outsources. Reason for the swap: version 5 no longer screens on outsourcing, and D5 is the best-documented reason a practice would refuse.

### Tests

Every question is about the last time. Each threshold assumes about 10 interviews per buyer. P4 and P5 are unchanged from "Revised tests after Codex's review" in Part B.

| # | Step 12 question | Pass | Inconclusive | Fail, and what I do |
| --- | --- | --- | --- | --- |
| O1′ | "When did you last see a profit and loss for a finished month? Which month was it, and on what date did you see it? And the two months before that?" | 5 or more of 10 had none by the 20th in 2 of the last 3 months | 3 or 4: talk to 5 more | 2 or fewer: owners already get numbers on time. Drop late numbers for owners; test the runner-up or move the weight to practices |
| O2′ | "Think of the last time a number surprised you: cash ran short, a tax bill, a job that lost money. When did you find out, and how? What did it cost? What would have shown it earlier?" | Of the owners with late books, at least half name a surprise in the last 12 months that cost $1,000 or more and that their own records showed earlier | Fewer than 3 owners with late books | Fewer than half: late books don't hurt. For owners the books are a tax chore, not a monthly need |
| O5 | Unchanged from Part B, plus: "Does your job software send invoices and payments to QuickBooks? Did last month's sales agree in both? Who checked?" | 3 or more of 10 paid someone in the last 12 months | 2 of 10: talk to 5 more | 1 or 0: owners aren't the buyer |
| P1′ | Version 4's late test, then: "The last time a trades client's close ran late, what was it waiting on?" | 3 or more of 10 pass the late test, and at least half of the late closes they describe were waiting on the client or on job-software fixes | 2 of 10 pass the late test | 1 or 0: no late-close problem. If closes are late but waiting on the practice's own time, version 4 stands as written and version 5's cause is wrong |
| P9 | "Which client's books did you last use an AI tool on, and what did it do? Has a client, an insurer or your own policy ever stopped you? What happened?" | 5 or more of 10 used an AI tool on a client's books in the last 3 months, and no more than 2 name a block | 3 or 4 used one | 2 or fewer used one, or 5 or more name a block: practices can't take AI-prepared books as designed. Change who holds the data and what the client is told before any pilot, or sell to owners only |
| Fee | "What does a typical trades client pay you a month? The last new client you turned away, what would they have paid?" | Most answers fall between $500 and $750 a month | A wide spread | Most are under $500: go back to my $4,000 to $6,000 |

Screening questions for every interview, recorded and not scored. Owners: share of last month's revenue paid the day the job finished; share of work that is commercial; who keeps the books and in what software. Practices: number of monthly bookkeeping clients and how many are trades; whether anyone outside the US works on client books.

## A7. The case against (Claude, updated with sources)

1. **Owners already have someone.** Small HVAC companies use bookkeepers and accountants about as much as large ones [S3]. Housecall Pro sells bookkeeping inside its app [S10]; QuickBooks has added cash flow tools and agents [S16]; ServiceTitan has added its own ledger entries and bill automation [S8]. Late books may be a choice. *Would prove it wrong:* O1′ and O5.
2. **The owner's lost hours are not in the books.** Quotes, dispatch, invoices and ordering take the time [S3]. *Would prove it wrong:* owners naming the books when asked what took their office hours last week.
3. **Most small shops don't run the software that makes the work valuable.** 31% to 45% use job software [S2][S3]. Without it there is little to reconcile and little data to read. *Would prove it wrong:* the screening answers.
4. **For practices this small, capacity is not the top worry.** It ranks 10th [S17]; 26% say talent limits them; their average margin is 41% [S18]. Turning away three clients may be a choice to stay small or raise prices. *Would prove it wrong:* P1′, and practices naming the client they turned away.
5. **Late closes wait on clients.** A reminder tool at $5 a client a month attacks the same wait [S21]. *Would prove it wrong:* P1′'s cause question.
6. **The gate is trust, and it is documented.** 40% comfortable; 60% asked for proof [S24][S25]. AICPA rules have a member tell the client before an outside provider sees confidential data, and section 7216 requires signed consent where tax return information is involved [S28]. One state CPA society says small firms put off offshoring because they assume clients won't sign [S28]. *Would prove it wrong:* P5 and P9.
7. **Intuit is putting an agentic close into the tool practices already use.** It is in pilot, on a platform with over 150,000 accountants [S16]. *Would prove it wrong:* P4.

**Claude's strongest point:** 5 and 6 together for practices; 1 and 2 together for owners.

### What I changed because of it, and what I chose not to change

My words: not written yet.

## A8. What this rework does not change

- The owner "who" is the same, so the 200-firm list and the outreach reach test stand.
- O10's kill rule stands: at least 5 agreed conversations from 200 messages by 19 December 2026.
- If messages already sent mention late-paid jobs, the interview can still open with the cause-neutral questions in A6.
- The open questions in Part B stand. P9's test makes the second one (what we tell practices about who does the work) more urgent.
- The sample stays at about 10 owners and about 10 practices.

## A9. Unverified, and gaps in the research

Every figure in the two proposed statements is a guess, now Claude's, with an outside anchor where the table says so.

| Statement | Where | Checked in |
| --- | --- | --- |
| About 5 of 10 HVAC companies had no closed profit and loss by the 20th in 2 of the last 3 months | A4 | Step 12 |
| Books take about 8 hours a month or $250 to $750 a month | A4 | Step 12 |
| One surprise costing $1,000 or more in 12 months | A4 | Step 12 |
| About 3 of 10 practices close late for at least half of trades clients | A5 | Step 12 |
| At least half of late closes wait on the client or on job-software fixes | A5 | Step 12 |
| About 3 clients turned away a year at $6,000 to $9,000 each | A5 | Step 12 |

Gaps Claude could not close on 10 December:

- **How many firms are in the group.** The Census count of plumbing and HVAC contractors with 5 to 19 staff in Florida and Arizona needs an API key. Step 10.
- **National shares for uneven cash flow and use of personal funds** in the Fed survey. The chart would not read cleanly; only the Philadelphia region's "nearly half" for uneven cash flow is confirmed [S6].
- **How residential small Florida and Arizona shops are.** 69% is a national average [S2]. The screening question settles it for my sample.
- **How many small practices already send work offshore.** [S27] is plans, not practice, and Claude could read only its opening.
- **Wolters Kluwer's ranking for micro firms** was read from a search excerpt; the page would not open [S20].
- **The CPA.com client-accounting benchmark for 2026** is due this month and may answer D2 and the fee [S29].

## A10. Sources

All opened 10 December 2026, some from stored copies as noted in A3.

**HVAC owners**

- [S1] ACCA and Farmington Consulting Group, 2026 Contractor of the Future Study; over 1,150 HVAC contractors, fall 2026; trade association. Reported by [PHCPPros, 25 November 2026](https://www.phcppros.com/articles/24533-acca-and-farmington-consulting-group-to-reveal-2026-contractor-of-the-future-study-results-in-free-webinar).
- [S2] The same study's earlier release; more than 1,000 contractors. Reported by [PHCPPros, 2 March 2026](https://www.phcppros.com/articles/22997-accas-contractor-of-the-future-study).
- [S3] HVAC School and WorkHero, [HVAC Industry Pulse 2025](https://hvacrschool.com/wp-content/uploads/2025/02/HVAC-Industry-Pulse-2025.pdf); 1,316 answers from HVAC School's own community, January 2025; a third were owners; co-published by WorkHero, a vendor to contractors.
- [S4] Intuit QuickBooks, [2026 Small Business Late Payments Report](https://quickbooks.intuit.com/r/small-business-data/small-business-late-payments-report-2026/); about 5,000 small businesses a quarter plus 1,305 owners in December 2025; all industries; Intuit sells payments.
- [S5] ACHR News, trade articles and columns, some of them old: [collecting at the time of service](https://achrnews.com/articles/130090-how-to-collect-money-without-alienating-your-customers), [aiming for no residential receivables](https://www.achrnews.com/articles/94929-stop-the-billing-process-so-you-get-paid-today), [commercial customers and 30 days](https://www.achrnews.com/articles/143026-how-hvac-contractors-can-navigate-customer-payment-during-covid-19-crisis), [owners who don't know their numbers, 17 May 2026](https://www.achrnews.com/articles/166209-love-your-numbers). Individual contractors and columnists; no counts.
- [S6] Federal Reserve Banks, [2026 Report on Employer Firms](https://www.fedsmallbusiness.org/2026-report-on-employer-firms); 6,525 small employer firms, 3 September to 14 November 2025; all industries; not a random sample. Regional reading from the [Philadelphia Fed](https://www.philadelphiafed.org/community-development/credit-and-capital/small-business-credit-survey-2026-insights-into-the-third-district-region).
- [S7] ACHR News, [weathering slow times, 16 January 2025](https://www.achrnews.com/articles/163969-how-to-weather-the-slow-times-in-the-hvacr-business); AC Pro, [Florida's winter off-season](https://acprosite.com/?p=54400). Trade writers.
- [S8] ServiceTitan: [QuickBooks export errors](https://help.servicetitan.com/how-to/common-qbo-errors), [accounting features](https://servicetitan.com/features/accounting), [bill automation, 8 January 2026](https://www.servicetitan.com/press/servicetitan-introduces-ap-automation-and-expands-fintech-suite). The vendor's own pages.
- [S9] Sellers of trades bookkeeping; claims, not evidence: [Steph's Books](https://stephsbooks.com/blog/hvac-software-quickbooks-integration), [Books and Trucks](https://booksandtrucks.com/servicetitan), [Fintruction](https://fintruction.com/servicetitan), [Level CFO](https://levelcfo.com/integrations/servicetitan/quickbooks/), [Profit and Grit](https://profitandgrit.com/servicetitan-and-quickbooks-online/).
- [S10] Housecall Pro, [Accounting FAQs](https://help.housecallpro.com/en/articles/9207665-housecall-pro-accounting) and [the earlier FAQ with its test price](https://help.housecallpro.com/en/articles/7262272-hcp-accounting-faqs).
- [S11] Ignition, [2025/2026 US Accounting and Tax Pricing Benchmark](https://s3.amazonaws.com/asset.theinfotechbeat.com/2601-AMER-PricingBenchmarkReport%281%29_260227011922.pdf); 219 US firms that use Ignition, July 2025. Monthly bookkeeping: under $250, 4%; $250 to $499, 29%; $500 to $749, 27%; $750 to $999, 17%; $1,000 to $1,499, 13%; $1,500 to $2,500, 7%; over $2,500, 3%. Also [NerdWallet](https://www.nerdwallet.com/business/software/learn/bookkeeping-pricing), my step 7 source.
- [S12] Xero, Emotional Tax Return 2026; several hundred US owners; reported by [CPA Practice Advisor, 12 February 2026](https://www.cpapracticeadvisor.com/?p=177978); Xero sells accounting software.
- [S13] Bluevine survey; 1,052 US small business owners, 2 to 5 February 2026, nearly half earning under $100,000 a year; reported by [Stacker, 9 April 2026](https://www.aol.com/news/nearly-1-3-smb-owners-180004966.html); Bluevine sells business banking.
- [S14] Financing fees: [HVACR Trends, 14 July 2026](https://hvacrtrends.com/?p=3313935); [Hearth](https://gethearth.com/?p=12538), a seller.
- [S15] Florida Department of Revenue, [Sales and Use Tax on Building Contractors](https://www.floridarevenue.com/Forms_library/current/gt800007.pdf); Arizona Department of Revenue, [MRRA contracting](https://azdor.gov/transaction-privilege-tax/contracting-guidelines/mrra-contracting); a Florida tax law firm's [blog on contractor audits](https://www.floridasalestax.com/florida-tax-law-blog/2025/november/florida-sales-tax-audit-construction-contractors/), which sells audit defence.
- [S16] Intuit: [platform announcement](https://quickbooks.intuit.com/r/news/intuit-advances-intelligence-platform/); [CPA Practice Advisor, 3 November 2026](https://www.cpapracticeadvisor.com/2026-11-03/intuit-connect-2026-ai-agents-a-new-partner-program-and-a-unified-platform-take-center-stage/193101); [Zacks on Accountant Suite numbers](https://www.zacks.com/stock/news/3002869/intuit-scales-accountant-suite-can-adoption-fuel-growth).

**Accounting practices**

- [S17] AICPA Private Companies Practice Section, 2026 CPA Firm Top Issues Survey; 629 answers, 20 April to 22 May 2026; professional body. [Small-firm results](https://www.aicpa-cima.com/resources/article/solving-top-challenges-for-small-firms).
- [S18] Thomson Reuters, [2026 State of Tax Professionals Report](https://www.thomsonreuters.com/en-us/posts/wp-content/uploads/sites/20/2026/06/2026-State-of-Tax-Professionals-Report.pdf); 600 answers, early 2026; small means 1 to 3 professionals, 23% of the sample; Thomson Reuters sells tax software.
- [S19] Advancetrack, 2026 Accounting Talent Index; 500 accountants in the UK, Australia, the US and Canada, March and April 2026, at firms with up to 30 partners; Advancetrack sells outsourcing. Reported by [Bloomberg Tax, 17 June 2026](https://news.bloombergtax.com/financial-accounting/mid-sized-accounting-firms-globally-grapple-with-staff-shortage) and [Consultancy.uk](https://www.consultancy.uk/news/44502/three-in-four-accounting-firms-struggle-to-take-on-new-work-amid-hiring-challenges).
- [S20] Wolters Kluwer, [top challenges facing accounting firms in 2026, 7 April 2026](https://www.wolterskluwer.com/en-in/expert-insights/accounting-firm-challenges); search excerpt only; sells accounting software.
- [S21] Financial Cents, State of Accounting Workflow Automation Report, third edition; 816 firm owners, mainly North America; reported by [The Accountant, 17 April 2025](https://finance.yahoo.com/news/report-says-workflow-remains-top-120429546.html). Its [month-end close article](https://financial-cents.com/resources/articles/the-month-end-close-problem-every-bookkeeping-firm-has/) gives the 2 hours and the $5 price. Financial Cents sells workflow software.
- [S22] HubSync report, sample not stated; reported by [CPA Practice Advisor, 11 November 2026](https://www.cpapracticeadvisor.com/2026/11/11/report-shows-operational-challenges-facing-cpa-firms/193690/); HubSync sells automation.
- [S23] [CPA Practice Advisor, 27 October 2026](https://www.cpapracticeadvisor.com/2026/10/27/before-you-add-clients-fix-the-bookkeeping-workflow/192422/); the author works for an outsourcing provider.
- [S24] Intuit QuickBooks, [2026 Accountant Technology Survey](https://www.accountingtoday.com/partnerinsights/article/intuit/intuits-2026-accountant-technology-survey-ai-fragmentation-and-the-future-of-the-profession); 725 US accounting and bookkeeping professionals, May 2026; a quarter work at firms with over 100 staff; paid content from Intuit.
- [S25] Rightworks AI Tracker; 206 accounting and tax firms, October 2026; reported by [CPA Practice Advisor, 16 November 2026](https://www.cpapracticeadvisor.com/2026/11/16/ai-use-in-accounting-firms-surges-78-with-39-higher-revenue-per-employee/193930/); Rightworks sells hosting to firms.
- [S26] CalCPA with Ramp, [Benchmarking the Modern CPA Firm](https://www.calcpa.org/whats-happening/articles/california-cpa-firms-are-busy-bullish-and-betting-on-automation); 471 California members in public practice, June 2026.
- [S27] Accounting Today, [making outsourcing work, 5 February 2026](https://www.accountingtoday.com/news/making-outsourcing-work-for-your-accounting-firm); cites its own Year Ahead survey; only the opening of the article was readable.
- [S28] Disclosure rules: [Journal of Accountancy on the AICPA confidentiality rule and section 7216](https://www.journalofaccountancy.com/issues/2015/mar/aicpa-confidentiality-rule/); [CPA Practice Advisor, 24 February 2026](https://www.cpapracticeadvisor.com/2026/02/24/how-irs-aicpa-and-ftc-rules-overlap-in-outsourcing/178239/); [Maryland Association of CPAs, 3 June 2026](https://macpa.org/news/21610097-offshoring-is-broken-for-small-and-mid-size-cpa-firms-heres-how-the-macpa-is-helping-to-fix-it-2026-06-03). Claude is not a lawyer; a US CPA should confirm how these apply to bookkeeping-only work.
- [S29] CPA.com and AICPA, [CAS Benchmark Survey 2026](https://www.cpa.com/casbenchmark); not yet published.
